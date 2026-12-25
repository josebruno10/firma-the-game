// O que todo teste usa: abre o jogo, roda código dentro dele e conta o que deu certo.
//
//   import { abrirJogo } from './base/jogo.mjs';
//   const { testar, fim } = await abrirJogo();
//   await testar('todo mundo começa com duas barras', () => { entrarNoModo('livre', true); comecarLuta(); return luta.j1.barras === 2; });
//   await fim();
//
// Atenção: as funções passadas para noJogo, testar e esperar rodam DENTRO da página. Lá elas enxergam tudo o que os
// arquivos de js/ criam (luta, PERSONAGENS, $...), mas nada do que está em volta delas no teste. O que precisar vir
// de fora vai como valor, no fim: noJogo((golpe) => { luta.j1.comandos[golpe] = 5; }, 'soco').
import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { abrirNavegador } from './navegador.mjs';
import { servir } from './servidor.mjs';

export const RAIZ = fileURLToPath(new URL('../../../', import.meta.url));
const FOTOS = fileURLToPath(new URL('../fotos/', import.meta.url));
const ESTE = basename(process.argv[1], '.teste.mjs');

export const dormir = (ms) => new Promise((pronto) => { setTimeout(pronto, ms); });

/* ==================== a conta do que deu certo ==================== */

let certas = 0;
let falhas = 0;

/** Uma verificação. O detalhe só aparece quando ela falha. */
export function conferir(nome, certo, detalhe = '') {
  if (certo) { certas++; return; }
  falhas++;
  console.log(`   ✘ ${nome}${detalhe === '' ? '' : `  →  ${typeof detalhe === 'string' ? detalhe : JSON.stringify(detalhe)}`}`);
}

process.on('exit', () => {
  if (falhas) process.exitCode = 1;
  if (certas + falhas) console.log(`${certas} certas, ${falhas} com falha`);
});

/* ==================== o jogo aberto ==================== */

const TECLAS = { Space: [' ', 32], Enter: ['Enter', 13], Escape: ['Escape', 27] };
const letra = (codigo) => TECLAS[codigo]?.[0] ?? codigo.replace('Key', '').toLowerCase();
const numero = (codigo) => TECLAS[codigo]?.[1] ?? (codigo.startsWith('Key') ? codigo.charCodeAt(3) : 0);

/**
 * Sem nada, abre o index.html direto da pasta, como quem baixou o jogo. Com site, abre por um servidor local.
 * @param {{ site?: boolean, trocar?: Parameters<typeof servir>[1] }} [opcoes]
 */
