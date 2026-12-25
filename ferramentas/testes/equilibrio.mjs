// Computador contra computador, todo mundo contra todo mundo: mostra quanto cada um vence.
// O ideal é cada um ficar perto de 50%. Vale rodar depois de mudar a ficha ou os golpes de alguém.
//
//   node ferramentas/testes/equilibrio.mjs              9 lutas por dupla, de cada lado (cerca de um minuto)
//   node ferramentas/testes/equilibrio.mjs 30           mais lutas: demora mais e erra menos
//   node ferramentas/testes/equilibrio.mjs 30 kevyn     só as lutas do Kevyn
import { availableParallelism } from 'node:os';
import { abrirJogo } from './base/jogo.mjs';

const vezes = Number(process.argv[2] ?? 9);
const so = process.argv[3];
const ABERTOS = Math.max(1, Math.min(3, availableParallelism() - 1));      // navegadores ao mesmo tempo

/** Roda dentro do jogo: faz a parte dele das lutas e conta os pontos de cada um. */
function lutar(vezes, so, parte, partes) {
  som.ligado = false;
  replay.ligado = false;
  window.requestAnimationFrame = () => 0;
  window.mostrarResultado = window.desenharLuta = () => {};
  const placar = PERSONAGENS.map(() => ({ pontos: 0, lutas: 0 }));
  const duracoes = [];
  const duplas = PERSONAGENS.flatMap((a, i) => PERSONAGENS.map((b, k) => [i, k]).filter(([, k]) => k !== i && (!so || [a.pasta, PERSONAGENS[k].pasta].includes(so))));
  let quebrados = 0;
  for (const [a, b] of duplas.filter((_, i) => i % partes === parte)) {
    for (let vez = 0; vez < vezes; vez++) {
      entrarNoModo('livre', true);
      cenario = CENARIOS[(a + b + vez) % CENARIOS.length];
      escolhas.j1.indice = a;
      escolhas.j2.indice = b;
      comecarLuta();
      acabarConversa();
      const { j1, j2 } = luta;
      Object.assign(luta, { fase: 'lutando', passos: 200, computadores: [new Computador(j2)] });
      const outro = new Computador(j1);
      for (let i = 0; i < 9000 && luta.fase === 'lutando'; i++) {
        if (luta.congelar <= 0) outro.pensar(j2);
        passo();
        for (const l of [j1, j2]) if (!Number.isFinite(l.x + l.y + l.vx + l.vy + l.vida) || l.y > CHAO + 0.01) quebrados++;
      }
      duracoes.push(TEMPO_DE_LUTA * 60 - luta.tempo);
      const diferenca = Math.sign(j1.parteDaVida - j2.parteDaVida);
      placar[a].pontos += (1 + diferenca) / 2;
      placar[b].pontos += (1 - diferenca) / 2;
      placar[a].lutas++;
      placar[b].lutas++;
    }
  }
  return { placar, duracoes, quebrados, nomes: PERSONAGENS.map((f) => [f.nome, f.pasta]) };
}

const partes = await Promise.all(Array.from({ length: ABERTOS }, async (_, parte) => {
  const { noJogo, erros, fechar } = await abrirJogo();
  const resposta = await noJogo(lutar, vezes, so, parte, ABERTOS);
  await fechar();
  return { ...resposta, erros };
}));

const { nomes } = partes[0];
if (so && !nomes.some(([, pasta]) => pasta === so)) {
  console.log(`Não conheço "${so}". As pastas são: ${nomes.map(([, pasta]) => pasta).join(', ')}.`);
  process.exit(1);
}
nomes.map(([nome, pasta], i) => {
  const pontos = partes.reduce((soma, { placar }) => soma + placar[i].pontos, 0);
  const lutas = partes.reduce((soma, { placar }) => soma + placar[i].lutas, 0);
  return { nome, pasta, lutas, vence: 100 * pontos / lutas };
}).filter(({ pasta, lutas }) => lutas && (!so || pasta === so)).sort((a, b) => b.vence - a.vence).forEach(({ nome, lutas, vence }) => {
  const margem = Math.round(196 * Math.sqrt(0.25 / lutas));
  console.log(`${nome.padEnd(16)} ${vence.toFixed(0).padStart(3)}%  ${'█'.repeat(Math.round(vence / 2))}  (${lutas} lutas, margem de ${margem} pontos)`);
});
const duracoes = partes.flatMap((parte) => parte.duracoes).sort((a, b) => a - b);
console.log(`\nLuta do meio: ${(duracoes[duracoes.length >> 1] / 60).toFixed(0)} s. A mais curta: ${(duracoes[0] / 60).toFixed(0)} s. A mais longa: ${(duracoes.at(-1) / 60).toFixed(0)} s.`);
const ruins = [...partes.flatMap((parte) => parte.erros), ...partes.filter((parte) => parte.quebrados).map((parte) => `${parte.quebrados} números quebrados`)];
if (ruins.length) { console.log(`\nErros no caminho:\n${ruins.slice(0, 5).join('\n')}`); process.exitCode = 1; }
