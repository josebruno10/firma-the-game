// Celular: Personalizar.
import { abrirNoCelular } from './base/celular.mjs';
import { dormir } from './base/jogo.mjs';

const { noJogo, conferir, cabe, tela, foraDoPalco, foto, tamanho, toca, fim } = await abrirNoCelular({ site: true });

const pequenos = () =>
  noJogo(() =>
    JSON.stringify(
      [...document.querySelectorAll('.tela--vestir button')]
        .filter((e) => e.offsetWidth)
        .map((e) => [e.title || e.textContent.trim(), Math.round(e.offsetWidth), Math.round(e.offsetHeight)])
        .filter((x) => x[1] < 40 || x[2] < 30)
    )
  );
const aba = async (nome) => {
  const tem = await noJogo((nome) => {
    let achou = '';
    for (const b of document.querySelectorAll('#vestir-abas button')) {
      b.id = '';
      if (b.title === nome) {
        b.id = 'aba-certa';
        achou = b.title;
      }
    }
    return (
      achou ||
      [...document.querySelectorAll('#vestir-abas button')].map((b) => b.title + '/' + b.textContent).join('|') +
        ' ' +
        telaAtual() +
        ' ' +
        location.protocol
    );
  }, nome);
  if (tem !== nome) {
    conferir('aba ' + nome, false, tem);
    return;
  }
  await toca('#aba-certa');
  await dormir(150);
};
await noJogo(() => {
  localStorage.clear();
  som.ligado = false;
});
await toca('#perfil');
await dormir(120);
await toca('#menu-opcoes button:nth-child(1)');
await dormir(500);
conferir('abre no toque', (await tela()) === 'vestir', await tela());
for (const [w, h] of [
  [844, 390],
  [667, 375],
  [740, 360]
]) {
  await tamanho(w, h);
  await dormir(200);
  for (const nome of ['Roupa', 'Camisa', 'Calça', 'Acessórios']) {
    await aba(nome);
    const f1 = await foraDoPalco('button, h2');
    conferir(`${w} ${nome} cabe`, f1 === '[]', f1);
    const p1 = await pequenos();
    conferir(`${w} ${nome} dá para o dedo`, p1 === '[]', p1);
    if (w !== 740) await foto(`tela${w}-${nome}`);
  }
}
await tamanho(844, 390);
await dormir(150);
await aba('Camisa');
await toca('#vestir-opcoes button:nth-child(5)');
conferir('cor no toque', await noJogo(() => visuais.ze.camisa === PALETA[4][1]), await noJogo(() => JSON.stringify(visuais)));
await aba('Acessórios');
await toca('#vestir-opcoes button:nth-child(4)');
conferir('boné no toque', await noJogo(() => visuais.ze.acessorios.join() === 'bone'));
await toca('#vestir-depois');
await dormir(300);
conferir(
  'próximo',
  await noJogo(() => $('vestir-nome').textContent === 'Vitor'),
  await noJogo(() => $('vestir-nome').textContent)
);
await toca('#vestir-antes');
await toca('#vestir-limpar');
conferir('tirar tudo', await noJogo(() => !visuais.ze));
await noJogo(() => {
  mudarVisual({ roupa: 'livre', camisa: '#f07ab0', calca: '#2b2935', acessorios: ['bone', 'oculos'] });
});
await noJogo(() => {
  [...document.querySelectorAll('.tela--vestir .botoes button')].at(-1).id = 'vestir-pronto';
});
await toca('#vestir-pronto');
await dormir(150);
conferir('pronto volta ao perfil', (await tela()) === 'menu', await tela());
await noJogo(() => {
  entrarNoModo('livre', true);
  regrasLigadas.add('cabecao');
  escolhas.j1.indice = 0;
  escolhas.j2.indice = 2;
  cenario = CENARIOS[3];
  comecarLuta();
  acabarConversa();
  luta.computadores = [];
  luta.fase = 'lutando';
  luta.passos = 200;
  $('aviso').textContent = '';
});
await dormir(900);
await foto('vluta');

await fim();
