// Celular: Dedos fora do lugar, deslizando e dois ao mesmo tempo.
import { abrirNoCelular } from './base/celular.mjs';
import { dormir } from './base/jogo.mjs';

const { noJogo, conferir, meio, encosta, levanta, lutar, fim } = await abrirNoCelular();

// o toque vale para o botão mais perto, sem precisar acertar em cheio
await lutar();
const nomes = JSON.parse(await noJogo(() => JSON.stringify([...$('acoes').children].map((e) => e.dataset.comando))));
const c = {};
for (const nome of nomes) c[nome] = await meio(`#acoes [data-comando=${nome}]`);
const quem = async (x, y) => {
  await encosta(1, [x, y]);
  await dormir(25);
  const r = await noJogo(() => [...apertadosNaTela()].join());
  await levanta(1);
  await dormir(15);
  return r;
};
for (const nome of nomes) {
  const [x, y, w] = c[nome];
  for (const [dx, dy] of [
    [0, 0],
    [0.42, 0],
    [-0.42, 0],
    [0, 0.42],
    [0, -0.42]
  ]) {
    const r = await quem(x + dx * w, y + dy * w);
    conferir('dentro do ' + nome, r === nome, r + ' ' + [dx, dy]);
  }
}
const [xs, ys, ws] = c.soco;
const [xd, yd, wd] = c.defender;
conferir('fora do desenho, do lado do soco', (await quem(xs - ws * 0.75, ys)) === 'soco');
conferir('longe não vale nada', (await quem(xs - ws * 1.6, ys)) === '');
conferir('canto do defender', (await quem(xd - wd * 0.6, Math.min(yd + wd * 0.45, 388))) === 'defender');
const m = await meio('#direcional');
for (const [dx, dy, e] of [
  [50, 0, 'direita'],
  [-50, 0, 'esquerda'],
  [0, -50, 'cima'],
  [0, 50, 'baixo'],
  [40, -40, 'direita,cima'],
  [-40, 40, 'esquerda,baixo'],
  [90, 8, 'direita'],
  [2, 2, '']
])
  conferir('cruz ' + e, (await quem(m[0] + dx, m[1] + dy)) === e, await quem(m[0] + dx, m[1] + dy));
conferir(
  'barra no botão do especial',
  (await noJogo(() => ((luta.j1.energia = 30), atualizarPlacar(), $('toque').style.getPropertyValue('--energia')))) === '30%'
);

await fim();
