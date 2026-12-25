// As figurinhas: tamanho, contorno, guardar, baixar e o jogo aberto da pasta.
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { RAIZ, abrirJogo, dormir } from './base/jogo.mjs';

const { noJogo, testar, conferir, cabe, tela, tecla, foto, fim } = await abrirJogo({ site: true });

const PASTA = join(RAIZ, 'img/figurinhas');
const arquivos = readdirSync(PASTA)
  .filter((a) => a.endsWith('.webp'))
  .map((a) => a.slice(0, -5))
  .sort();
await noJogo(() => {
  localStorage.clear();
  som.ligado = false;
});
conferir(
  'a lista bate com a pasta',
  JSON.stringify(
    await noJogo(() =>
      Object.entries(ALBUM)
        .flatMap(([q, l]) => l.map(([n]) => q + '-' + n))
        .sort()
    )
  ) === JSON.stringify(arquivos)
);
conferir(
  'todas até 100 KB',
  arquivos.every((a) => statSync(join(PASTA, `${a}.webp`)).size <= 102400)
);
conferir('zip com todas', statSync(join(PASTA, 'figurinhas-da-firma.zip')).size > arquivos.length * 1000);
await testar(
  'todo larper tem álbum, e a turma também',
  () =>
    (DONOS_DO_ALBUM.length === PERSONAGENS.length + 1 &&
      DONOS_DO_ALBUM.every((d) => ALBUM[d.pasta]?.length >= 6 && ALBUM[d.pasta].length <= 10)) ||
    DONOS_DO_ALBUM.map((d) => [d.pasta, ALBUM[d.pasta]?.length])
);
await testar('512 x 512, com fundo transparente e contorno branco nas bordas', async () => {
  const r = [];
  for (const [q, l] of Object.entries(ALBUM))
    for (const [nome] of l) {
      const im = await carregarImagem(caminhoDaFigurinha(q + '-' + nome));
      const c = document.createElement('canvas');
      c.width = c.height = 512;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, 512, 512).data;
      if (im.width !== 512 || im.height !== 512) {
        r.push([q, nome, 'tamanho']);
        continue;
      }
      let vazia = true;
      for (let i = 0; i < 512; i++)
        for (const [a, b] of [
          [i, 0],
          [i, 511],
          [0, i],
          [511, i],
          [i, 8],
          [i, 503],
          [8, i],
          [503, i]
        ])
          if (d[(b * 512 + a) * 4 + 3]) vazia = false;
      if (!vazia) r.push([q, nome, 'encosta na borda']);
      let ruim = 0;
      for (let y = 1; y < 511; y++)
        for (let z = 1; z < 511; z++) {
          const k = (y * 512 + z) * 4;
          if (
            d[k + 3] &&
            (!d[k - 1] || !d[k + 7] || !d[k - 2045] || !d[k + 2051]) &&
            !(d[k] > 250 && d[k + 1] > 250 && d[k + 2] > 250)
          )
            ruim++;
        }
      if (ruim) r.push([q, nome, 'contorno', ruim]);
    }
  return r.length === 0 || r.slice(0, 6);
});
// a tela, com o teclado
await noJogo(() => {
  irAoInicio();
  abrirMenu('perfil');
});
await dormir(200);
await foto('perfil');
await testar('opção no perfil, com a conta', () =>
  [...document.querySelectorAll('#menu-opcoes button')].some(
    (b) => b.textContent.includes('Figurinhas') && b.textContent.includes(String(Object.values(ALBUM).flat().length))
  )
);
await noJogo(() => {
  [...document.querySelectorAll('#menu-opcoes button')].find((b) => b.textContent.includes('Figurinhas')).click();
});
await dormir(500);
await testar(
  'abre com o larper escolhido',
  () =>
    telaAtual() === 'figurinhas' &&
    $('figurinhas-nome').textContent === PERSONAGENS[escolhas.j1.indice].nome &&
    $('figurinhas').children.length === ALBUM[PERSONAGENS[escolhas.j1.indice].pasta].length
);
await foto('ze');
await testar(
  'no computador: guardar e baixar todas, sem mandar',
  () => $('figurinha-mandar').hidden && !$('figurinha-guardar').hidden && !$('figurinhas-todas').hidden
);
// nada passa da borda, e a dica e os botões não ficam por cima da grade
const arrumada = () => {
  const [grade, dica, botoes] = ['#figurinhas', '#figurinhas-dica', '.tela--figurinhas .botoes'].map((s) =>
    document.querySelector(s).getBoundingClientRect()
  );
  return grade.bottom <= dica.top + 1 && dica.bottom <= botoes.top + 1;
};
const albuns = await noJogo(() => Object.keys(ALBUM).length);
for (let i = 0; i < albuns; i++) {
  await cabe('cabe ' + i, '*');
  await testar('arrumada ' + i, arrumada);
  await noJogo(() => {
    $('figurinhas-depois').click();
  });
  await dormir(90);
}
await testar('dá a volta', () => figurinha.dono === escolhas.j1.indice);
await noJogo(() => {
  $('figurinhas-antes').click();
});
await dormir(500);
await testar('antes do primeiro vem a turma', () => $('figurinhas-nome').textContent === 'A turma');
await foto('turma');
await noJogo(() => {
  $('figurinhas-depois').click();
  $('figurinhas-depois').focus();
});
await dormir(150);
await tecla('ArrowRight').catch(() => {});
await noJogo(() => {
  $('figurinhas').children[4].focus();
});
await tecla('Enter');
await dormir(250);
await testar(
  'Enter marca a figurinha',
  () =>
    (figurinha.nome === 'ze-chama' &&
      $('figurinhas').children[4].getAttribute('aria-pressed') === 'true' &&
      $('figurinha-grande').alt === 'Zé: Chama de Rosas') || [figurinha.nome, $('figurinha-grande').alt]
);
await foto('chama');
await testar('o arquivo fica pronto', async () => {
  const a = await figurinha.arquivo;
  return a.type === 'image/webp' && a.name === 'firma-ze-chama.webp' && a.size > 1000;
});
await testar('guardar baixa um PNG de 512', async () => {
  window.baixados = [];
  HTMLAnchorElement.prototype.click = function () {
    baixados.push([this.href, this.download]);
  };
  await guardarFigurinha();
  const [[u, n]] = baixados;
  const b = await (await fetch(u)).blob();
  const m = await createImageBitmap(b);
  return (
    (n === 'firma-ze-chama.png' &&
      b.type === 'image/png' &&
      m.width === 512 &&
      m.height === 512 &&
      $('figurinha-guardar').textContent === 'Guardada!') || [n, b.type, m.width]
  );
});
await testar('baixar todas', async () => {
  baixados.length = 0;
  $('figurinhas-todas').click();
  const [[u, n]] = baixados;
  const r = await fetch(u);
  return r.ok && n === 'figurinhas-da-firma.zip';
});
await testar('sem internet, avisa', async () => {
  const antigo = window.fetch;
  window.fetch = () => Promise.reject(Error('x'));
  marcarFigurinha(2);
  window.fetch = antigo;
  await guardarFigurinha();
  return $('figurinha-guardar').textContent === 'Não consegui';
});
await tecla('Escape');
await dormir(150);
await testar('Esc volta para o perfil', () => telaAtual() === 'menu' && menuAberto === 'perfil');
await testar('guardada para abrir sem internet', async () => {
  const l = await (await fetch('arquivos.json')).json();
  const n = Object.keys(l).filter((a) => a.startsWith('img/figurinhas/'));
  return (n.length === Object.values(ALBUM).flat().length && !n.some((a) => a.endsWith('.zip'))) || n.length;
});
await fim();

// no jogo aberto da pasta não dá para baixar pela tela: ela diz onde as imagens estão
const daPasta = await abrirJogo();
await daPasta.noJogo(() => abrirFigurinhas());
await dormir(500);
await daPasta.foto('pasta');
await daPasta.testar(
  'na pasta: só mostra e diz onde estão',
  () =>
    ['figurinha-mandar', 'figurinha-guardar', 'figurinhas-todas'].every((id) => $(id).hidden) &&
    $('figurinhas-dica').textContent.includes('img/figurinhas') &&
    $('figurinha-grande').naturalWidth === 512
);
await daPasta.fim();
