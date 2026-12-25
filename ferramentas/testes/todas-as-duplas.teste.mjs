// Todo mundo contra todo mundo, sem nenhum erro no caminho.
import { abrirJogo } from './base/jogo.mjs';

const { noJogo, conferir, fim } = await abrirJogo();

await noJogo(() => {
  window.__e = [];
  addEventListener(
    'error',
    (e) =>
      __e.push((e.message || 'recurso ' + (e.target?.src || e.target?.href)) + ' ' + (e.filename || '') + ':' + (e.lineno || '')),
    true
  );
  addEventListener('unhandledrejection', (e) => __e.push('promessa ' + e.reason));
});
const r = await noJogo(async () => {
  window.requestAnimationFrame = () => 0;
  som.ligado = false;
  let n = 0;
  for (let a = 0; a < PERSONAGENS.length; a++)
    for (let b = 0; b < PERSONAGENS.length; b++) {
      try {
        contraComputador = true;
        escolhas.j1.indice = a;
        escolhas.j2.indice = b;
        cenario = CENARIOS[(a + b) % CENARIOS.length];
        comecarLuta();
        acabarConversa();
        for (const q of ['j1', 'j2']) luta[q].energia = 100;
        luta.fase = 'lutando';
        for (let i = 0; i < 900; i++) {
          if (i % 40 === 5) {
            const k = ['soco', 'chute', 'atacar', 'forte', 'especial'][((i / 40) | 0) % 5];
            luta.j1.comandos[k] = 5;
          }
          if (i % 300 === 0) luta.j1.energia = 100;
          passo();
          if (i % 30 === 0) {
            atualizarPlacar();
            desenharLuta(i * 16);
          }
        }
        n++;
      } catch (e) {
        __e.push(PERSONAGENS[a].nome + ' x ' + PERSONAGENS[b].nome + ': ' + e.stack.slice(0, 300));
      }
    }
  return { lutas: n, erros: [...new Set(__e)].slice(0, 12) };
});
const quantos = await noJogo(() => PERSONAGENS.length);
conferir('todas as duplas lutaram', r.lutas === quantos ** 2, r.lutas);
conferir('nenhum erro', r.erros.length === 0, r.erros);

await fim();
