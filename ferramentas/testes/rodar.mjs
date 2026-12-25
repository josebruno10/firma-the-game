// Roda todos os testes do jogo e diz o que falhou.
//
//   node ferramentas/testes/rodar.mjs                    todos
//   node ferramentas/testes/rodar.mjs celular torneio    só os que têm isso no nome
//   node ferramentas/testes/rodar.mjs --fotos            guarda também as fotos das telas, em ferramentas/testes/fotos
//
// Precisa do Node 22 ou mais novo e de um Chrome, Edge, Brave ou Chromium. Os testes usam o projeto do jeito que ele
// está na pasta, então não mude nada enquanto eles rodam.
import { spawn } from 'node:child_process';
import { readdirSync, rmSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PASTA = dirname(fileURLToPath(import.meta.url));
const FIM = '.teste.mjs';
const JUNTOS = Math.max(1, Math.min(3, availableParallelism() - 1));      // cada teste abre um navegador
const LIMITE = 5 * 60e3;
// Começam antes, para não sobrar um deles sozinho no fim.
const DEMORADOS = ['celular-tutorial-final', 'todas-as-duplas', 'computador-ate-o-fim', 'cenarios', 'celular-tutorial-comeco', 'segredo-narrador-e-finais', 'golpe-no-ar-agarrao-e-provocacao'];

if (Number(process.versions.node.split('.')[0]) < 22) {
  console.error(`Os testes precisam do Node 22 ou mais novo, e o seu é o ${process.versions.node}.`);
  process.exit(1);
}

const pedidos = process.argv.slice(2);
const comFotos = pedidos.includes('--fotos');
const partes = pedidos.filter((pedido) => !pedido.startsWith('--'));
const todos = readdirSync(PASTA).filter((arquivo) => arquivo.endsWith(FIM)).map((arquivo) => arquivo.slice(0, -FIM.length));
const escolhidos = todos.filter((nome) => !partes.length || partes.some((parte) => nome.includes(parte)))
  .sort((a, b) => Number(DEMORADOS.includes(b)) - Number(DEMORADOS.includes(a)));
if (!escolhidos.length) {
  console.error(`Nenhum teste com esse nome. Os que existem:\n  ${todos.join('\n  ')}`);
  process.exit(1);
}

/** @param {string} nome @param {string} [semente] @returns {Promise<{ nome: string, passou: boolean, certas: number, texto: string, segundos: number }>} */
const rodar = (nome, semente) => new Promise((pronto) => {
  const comeco = Date.now();
  const processo = spawn(process.execPath, [join(PASTA, nome + FIM)], { env: { ...process.env, ...(comFotos && { FOTOS: '1' }), ...(semente && { SEMENTE: semente }) } });
  let texto = '';
  const passouDoTempo = setTimeout(() => { texto += '   ✘ passou do tempo\n'; processo.kill(); }, LIMITE);
  for (const saida of [processo.stdout, processo.stderr]) saida.on('data', (pedaco) => { texto += pedaco; });
  processo.on('close', (codigo) => {
    clearTimeout(passouDoTempo);
    const CONTA = /(\d+) certas, \d+ com falha\n?/;
    const conta = CONTA.exec(texto);
    pronto({
      nome, passou: codigo === 0 && Number(conta?.[1]) > 0, certas: Number(conta?.[1] ?? 0),
      texto: texto.replace(CONTA, '').trimEnd(), segundos: Math.round((Date.now() - comeco) / 1000)
    });
  });
});

const largo = Math.max(...escolhidos.map((nome) => nome.length)) + 2;
const contar = ({ nome, passou, certas, texto, segundos }, nota = '') => {
  console.log(`${passou ? '✔' : '✘'} ${nome.padEnd(largo)} ${String(certas).padStart(3)} certas ${String(segundos).padStart(4)} s${nota}`);
  if (texto) console.log(texto);
};

if (comFotos) rmSync(join(PASTA, 'fotos'), { recursive: true, force: true });
console.log(`${escolhidos.length} ${escolhidos.length > 1 ? 'testes' : 'teste'}, até ${JUNTOS} por vez.\n`);
const comeco = Date.now();
const fila = [...escolhidos];
const falharam = [];
let certas = 0;
await Promise.all(Array.from({ length: JUNTOS }, async () => {
  while (fila.length) {
    const resultado = await rodar(fila.shift());
    contar(resultado);
    if (resultado.passou) certas += resultado.certas;
    else falharam.push(resultado);
  }
}));

// Com três navegadores abertos o computador pode ficar lento, e um teste que mede tempo falhar por isso. Sozinho, ele diz a verdade.
// Os que sorteiam as lutas repetem as mesmas, pela semente que escreveram.
const quebrados = [];
const naSegunda = [];
if (falharam.length) console.log('\nDe novo, um de cada vez, os que falharam:\n');
for (const { nome, texto } of falharam) {
  const resultado = await rodar(nome, /semente (\d+)/.exec(texto)?.[1]);
  contar(resultado);
  if (resultado.passou) certas += resultado.certas;
  (resultado.passou ? naSegunda : quebrados).push(nome);
}
if (naSegunda.length) console.log(`\nSó na segunda vez: ${naSegunda.join(', ')}. Pode ter sido lentidão, mas leia acima o que falhou na primeira.`);

const minutos = ((Date.now() - comeco) / 60e3).toFixed(1).replace('.', ',');
console.log(quebrados.length ? `\n✘ Com falha: ${quebrados.join(', ')}. (${minutos} min)` : `\n✔ Tudo certo: ${certas} verificações em ${minutos} min.`);
if (comFotos) console.log(`Fotos em ${join(PASTA, 'fotos')}`);
process.exitCode = quebrados.length ? 1 : 0;
