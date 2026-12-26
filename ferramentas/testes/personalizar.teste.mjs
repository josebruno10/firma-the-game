// A tela Personalizar: teclado, o que fica guardado e o torneio.
import { abrirJogo, dormir } from './base/jogo.mjs';

const { noJogo, esperar, conferir, clicarEm, tecla, foto, recarregar, fim } = await abrirJogo({ site: true });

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
});
await noJogo(() => {
  abrirMenu('perfil');
});
await dormir(100);
conferir('primeiro no perfil', await noJogo(() => $('menu-opcoes').firstElementChild.textContent.includes('Personalizar')));
await clicarEm('#menu-opcoes button');
await dormir(500);
conferir('abre', await noJogo(() => telaAtual() === 'vestir'));
conferir('prévia pintou', await pronta());
await foto('roupa');
conferir('abas', await noJogo(() => $('vestir-abas').children.length === 4));
conferir('limpar desligado', await noJogo(() => $('vestir-limpar').disabled));
conferir(
  'padrão marcado',
  await noJogo(
    () =>
      document.querySelector('#vestir-opcoes [aria-pressed=true]').title === PERSONAGENS[0].skins[skinPadrao(PERSONAGENS[0])].nome
  )
);
await opcao('Camisa');
await opcao('Azul');
await opcao('Calça');
await opcao('Vermelho');
await dormir(300);
await foto('calca');
conferir(
  'guardou',
  await noJogo(() => JSON.stringify(visuais.ze) === '{"roupa":"livre","camisa":"#3557a5","calca":"#d8404a","acessorios":[]}'),
  await noJogo(() => JSON.stringify(visuais))
);
conferir(
  'vira a skin Sua e já fica escolhida',
  await noJogo(
    () =>
      PERSONAGENS[0].skins.at(-1).nome === 'Sua' &&
      roupas.j1[0] === PERSONAGENS[0].skins.length - 1 &&
      roupas.j2[0] === roupas.j1[0]
  )
);
await opcao('Acessórios');
for (const a of ['Mochila', 'Corrente', 'Óculos escuros', 'Boné']) await opcao(a);
await dormir(300);
await foto('acessorios');
conferir(
  'quatro acessórios',
  await noJogo(
    () => visuais.ze.acessorios.length === 4 && document.querySelectorAll('#vestir-opcoes [aria-pressed=true]').length === 4
  )
);
conferir(
  'ganhou o título',
  await noJogo(() => 'estilo' in lerPerfil().ganhas || Object.keys(lerPerfil().ganhas).includes('estilo')),
  await noJogo(() => JSON.stringify(lerPerfil().ganhas))
);
for (let i = 0; i < 5; i++) {
  await clicarEm('#vestir-pose');
  await dormir(160);
}
conferir('volta para a primeira pose', await noJogo(() => previa.pose === 0));
await noJogo(() => {
  previa.pose = 4;
  pintarPrevia();
});
await dormir(300);
await foto('outromodo');
// a cor escolhida no seletor do navegador
await opcao('Camisa');
await noJogo(() => {
  const i = document.querySelector('#vestir-opcoes input');
  i.value = '#12ab34';
  i.dispatchEvent(new Event('input', { bubbles: true }));
});
await dormir(200);
conferir(
  'outra cor',
  await noJogo(
    () => visuais.ze.camisa === '#12ab34' && document.querySelector('.amostra--outra').classList.contains('amostra--usada')
  )
);
await opcao('Azul');
await noJogo(() => {
  window.nova = (a, b, c = 0) => {
    entrarNoModo('livre', true);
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
  visuais.gabz = { roupa: 'Vinho', camisa: '#ffffff', calca: '#000000', acessorios: ['bone', 'corrente'] };
  atualizarVisual(PERSONAGENS[6]);
  roupas.j2[6] = PERSONAGENS[6].skins.length - 1;
  nova(0, 6);
});
await dormir(900);
await foto('luta');
// a arte do especial de verdade, com a roupa nova
await noJogo(() => {
  luta.congelar = 0;
  luta.j1.x = 420;
  luta.j2.x = 600;
  luta.j1.energia = 100;
  luta.j1.comandos.especial = 8;
});
conferir('a arte apareceu', await esperar(() => [1, 2, 3].some((k) => $('corte' + k).classList.contains('ativo')), 10000));
conferir(
  'arte com a cor nova',
  await esperar(
    () => [...document.querySelectorAll('.corte.ativo img')].every((i) => i.src.startsWith('blob:') && i.naturalWidth > 0),
    1500
  ),
  await noJogo(() =>
    [...document.querySelectorAll('.corte.ativo img')].map((i) => i.src.slice(0, 60) + ' ' + i.naturalWidth).join('|')
  )
);
await dormir(250);
await foto('arte');
// seleção: a carta mostra o visual sem precisar marcar
await noJogo(() => {
  entrarNoModo('livre', true);
  abrirSelecao();
});
await dormir(700);
await foto('selecao');
conferir('nome da skin na carta', await noJogo(() => document.querySelector('.carta .carta__skin b').textContent === 'Sua'));
// guarda e volta
await recarregar();
await noJogo(() => {
  som.ligado = false;
});
conferir(
  'continua depois de recarregar',
  await noJogo(
    () =>
      PERSONAGENS[0].skins.at(-1).nome === 'Sua' &&
      roupas.j1[0] === PERSONAGENS[0].skins.length - 1 &&
      visuais.ze.acessorios.length === 4
  )
);
conferir(
  'o computador não pega a Sua',
  await noJogo(() => {
    for (let i = 0; i < 400; i++) if (PERSONAGENS[0].skins[sortearRoupa(PERSONAGENS[0])].visual) return false;
    return true;
  })
);
conferir(
  'dourada entra antes da Sua',
  await noJogo(() => {
    liberarOuro();
    return (
      PERSONAGENS[0].skins.at(-2).nome === 'Dourada' &&
      PERSONAGENS[0].skins.at(-1).nome === 'Sua' &&
      PERSONAGENS[1].skins.at(-1).nome === 'Dourada'
    );
  })
);
// torneio com o visual que some
await noJogo(() => {
  torneio.gente = [
    { nome: 'A', indice: 0, skin: PERSONAGENS[0].skins.length - 1, pc: false },
    { nome: 'B', indice: 2, skin: 0, pc: false }
  ];
  abrirPersonalizar();
  mostrarVisual(0);
});
await dormir(200);
await clicarEm('#vestir-limpar');
await dormir(150);
conferir(
  'tirar tudo',
  await noJogo(
    () =>
      !visuais.ze &&
      !PERSONAGENS[0].skins.some((s) => s.visual) &&
      roupas.j1[0] === skinPadrao(PERSONAGENS[0]) &&
      $('vestir-limpar').disabled
  )
);
conferir('torneio continua certo', await noJogo(() => torneio.gente[0].skin === skinPadrao(PERSONAGENS[0])));
await noJogo(() => {
  mudarVisual({ roupa: 'Dourada', acessorios: ['oculos'] });
});
await dormir(300);
await foto('dourada');
// teclado
await noJogo(() => {
  document.querySelector('#vestir-abas button').focus();
});
await tecla('ArrowRight');
conferir('seta anda nas abas', await noJogo(() => document.activeElement.title === 'Camisa'));
await tecla('Enter');
conferir('enter abre a aba', await noJogo(() => previa.aba === 'camisa'));
await tecla('ArrowDown');
conferir('seta desce para as cores', await noJogo(() => document.activeElement.closest('#vestir-opcoes') !== null));
for (let i = 0; i < 6; i++) await tecla('ArrowDown');
await noJogo(() => {
  document.querySelector('#vestir-opcoes input').focus();
});
await tecla('ArrowLeft');
conferir(
  'sai do seletor com a seta',
  await noJogo(() => document.activeElement.tagName === 'BUTTON'),
  await noJogo(() => document.activeElement.outerHTML.slice(0, 80))
);
await tecla('Escape');
conferir('esc volta ao perfil', await noJogo(() => telaAtual() === 'menu' && menuAberto === 'perfil'));
conferir(
  'menu diz quantos',
  await noJogo(() => $('menu-opcoes').firstElementChild.querySelector('b').textContent === '1 pronto'),
  await noJogo(() => $('menu-opcoes').firstElementChild.textContent)
);

await fim();
