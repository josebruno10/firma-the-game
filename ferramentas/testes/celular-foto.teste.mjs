// Celular: Foto da vitória.
import { abrirNoCelular } from './base/celular.mjs';
import { dormir } from './base/jogo.mjs';

const { noJogo, esperar, conferir, cabe, tela, foto, toca, fim } = await abrirNoCelular({ site: true });

await noJogo(() => {
  window.tem = true;
  navigator.canShare = () => true;
  window.mandou = null;
  navigator.share = async (d) => {
    mandou = d;
  };
});
await noJogo(() => {
  entrarNoModo('livre', true);
  escolhas.j1.indice = 0;
  escolhas.j2.indice = 2;
  cenario = CENARIOS[0];
  comecarLuta();
  acabarConversa();
  luta.computadores = [];
  luta.fase = 'lutando';
  luta.passos = 200;
});
await dormir(500);
await noJogo(() => {
  luta.j2.barras = 0;
  luta.j2.vida = 0;
  acabarLuta();
  mostrarResultado();
});
await dormir(500);
await noJogo(() => {
  $('fotografar').hidden = false;
});
await dormir(2600);
await foto('fim');
await cabe('botões do fim cabem', 'button');
if (await noJogo(() => $('fotografar').hidden)) {
  await noJogo(() => {
    $('fotografar').hidden = false;
  });
}
await toca('#fotografar');
await dormir(500);
conferir('abre a foto', (await tela()) === 'foto', await tela());
await foto('foto');
await cabe('botões da foto cabem', 'button');
conferir('mostra mandar, esconde copiar', await noJogo(() => !$('foto-mandar').hidden && $('foto-copiar').hidden));
const m = await noJogo(() => {
  const r = $('foto-folha').getBoundingClientRect();
  const p = palco.getBoundingClientRect();
  return r.top >= p.top && r.bottom <= p.bottom && r.left >= p.left && r.width > 150 && Math.abs(r.width - r.height) < 2;
});
conferir('foto inteira na tela', m);
if (await esperar(() => foto?.arquivo, 2000)) {
  await toca('#foto-mandar');
  await dormir(200);
  conferir(
    'mandou a imagem',
    await noJogo(() => mandou?.files?.[0]?.type === 'image/png' && mandou.text.startsWith('Zé venceu!')),
    await noJogo(() => JSON.stringify(mandou))
  );
}
await toca('#foto-voltar');
await dormir(150);
conferir('volta para o fim', (await tela()) === 'fim');
await noJogo(() => {
  FINAIS.ze.frase = 'Uma frase de final bem comprida, para ver se ela cabe embaixo da turma inteira.';
  subida = { quem: 0, etapa: 8, derrotas: 2, passos: 9000, degraus: [] };
  entrarNoModo('arcade');
  abrirFinal();
});
await dormir(500);
await foto('campeao');
await cabe('botões do campeão cabem', 'button');

await fim();
