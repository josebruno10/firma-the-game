// O modo Cabeção: o tamanho, onde a cabeça fica em cada quadro e a mira dos golpes.
import { abrirJogo, dormir } from './base/jogo.mjs';

const { noJogo, esperar, conferir, foto, fim } = await abrirJogo({ site: true });

const opcao = (txt) =>
  noJogo((txt) => {
    const b = [...document.querySelectorAll('#vestir-opcoes button,#vestir-abas button')].find((b) => b.title === txt);
    b.click();
    return b.getAttribute('aria-pressed');
  }, txt);
const pronta = () => esperar(() => previa.folha && !previa.ocupada, 2000);
await noJogo(() => {
  localStorage.clear();
  som.ligado = false;
  visuais.ze = { roupa: 'livre', camisa: '#3557a5', calca: '#d8404a', acessorios: ['mochila', 'corrente', 'oculos', 'bone'] };
  atualizarVisual(PERSONAGENS[0]);
  roupas.j1[0] = PERSONAGENS[0].skins.length - 1;
});
// cabeção
await noJogo(() => {
  window.nova = (a, b, c = 0) => {
    entrarNoModo('livre', true);
    regrasLigadas.add('cabecao');
    escolhas.j1.indice = a;
    escolhas.j2.indice = b;
    cenario = CENARIOS[c];
    comecarLuta();
    acabarConversa();
    luta.computadores = [];
    luta.fase = 'lutando';
    luta.passos = 200;
    $('aviso').textContent = '';
  };
});
for (const [i, [a, b, c]] of [
  [0, 6, 0],
  [1, 8, 1],
  [2, 3, 2],
  [5, 4, 3],
  [7, 0, 4]
].entries()) {
  await noJogo(
    (a, b, c) => {
      nova(a, b, c);
    },
    a,
    b,
    c
  );
  await dormir(650);
  await noJogo(() => {
    return luta.j1.atacar?.('soco');
  }).catch(() => {});
  await foto(`cabecao${i}`);
}
conferir(
  'cabeção desenha o quadro maior',
  await noJogo(() => quadroPronto(luta.j1.ficha, 'parado', 0, luta.j1.skin).imagem === quadroCabecudo)
);
conferir('nome da regra', await noJogo(() => nomeDasRegras() === 'Cabeção'), await noJogo(() => nomeDasRegras()));
conferir(
  'todo quadro de todo mundo tem cabeça',
  (await noJogo(() => {
    const ruins = [];
    for (const f of PERSONAGENS)
      for (const g of [f, f.acordado])
        if (g)
          for (const [n, a] of Object.entries(g.acoes))
            for (let q = 0; q < a.quadros; q++)
              if (!encaixe(g, 'cabeca', a.arquivo ?? n, q) && !(g.pasta === 'vitor' && n === 'especial' && q === 10) && !(g.pasta === 'lucas' && n === 'forte' && q === 4))
                ruins.push(g.pasta + '/' + (g.subpasta ?? '') + '/' + n + q);
    return ruins.length ? ruins.join(' ').slice(0, 300) : true;
  })) === true,
  await noJogo(() => {
    const ruins = [];
    for (const f of PERSONAGENS)
      for (const g of [f, f.acordado])
        if (g)
          for (const [n, a] of Object.entries(g.acoes))
            for (let q = 0; q < a.quadros; q++)
              if (!encaixe(g, 'cabeca', a.arquivo ?? n, q) && !(g.pasta === 'vitor' && n === 'especial' && q === 10) && !(g.pasta === 'lucas' && n === 'forte' && q === 4))
                ruins.push(g.pasta + '/' + (g.subpasta ?? '') + '/' + n + q);
    return ruins.join(' ').slice(0, 900);
  })
);

await fim();
