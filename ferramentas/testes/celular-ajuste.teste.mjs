// Celular: Mudar o tamanho e o lugar dos botões.
import { abrirNoCelular } from './base/celular.mjs';
import { dormir } from './base/jogo.mjs';

const { noJogo, conferir, cabe, tela, foto, recarregar, tamanho, meio, toca, encosta, arrasta, levanta, lutar, fim } =
  await abrirNoCelular();

await toca('#opcoes');
const b = await noJogo(() => {
  const b = [...document.querySelectorAll('#menu-opcoes button')].find((b) => b.textContent.includes('Botões da tela'));
  b.dataset.alvo = '1';
  return Boolean(b.offsetWidth);
});
conferir('opção aparece no celular', b);
await toca('[data-alvo]');
await dormir(150);
conferir('abre', (await tela()) === 'ajuste');
await foto('ajuste');
await cabe('cabe ajuste', 'button, h2');
conferir(
  'botões à mostra',
  await noJogo(() => getComputedStyle($('acoes')).visibility === 'visible' && $('direcional').offsetWidth > 0)
);
const antes = await meio('#acoes [data-comando=soco]');
await encosta(1, '#acoes [data-comando=soco]');
await arrasta(1, '#acoes [data-comando=soco]', -20, -10);
await dormir(40);
await foto('arrastando');
await arrasta(1, [antes[0] - 120, antes[1] - 60]);
await dormir(40);
await levanta(1);
await dormir(60);
const depois = await meio('#acoes [data-comando=soco]');
conferir(
  'foi com o dedo',
  Math.abs(depois[0] - antes[0] + 120) < 2 && Math.abs(depois[1] - antes[1] + 60) < 2,
  JSON.stringify([antes, depois])
);
const c0 = await meio('#direcional');
await encosta(1, '#direcional');
await arrasta(1, [c0[0] + 90, c0[1] - 40]);
await dormir(40);
await levanta(1);
const c1 = await meio('#direcional');
conferir('a cruz também vai', Math.abs(c1[0] - c0[0] - 90) < 2 && Math.abs(c1[1] - c0[1] + 40) < 2, JSON.stringify([c0, c1]));
const p0 = await meio('#acoes [data-comando=especial]');
await encosta(1, '#acoes [data-comando=especial]');
await arrasta(1, [843, 5]);
await dormir(40);
await levanta(1);
const p1 = await meio('#acoes [data-comando=especial]');
conferir('não sai da tela', p1[0] + p1[2] / 2 <= 845 && p1[1] - p1[3] / 2 >= -1, JSON.stringify([p0, p1]));
// dois dedos, duas peças
const s0 = await meio('#acoes [data-comando=chute]');
const a0 = await meio('#acoes [data-comando=atacar]');
await encosta(1, '#acoes [data-comando=chute]');
await encosta(2, '#acoes [data-comando=atacar]');
await arrasta(1, [s0[0] - 30, s0[1]]);
await arrasta(2, [a0[0], a0[1] - 30]);
await dormir(50);
await levanta(1);
await levanta(2);
await dormir(400); // logo depois de dois dedos, o navegador ainda não aceita um toque novo
const s1 = await meio('#acoes [data-comando=chute]');
const a1 = await meio('#acoes [data-comando=atacar]');
conferir(
  'dois dedos ao mesmo tempo',
  Math.abs(s1[0] - s0[0] + 30) < 2 && Math.abs(a1[1] - a0[1] + 30) < 2,
  JSON.stringify([s0, s1, a0, a1])
);
conferir('nada preso', await noJogo(() => arrastando.size === 0 && dedos.size === 0));
const w = (await meio('#acoes [data-comando=soco]'))[2];
await toca('#ajuste-maior');
await toca('#ajuste-maior');
const w2 = (await meio('#acoes [data-comando=soco]'))[2];
conferir('maior', Math.abs(w2 / w - 1.2) < 0.02, w + ' ' + w2);
conferir('escreve o tamanho', await noJogo(() => $('ajuste-tamanho').textContent === '120%'));
await foto('maior');
for (let k = 0; k < 9; k++) await toca('#ajuste-menor');
conferir(
  'mínimo',
  await noJogo(() => ajuste.tamanho === 0.7 && $('ajuste-tamanho').textContent === '70%'),
  await noJogo(() => ajuste.tamanho)
);
for (let k = 0; k < 12; k++) await toca('#ajuste-maior');
conferir('máximo', await noJogo(() => ajuste.tamanho === 1.4));
await foto('maximo');
conferir(
  'maiores e todos na tela',
  await noJogo(() =>
    pecasDoToque().every(([, p]) => {
      const r = medirPeca(p);
      return r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1;
    })
  )
);
for (let k = 0; k < 4; k++) await toca('#ajuste-menor');
await encosta(1, '#acoes [data-comando=esquivar]');
await arrasta(1, [422, 60]);
await dormir(40);
await levanta(1);
await dormir(40);
await foto('meio');
conferir(
  'não cobre a barra nem o pausar',
  await noJogo(() => {
    const b = $('ajuste-barra').getBoundingClientRect();
    const r = medirPeca($('acoes').querySelector('[data-comando=esquivar]'));
    return r.left >= b.right - 1 || r.right <= b.left + 1 || r.top >= b.bottom - 1;
  })
);
await toca('.tela--ajuste .voltar');
conferir('pronto volta', await noJogo(() => menuAberto === 'opcoes' && telaAtual() === 'menu'));
// vale na luta, mesmo depois de recarregar
await recarregar();
await lutar();
await foto('luta');
await toca('#acoes [data-comando=soco]');
await dormir(60);
conferir(
  'o soco funciona no lugar novo',
  await noJogo(() => luta.j1.acao === 'soco' || luta.j1.golpe !== null),
  await noJogo(() => luta.j1.acao)
);
await dormir(500);
const cr = await meio('#direcional');
await encosta(1, [cr[0] + 40, cr[1]]);
await dormir(80);
conferir('a cruz funciona no lugar novo', await noJogo(() => luta.j1.comandos.direita));
await levanta(1);
for (const [w, h, nome] of [
  [640, 360, 'pequeno'],
  [1024, 768, 'tablet']
]) {
  await tamanho(w, h);
  await lutar();
  const r = JSON.parse(
    await noJogo(() =>
      JSON.stringify(
        [...document.querySelectorAll('#acoes i,#direcional')].map((e) => {
          const r = e.getBoundingClientRect();
          return [Math.round(Math.min(r.left, r.top, innerWidth - r.right, innerHeight - r.bottom)), Math.round(r.width)];
        })
      )
    )
  );
  conferir(
    'no ' + nome + ' nada some',
    r.every((x) => x[0] >= -1),
    JSON.stringify(r)
  );
  await foto(`tela-${nome}`);
}
await tamanho(844, 390);
await noJogo(() => {
  irAoInicio();
  abrirAjuste();
});
await dormir(100);
await toca('#ajuste-padrao');
const v = await meio('#acoes [data-comando=soco]');
conferir(
  'padrão devolve tudo',
  Math.abs(v[0] - antes[0]) < 1 &&
    Math.abs(v[1] - antes[1]) < 1 &&
    (await noJogo(() => ajuste.tamanho === 1 && Object.keys(ajuste.lugares).length === 0)),
  JSON.stringify([antes, v])
);

await fim();
