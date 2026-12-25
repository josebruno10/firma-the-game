// O botão Início no canto dos menus, no computador e no celular: aparece em cada tela, não cobre nada e leva direto para lá.
import { abrirJogo, dormir } from './base/jogo.mjs';
import { abrirNoCelular } from './base/celular.mjs';

const prepara = () => {
  window.TELAS = {
    dificuldade: () => abrirDificuldade(),
    selecao: () => abrirSelecao(),
    amigo: () => {
      entrarNoModo('livre');
      abrirAmigos();
    },
    cenario: () => abrirCenarios(),
    modos: () => abrirMenu('modos'),
    malucos: () => abrirMenu('malucos'),
    dupla: () => abrirMenu('dupla'),
    treino: () => abrirMenu('treino'),
    perfil: () => abrirMenu('perfil'),
    opcoes: () => abrirMenu('opcoes'),
    titulos: () => abrirTitulos(),
    vestir: () => abrirPersonalizar(),
    figurinhas: () => abrirFigurinhas(),
    numeros: () => abrirNumeros(),
    desafio: () => abrirDesafio(),
    inscricao: () => abrirInscricao(),
    chave: () => {
      abrirInscricao();
      comecarInscricao();
      for (let i = 0; i < torneio.quantos; i++) inscrever();
    },
    comandos: () => {
      abrirMenu('opcoes');
      abrirAjuda();
    },
    teclas: () => abrirTrocaDeTeclas()
  };
};
/** O que o botão cobre na tela de agora. */
const coberto = () => {
  const botao = $('ir-ao-inicio').getBoundingClientRect();
  const palco = document.getElementById('palco').getBoundingClientRect();
  if (!botao.width || botao.left < palco.left || botao.top < palco.top) return ['não aparece'];
  const folhas = [
    ...document.querySelectorAll(`.tela--${telaAtual()} :is(button, canvas, input, kbd, h2, p, td, th, .etiqueta)`)
  ];
  return folhas
    .filter((um) => /** @type {HTMLElement} */ (um).offsetWidth)
    .filter((um) => {
      let r = um.getBoundingClientRect();
      if (um.matches('h2, p')) {
        const texto = document.createRange(); // a caixa do título vai de ponta a ponta: vale só onde há letras
        texto.selectNodeContents(um);
        r = texto.getBoundingClientRect();
      }
      return r.left < botao.right && r.right > botao.left && r.top < botao.bottom && r.bottom > botao.top;
    })
    .map((um) => `${um.tagName} ${um.textContent.trim().slice(0, 14)}`);
};

for (const [onde, abrir] of [
  ['computador', abrirJogo],
  ['celular', abrirNoCelular]
]) {
  const { noJogo, conferir, testar, clicarEm, tecla, foto, fim } = await abrir();
  await noJogo(prepara);
  for (const nome of await noJogo(() => Object.keys(TELAS))) {
    await noJogo((qual) => TELAS[qual](), nome);
    await dormir(120);
    const cobre = await noJogo(coberto);
    conferir(`${onde}, ${nome}: aparece e não cobre nada`, cobre.length === 0, cobre);
    await foto(`${onde}-${nome}`);
    await clicarEm('#ir-ao-inicio');
    conferir(`${onde}, ${nome}: leva ao início`, (await noJogo(() => telaAtual())) === 'inicio');
  }
  await testar(`${onde}: some no início e na luta`, () => {
    const noInicio = $('ir-ao-inicio').hidden;
    entrarNoModo('livre', true);
    cenario = CENARIOS[0];
    comecarLuta();
    acabarConversa();
    return noInicio && $('ir-ao-inicio').hidden;
  });
  await noJogo(() => pausar());
  await dormir(120);
  await foto(`${onde}-pausa`);
  await clicarEm('#pausa-inicio');
  await testar(`${onde}: na pausa também tem`, () => telaAtual() === 'inicio' && luta === null);
  if (onde === 'computador') {
    await noJogo(() => abrirTitulos());
    await tecla('Home');
    conferir('tecla Home', (await noJogo(() => telaAtual())) === 'inicio');
    await testar('Back no controle', () => {
      abrirSelecao();
      telaDesde = 0;
      apertouNoControle('j1', 'provocar');
      return telaAtual() === 'inicio';
    });
    await testar('sai no meio da troca de teclas sem deixar nada esperando', () => {
      abrirTrocaDeTeclas();
      esperando = { onde: 'j1', comando: 'soco' };
      $('ir-ao-inicio').click();
      return telaAtual() === 'inicio' && esperando === null;
    });
    await testar('torneio guardado com um lugar que saiu do jogo', () => lugarDaLuta({ lugar: 99 }) === CENARIOS[0]);
  }
  await fim();
}
