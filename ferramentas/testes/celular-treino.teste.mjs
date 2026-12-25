// Celular: Treino.
import { abrirNoCelular } from './base/celular.mjs';
import { dormir } from './base/jogo.mjs';

const { noJogo, esperar, conferir, cabe, foto, toca, fim } = await abrirNoCelular();

await noJogo(() => {
  abrirMenu('treino');
});
await dormir(120);
await toca('#menu-opcoes button:nth-child(2)');
conferir('missões', await noJogo(() => telaAtual() === 'selecao' && modo === 'missoes'));
await noJogo(() => {
  escolhas.j1.indice = 8;
  atualizarCartas();
});
await toca('#escolher');
await esperar(() => telaAtual() === 'luta', 3000);
await dormir(300);
await foto('missao');
await cabe('cabe', 'button, h2');
await noJogo(() => {
  irParaPasso(7);
});
await dormir(150);
await foto('longa');
const cx = JSON.parse(
  await noJogo(() =>
    JSON.stringify(
      [$('painel').getBoundingClientRect(), palco.getBoundingClientRect(), $('pausar').getBoundingClientRect()].map((r) =>
        [r.left, r.top, r.right, r.bottom].map(Math.round)
      )
    )
  )
);
conferir('painel dentro do palco', cx[0][0] >= cx[1][0] && cx[0][2] <= cx[1][2] + 1, JSON.stringify(cx));
await noJogo(() => {
  irParaPasso(0);
  luta.computadores = [];
  luta.j1.x = 420;
  luta.j2.x = 510;
});
let fez = false;
for (let k = 0; k < 4 && !fez; k++) {
  await noJogo(() => {
    luta.j1.x = 420;
    luta.j2.x = 510;
  });
  await toca('#acoes [data-comando=soco]');
  await toca('#acoes [data-comando=chute]');
  fez = await esperar(() => luta.treino.pronto > 0 || luta.treino.indice === 1, 900);
}
conferir('missão no toque', fez, await noJogo(() => JSON.stringify([luta.treino.feitos, luta.j1.acao])));
await noJogo(() => {
  entrarNoModo('treinolivre');
  escolhas.j1.indice = 2;
  escolhas.j2.indice = 1;
  cenario = CENARIOS[2];
  comecarLuta();
  acabarConversa();
});
await esperar(() => luta.fase === 'lutando', 3000);
await noJogo(() => {
  $('aviso').textContent = '';
});
await dormir(200);
await foto('livre');
const md = JSON.parse(
  await noJogo(() =>
    JSON.stringify(
      [...document.querySelectorAll('#acoes i,#direcional')]
        .map((e) => e.getBoundingClientRect())
        .concat($('medidor-golpe').closest('.medidor').getBoundingClientRect())
        .map((r) => [r.left, r.top, r.right, r.bottom].map(Math.round))
    )
  )
);
const m = md.pop();
conferir(
  'medidor longe dos botões',
  md.every((r) => r[0] >= m[2] || r[2] <= m[0] || r[1] >= m[3] || r[3] <= m[1]),
  JSON.stringify([m, md])
);
await toca('#pausar');
await dormir(150);
await foto('pausa');
await cabe('cabe pausa', 'button, h2');

await fim();
