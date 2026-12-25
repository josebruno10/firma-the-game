// As cores livres trocadas em todas as folhas de todos os lutadores.
import { abrirJogo } from './base/jogo.mjs';

const { noJogo, conferir, fim } = await abrirJogo({ site: true });

await noJogo(() => {
  localStorage.clear();
  som.ligado = false;
  visuais.ze = { roupa: 'livre', camisa: '#3557a5', calca: '#d8404a', acessorios: ['mochila', 'corrente', 'oculos', 'bone'] };
  atualizarVisual(PERSONAGENS[0]);
  roupas.j1[0] = PERSONAGENS[0].skins.length - 1;
});
// nenhuma folha fica com a cor de troca, e a cor nova aparece
const cores = await noJogo(async () => {
  const fi = PERSONAGENS[0];
  const i = roupas.j1[0];
  carregarSkin(fi, i);
  while (!fi.imagensDaSkin[i] || !fi.acordado.imagensDaSkin[i]) await new Promise((r) => setTimeout(r, 30));
  const T = Object.values(TONS_LIVRES)
    .flat()
    .map(emNumeros)
    .flatMap((c) => MAIS_ESCUROS.map((k) => c.map((n) => Math.floor(n * k)).join()));
  const novos = [...tonsDaCor('#3557a5'), ...tonsDaCor('#d8404a')].map((c) => c.map(Math.floor).join());
  let velho = 0;
  let novo = 0;
  let folhas = 0;
  let imagens = 0;
  for (const forma of [fi, fi.acordado])
    for (const im of Object.values(forma.imagensDaSkin[i])) {
      folhas++;
      if (im instanceof HTMLImageElement) imagens++;
      const c = document.createElement('canvas');
      c.width = im.width;
      c.height = im.height;
      const x = c.getContext('2d');
      x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height).data;
      for (let k = 0; k < d.length; k += 4)
        if (d[k + 3] === 255) {
          const q = d[k] + ',' + d[k + 1] + ',' + d[k + 2];
          if (T.includes(q)) velho++;
          else if (novos.includes(q)) novo++;
        }
    }
  return { velho, novo, folhas, imagens };
});
for (const quem of [1, 3]) {
  const c = await noJogo(async (quem) => {
    const fi = PERSONAGENS[quem];
    visuais[fi.pasta] = { roupa: 'livre', camisa: '#3557a5', calca: '#d8404a', acessorios: [] };
    const i = atualizarVisual(fi);
    carregarSkin(fi, i);
    for (let t = 0; t < 600 && !(fi.imagensDaSkin[i] && (!fi.acordado || fi.acordado.imagensDaSkin[i])); t++)
      await new Promise((r) => setTimeout(r, 30));
    const T = Object.values(TONS_LIVRES)
      .flat()
      .map(emNumeros)
      .flatMap((c) => MAIS_ESCUROS.map((k) => c.map((n) => Math.floor(n * k)).join()));
    let velho = 0;
    let folhas = 0;
    const onde = {};
    for (const forma of [fi, fi.acordado])
      if (forma)
        for (const [n, im] of Object.entries(forma.imagensDaSkin[i])) {
          folhas++;
          const c = document.createElement('canvas');
          c.width = im.width;
          c.height = im.height;
          const x = c.getContext('2d');
          x.drawImage(im, 0, 0);
          const d = x.getImageData(0, 0, c.width, c.height).data;
          for (let k = 0; k < d.length; k += 4)
            if (d[k + 3] > 200) {
              const p = [d[k], d[k + 1], d[k + 2]];
              if (T.includes(p.join())) {
                velho++;
                onde[n] = (onde[n] ?? 0) + 1;
              }
            }
        }
    delete visuais[fi.pasta];
    atualizarVisual(fi);
    return { quem: fi.pasta, velho, folhas, onde };
  }, quem);
  conferir('cor trocada em ' + c.quem, c.velho === 0 && c.folhas >= 20, JSON.stringify(c));
}
conferir('trocou toda a cor', cores.velho === 0 && cores.novo > 50000, JSON.stringify(cores));
conferir('folhas viram imagens', cores.folhas === cores.imagens, JSON.stringify(cores));

await fim();
