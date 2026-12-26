// Descobre quais sequências de golpes emendam até o fim, para escolher as missões de combo de alguém (js/modos/missoes.js).
// Mostra as de maior dano, separadas pela quantidade de golpes.
//
//   node ferramentas/testes/combos.mjs lucas        só do Lucas
//   node ferramentas/testes/combos.mjs              de todo mundo (alguns minutos)
import { availableParallelism } from 'node:os';
import { abrirJogo } from './base/jogo.mjs';

const so = process.argv[2];
const ABERTOS = Math.max(1, Math.min(3, availableParallelism() - 1));      // navegadores ao mesmo tempo

/** Roda dentro do jogo: prepara a página para tentar(). */
function preparar() {
  som.ligado = false;
  window.requestAnimationFrame = () => 0;
  window.mostrarPasso = window.desenharLuta = window.encherVida = () => {};
  const VIDA = 100000;

  /** Faz a sequência no boneco parado, começando a esta distância. Devolve o dano, ou 0 se ele escapou no meio. */
  const tentar = (quem, acordado, golpes, distancia) => {
    entrarNoModo('missoes');
    escolhas.j1.indice = quem;
    chamarBoneco();
    luta.treino = { passos: [passoDaMissao({ golpes, acordado }), passoDaMissao({ golpes, acordado })], indice: 0, ultimo: null, acertos: [], pronto: 0 };
    aparelho = 'j1';
    const { j1, j2 } = luta;
    const c = j1.comandos;
    j1.x = 420;
    j2.x = 420 + distancia;
    j2.vidaCheia = j2.vida = VIDA;
    j2.totalDeBarras = 1;
    let feitos = 0;
    for (let i = 0; i < 520; i++) {
      if (luta.treino.pronto > 0 || luta.treino.indice > 0) return VIDA - j2.vida;
      if (j1.ficha.golpes.atacar.versoes?.[0].liga) j1.flex = 600;      // o flex do Vitor já ligado, como na missão
      if (luta.congelar <= 0 && feitos < golpes.length && (!acordado || j1.ficha !== j1.fichaDoComeco)) {
        const golpe = golpes[feitos];
        const pode = feitos ? j1.podeEmendar && (!j1.golpe?.aereo || j1.noChao) : j1.livre && j1.noChao;
        if (golpe === 'voadora') {
          if (j1.noChao && j1.livre) c.pular = 2;
          else if (j1.vy > 7) { c.chute = 3; feitos++; }
          c.direita = distancia > 100;
        } else if (pode) {
          c.abaixar = golpe === 'rasteira';
          c[golpe === 'rasteira' ? 'chute' : golpe] = 3;
          c.direita = feitos > 0;
          passo();
          if (j1.atacando && j1.quadro === 0) feitos++;
          continue;
        }
      }
      if (feitos && j1.livre && j1.noChao && j2.apanhou === 0 && !luta.caixas.length) return 0;
      passo();
    }
    return 0;
  };

  /** Vai aumentando as sequências que deram certo: [golpes, dano]. */
  window.combosDe = (quem, acordado) => {
    const certas = [];
    const aumentar = (/** @type {string[]} */ antes) => {
      const ultimo = antes.at(-1);
      if (ultimo === 'especial' || antes.length === 5) return;
      let proximos = ['soco', 'chute', 'rasteira', 'atacar', 'forte', 'especial'];
      if (!antes.length) proximos = ['voadora', 'soco', 'chute', 'rasteira', 'atacar'];
      else if (ultimo === 'forte' || antes.length === 4) proximos = ['especial'];
      else if (antes.length === 3) proximos = ['forte', 'especial'];
      for (const golpe of proximos) {
        const golpes = [...antes, golpe];
        const dano = Math.max(...[84, 100, 120].map((distancia) => tentar(quem, acordado, golpes, distancia)));
        if (!dano) continue;
        if (golpes.length > 1) certas.push([golpes.join(', '), dano]);
        aumentar(golpes);
      }
    };
    aumentar([]);
    return certas.sort((a, b) => b[1] - a[1]);
  };
  return PERSONAGENS.flatMap((ficha, quem) => [false, ...(ficha.acordado ? [true] : [])].map((acordado) => ({ quem, acordado, pasta: ficha.pasta, nome: ficha.nome })));
}

const jogos = await Promise.all(Array.from({ length: so ? 1 : ABERTOS }, () => abrirJogo()));
const [todos] = await Promise.all(jogos.map(({ noJogo }) => noJogo(preparar)));
const fila = todos.filter(({ pasta }) => !so || pasta === so);
if (!fila.length) {
  console.log(`Não conheço "${so}". As pastas são: ${[...new Set(todos.map(({ pasta }) => pasta))].join(', ')}.`);
  process.exitCode = 1;
}
await Promise.all(jogos.map(async ({ noJogo, fechar }) => {
  for (let um = fila.shift(); um; um = fila.shift()) {
    const certas = await noJogo((quem, acordado) => combosDe(quem, acordado), um.quem, um.acordado);
    console.log(`\n${um.nome}${um.acordado ? ', no segundo modo' : ''}`);
    for (const quantos of [2, 3, 4, 5]) {
      const destas = certas.filter(([golpes]) => golpes.split(', ').length === quantos);
      if (destas.length) console.log(`  ${quantos} golpes (${destas.length} emendam):\n${destas.slice(0, 6).map(([golpes, dano]) => `    ${golpes}  →  ${dano} de dano`).join('\n')}`);
    }
  }
  await fechar();
}));
