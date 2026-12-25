// Todas as roupas carregam no tamanho certo e todas as vozes tocam.
import { abrirJogo } from './base/jogo.mjs';

const { noJogo, conferir, fim } = await abrirJogo();

conferir(
  'todas as skins carregam no tamanho certo',
  (await noJogo(async () => {
    let ruim = [];
    for (const f of PERSONAGENS)
      for (let s = 0; s < f.skins.length; s++) {
        await carregarSkin(f, s);
        for (const [k, a] of Object.entries(f.acoes)) {
          const i = imagemDa(f, k, s);
          if (i.naturalWidth !== a.quadros * 256) ruim.push(f.pasta + s + k);
          if (f.skins[s].pasta && !f.imagensDaSkin[s][a.arquivo ?? k]) ruim.push('falta ' + f.pasta + s + k);
        }
        const u = 'img/' + f.pasta + '/' + (f.skins[s].pasta ? f.skins[s].pasta + '/' : '') + f.arte;
        await new Promise((r) => {
          const m = new Image();
          m.onload = r;
          m.onerror = () => {
            ruim.push(u);
            r();
          };
          m.src = u;
        });
      }
    return ruim.join() || true;
  })) === true
);
conferir(
  'vozes tocam',
  await noJogo(() =>
    Promise.all(
      Object.entries(VOZES).flatMap(([p, l]) =>
        l.map(
          (v) =>
            new Promise((k) => {
              const a = new Audio('som/voz/' + p + '/' + v + '.mp3');
              a.onloadedmetadata = () => k(a.duration > 0.5);
              a.onerror = () => k(false);
            })
        )
      )
    ).then((l) => l.length > 0 && l.every(Boolean))
  )
);

await fim();
