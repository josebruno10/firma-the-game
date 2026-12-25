// Celular: Figurinhas.
import { abrirNoCelular } from './base/celular.mjs';
import { dormir } from './base/jogo.mjs';

const { noJogo, esperar, conferir, cabe, tela, foraDoPalco, foto, recarregar, cdp, tamanho, toca, fim } = await abrirNoCelular({
  site: true
});

await noJogo(() => {
  localStorage.clear();
  som.ligado = false;
  window.mandados = [];
  navigator.canShare = () => true;
  navigator.share = async (d) => {
    mandados.push(d);
  };
  window.baixados = [];
  HTMLAnchorElement.prototype.click = function () {
    baixados.push(this.download);
  };
});
await toca('#perfil');
await dormir(120);
await toca('#menu-opcoes button:nth-child(2)');
await dormir(500);
conferir('abre no toque', (await tela()) === 'figurinhas', await tela());
conferir(
  'mandar e guardar, sem o pacote',
  await noJogo(
    () =>
      !$('figurinha-mandar').hidden &&
      !$('figurinha-guardar').hidden &&
      $('figurinhas-todas').hidden &&
      $('figurinhas-dica').textContent.startsWith('Guarde a imagem')
  ),
  await noJogo(() => $('figurinhas-dica').textContent)
);
const sobra = () =>
  noJogo(() => {
    const r = [];
    const g = $('figurinhas').getBoundingClientRect();
    const d = $('figurinhas-dica').getBoundingClientRect();
    const b = document.querySelector('.tela--figurinhas .botoes').getBoundingClientRect();
    const q = palco.getBoundingClientRect();
    if (g.bottom > d.top + 1) r.push('dica por cima da grade');
    if (d.bottom > b.top + 1) r.push('botoes por cima da dica');
    if (b.bottom > q.bottom + 1) r.push('botoes fora');
    return JSON.stringify(r);
  });
const dedo = () =>
  noJogo(() =>
    JSON.stringify(
      [...document.querySelectorAll('.tela--figurinhas button')]
        .filter((e) => e.offsetWidth)
        .map((e) => [e.id || e.getAttribute('aria-label'), Math.round(e.offsetWidth), Math.round(e.offsetHeight)])
        .filter((x) => x[1] < 40 || x[2] < 30)
    )
  );
for (const [w, h] of [
  [844, 390],
  [667, 375],
  [740, 360]
]) {
  await tamanho(w, h);
  await dormir(250);
  for (const quem of [0, 2, 9]) {
    await noJogo((quem) => {
      mostrarAlbum(quem);
    }, quem);
    await dormir(200);
    const a = await foraDoPalco('button, h2');
    const b = await sobra();
    const c = await dedo();
    conferir(`${w} ${quem} cabe`, a === '[]' && b === '[]', a + b);
    conferir(`${w} ${quem} dá para o dedo`, c === '[]', c);
    await foto(`tela${w}-${quem}`);
  }
}
await tamanho(844, 390);
await noJogo(() => {
  mostrarAlbum(0);
});
await dormir(150);
await toca('#figurinhas button:nth-child(2)');
await dormir(400);
conferir(
  'tocar marca',
  await noJogo(() => figurinha.nome === 'ze-rosa' && Boolean(figurinha.arquivo)),
  await noJogo(() => figurinha.nome)
);
await toca('#figurinha-mandar');
await esperar(() => mandados.length > 0, 4000);
conferir(
  'mandar manda o arquivo',
  await noJogo(
    () =>
      mandados.length === 1 && mandados[0].files[0].name === 'firma-ze-rosa.webp' && mandados[0].files[0].type === 'image/webp'
  ),
  await noJogo(() => JSON.stringify(mandados.map((m) => m.files[0].name)))
);
await toca('#figurinha-guardar');
await esperar(() => baixados.length > 0, 4000);
conferir(
  'guardar salva em png',
  await noJogo(() => baixados.join() === 'firma-ze-rosa.png'),
  await noJogo(() => baixados.join())
);
await toca('#figurinhas-antes');
await dormir(150);
conferir('antes vai para a turma', await noJogo(() => $('figurinhas-nome').textContent === 'A turma'));
await toca('#figurinhas-depois');
await dormir(150);
conferir('depois volta', await noJogo(() => $('figurinhas-nome').textContent === 'Zé'));
await noJogo(() => {
  navigator.share = async () => {
    throw new DOMException('x', 'AbortError');
  };
});
await toca('#figurinha-mandar');
await dormir(100);
conferir('desistir não vira erro', await noJogo(() => $('figurinha-mandar').textContent === 'Mandar'));
await noJogo(() => {
  navigator.share = async () => {
    throw new Error('x');
  };
});
await toca('#figurinha-mandar');
await dormir(100);
conferir('falha avisa', await noJogo(() => $('figurinha-mandar').textContent === 'Não consegui'));
await noJogo(() => {
  [...document.querySelectorAll('.tela--figurinhas .botoes button')].at(-1).id = 'fig-volta';
});
await toca('#fig-volta');
await dormir(150);
conferir('voltar', (await tela()) === 'menu', await tela());
// de iPhone: "standalone" existe no navigator antes de a página abrir
await cdp('Page.addScriptToEvaluateOnNewDocument', {
  source:
    "Object.defineProperty(Navigator.prototype,'standalone',{value:false,configurable:true});navigator.canShare=()=>true;window.mandados=[];navigator.share=async d=>{mandados.push(d)}"
});
await recarregar();
await toca('#perfil');
await dormir(120);
await toca('#menu-opcoes button:nth-child(2)');
await dormir(700);
conferir(
  'iPhone: só mandar',
  await noJogo(
    () =>
      noIphone &&
      !$('figurinha-mandar').hidden &&
      $('figurinha-guardar').hidden &&
      $('figurinhas-dica').textContent.includes('Salvar Imagem')
  ),
  await noJogo(() => $('figurinhas-dica').textContent)
);
await toca('#figurinha-mandar');
await esperar(() => mandados.length > 0, 4000);
conferir(
  'iPhone: vai em png',
  await noJogo(
    () =>
      mandados[0]?.files[0].name === 'firma-ze-cabecao.png' &&
      mandados[0].files[0].type === 'image/png' &&
      mandados[0].files[0].size > 1000
  ),
  await noJogo(() => mandados[0]?.files[0].name)
);
const z = await sobra();
conferir('iPhone cabe', z === '[]', z);
await foto('giphone');

await fim();