export async function abrirJogo({ site = false, trocar } = {}) {
  const servidor = site || trocar ? await servir(RAIZ, trocar) : null;
  const { cdp, erros, fechar } = await abrirNavegador();

  /** Roda uma função dentro do jogo e traz o que ela devolver. */
  const noJogo = async (funcao, ...valores) => {
    const { exceptionDetails: erro, result } = await cdp('Runtime.evaluate', {
      expression: `(${funcao})(...${JSON.stringify(valores)})`, returnByValue: true, awaitPromise: true
    });
    if (erro) throw new Error(erro.exception?.description ?? erro.text);
    return result.value;
  };

  /** Espera a função devolver algo verdadeiro. Devolve false se o tempo acabar antes. */
  const esperar = async (funcao, ms = 5000, ...valores) => {
    for (const fim = Date.now() + ms; Date.now() < fim; await dormir(25)) if (await noJogo(funcao, ...valores)) return true;
    return false;
  };

  /** Passa se a função devolver exatamente true. Se devolver outra coisa, é ela que aparece na falha. */
  const testar = async (nome, funcao, ...valores) => {
    const resposta = await noJogo(funcao, ...valores).catch((erro) => erro.message.slice(0, 400));
    conferir(nome, resposta === true, resposta ?? 'nada');
  };

  const abriu = () => esperar(() => typeof telaAtual === 'function' && telaAtual() === 'inicio' && document.getElementById('carregando').hidden, 30000);
  const recarregar = async () => { await cdp('Page.reload'); await dormir(500); await abriu(); };

  const desce = (codigo, repetida = false) => cdp('Input.dispatchKeyEvent', {
    type: 'keyDown', code: codigo, key: letra(codigo), windowsVirtualKeyCode: numero(codigo), autoRepeat: repetida,
    text: { Enter: '\r', Space: ' ' }[codigo] ?? ''
  });
  const sobe = (codigo) => cdp('Input.dispatchKeyEvent', { type: 'keyUp', code: codigo, key: letra(codigo), windowsVirtualKeyCode: numero(codigo) });
  const tecla = async (codigo) => { await desce(codigo); await dormir(45); await sobe(codigo); await dormir(45); };

  /** Clica no botão que está à vista e tem este texto. */
  const clicar = async (texto) => {
    const achou = await noJogo((procurado) => {
      const botao = [...document.querySelectorAll(`.tela--${telaAtual()} button`)].find((um) => um.offsetWidth && um.textContent.includes(procurado));
      botao?.click();
      return Boolean(botao);
    }, texto);
    if (!achou) conferir(`existe o botão "${texto}"`, false, await tela());
    await dormir(60);
  };
  /** Clica no primeiro elemento à vista que combina com o seletor de CSS. */
  const clicarEm = (seletor) => noJogo((procurado) => {
    [...document.querySelectorAll(procurado)].find((um) => um.offsetWidth).click();
  }, seletor);
  const tela = () => noJogo(() => telaAtual());

  /** O que passou da borda do palco, entre os elementos da tela atual que combinam com o seletor. O certo é voltar []. */
  const foraDoPalco = (seletor = 'button, h2, p') => noJogo((procurados) => {
    const palco = document.getElementById('palco').getBoundingClientRect();
    return JSON.stringify([...document.querySelectorAll(`.tela--${telaAtual()} :is(${procurados})`)].filter((um) => um.offsetWidth).filter((um) => {
      const r = um.getBoundingClientRect();
      return r.left < palco.left - 1 || r.right > palco.right + 1 || r.top < palco.top - 1 || r.bottom > palco.bottom + 1;
    }).map((um) => um.id || um.textContent.trim().slice(0, 12) || um.tagName));
  }, seletor);

  const cabe = async (nome, seletor) => { const fora = await foraDoPalco(seletor); conferir(nome, fora === '[]', fora); };

  /** Guarda uma foto da tela em ferramentas/testes/fotos, quando os testes rodam com --fotos. */
  const foto = async (nome) => {
    if (!process.env.FOTOS) return;
    mkdirSync(FOTOS, { recursive: true });
    const { data } = await cdp('Page.captureScreenshot', { format: 'png' });
    writeFileSync(join(FOTOS, `${ESTE}-${nome}.png`), Buffer.from(data, 'base64'));
  };

  const fecharTudo = async () => { await fechar(); servidor?.fechar(); };
  /** Fecha tudo. Um erro no console do navegador também conta como falha. */
  const fim = async () => { conferir('sem erros no console', erros.length === 0, erros.slice(0, 4).join(' | ')); await fecharTudo(); };

  // um controle de videogame de mentira: o teste põe os botões apertados em window.pads
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: "Object.defineProperty(navigator, 'getGamepads', { value: () => window.pads ?? [], configurable: true, writable: true })" });
  // com a luta já decidida, anda até a próxima tela: passa pela finalização e pelo replay
  await cdp('Page.addScriptToEvaluateOnNewDocument', { source: "window.ateOFim = () => { passo(); for (let i = 0; i < 600 && luta?.fase === 'acabou' && telaAtual() === 'luta'; i++) passo(); }" });
  await cdp('Page.navigate', { url: servidor?.endereco ?? pathToFileURL(join(RAIZ, 'index.html')).href });
  if (!await abriu()) throw new Error('O jogo não abriu.');
  return { noJogo, testar, esperar, conferir, tela, clicar, clicarEm, tecla, desce, sobe, foraDoPalco, cabe, foto, recarregar, cdp, erros, fim, fechar: fecharTudo, endereco: servidor?.endereco };
}
