// O arcade inteiro só com o teclado e depois só com o controle.
import { abrirJogo, dormir } from './base/jogo.mjs';

const { noJogo, esperar, conferir, tela, tecla, foto, fim } = await abrirJogo();

await esperar(() => telaAtual() === 'inicio', 15000);
await dormir(200);
const foco = () => noJogo(() => document.activeElement.id || document.activeElement.className);
// teclado
await tecla('KeyS');
await tecla('KeyS');
await tecla('KeyS');
conferir('S chega em Modos', (await foco()) === 'modos', await foco());
await tecla('Enter');
conferir('Modos abre', (await tela()) === 'menu', await tela());
await tecla('Enter');
conferir('Enter abre', (await tela()) === 'selecao', await tela());
await tecla('KeyD');
const i = await noJogo(() => escolhas.j1.indice);
await tecla('Space');
conferir('escolheu', await noJogo(() => escolhas.j1.pronto));
conferir('não pede adversário', await noJogo(() => $('titulo-selecao').textContent === 'Escolha seu larper'));
conferir('pergunta quem ajuda', await esperar(() => telaAtual() === 'amigo', 3000));
await tecla('Enter');
conferir('escada', await esperar(() => telaAtual() === 'arcade', 3000));
conferir('foco no lutar', (await foco()) === 'arcade-lutar', await foco());
await tecla('Escape');
conferir('esc volta ao início', (await tela()) === 'inicio');
await noJogo(() => {
  $('modos').click();
});
await noJogo(() => {
  document.querySelector('#menu-opcoes button').click();
});
conferir('continua a subida', (await tela()) === 'arcade' && (await noJogo(() => subida.quem)) === i);
await dormir(80);
await tecla('Enter');
await dormir(250);
conferir('luta', (await tela()) === 'luta', await tela());
await esperar(() => luta.fase === 'conversa', 2000);
await dormir(300);
for (let k = 0; k < 4; k++) {
  await tecla('Space');
  await dormir(260);
}
conferir('conversa pulada', await noJogo(() => luta.fase !== 'conversa'), await noJogo(() => luta.fase));
await esperar(() => luta.fase === 'lutando', 4000);
await tecla('Escape');
conferir('pausa', (await tela()) === 'pausa');
await tecla('Escape');
await noJogo(() => {
  luta.j1.vida = 0;
});
conferir('perdeu', await esperar(() => telaAtual() === 'fim', 10000));
conferir('tentar de novo', (await noJogo(() => $('revanche').textContent)) === 'Tentar de novo');
await dormir(100);
await tecla('Enter');
await dormir(200);
conferir('repete', (await tela()) === 'luta' && (await noJogo(() => subida.derrotas === 1 && subida.etapa === 0)));
await noJogo(() => {
  irAoInicio();
  subida = null;
});
await dormir(150);
// controle
const aperta = async (b) => {
  await noJogo((b) => {
    window.pads = [
      {
        index: 0,
        connected: true,
        id: 'Xbox 360',
        mapping: 'standard',
        axes: [0, 0, 0, 0],
        buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: i === b, value: i === b ? 1 : 0 }))
      }
    ];
  }, b);
  await esperar(() => apertados.get(0)?.size > 0, 1500);
  await noJogo(() => {
    pads = [{ ...pads[0], buttons: pads[0].buttons.map(() => ({ pressed: false, value: 0 })) }];
  });
  await esperar(() => !apertados.get(0)?.size, 1500);
  await dormir(150);
};
await aperta(13);
let g = 0;
while ((await foco()) !== 'modos' && g++ < 6) await aperta(13);
conferir('controle chega em Modos', (await foco()) === 'modos', await foco());
await aperta(0);
conferir('A abre os modos', (await tela()) === 'menu', await tela());
await aperta(0);
conferir('A abre', (await tela()) === 'selecao', await tela());
await aperta(15);
await aperta(2);
await aperta(0);
conferir('A escolhe', await noJogo(() => escolhas.j1.pronto));
conferir('pergunta quem ajuda', await esperar(() => telaAtual() === 'amigo', 3000));
await dormir(200);
await aperta(15);
await aperta(0);
conferir('escada no controle', await esperar(() => telaAtual() === 'arcade', 3000));
await dormir(200);
await aperta(0);
conferir('A luta', (await tela()) === 'luta', await tela());
await noJogo(() => {
  acabarConversa();
  luta.fase = 'lutando';
  luta.passos = 200;
  luta.j2.vida = 0;
});
await esperar(() => telaAtual() === 'fim', 10000);
await dormir(700);
await aperta(0);
conferir('A segue', (await tela()) === 'arcade' && (await noJogo(() => subida.etapa === 1)), await tela());
await aperta(1);
conferir('B volta ao início', (await tela()) === 'inicio', await tela());
await noJogo(() => {
  window.pads = [];
});
// Vitor no tutorial
await noJogo(() => {
  escolhas.j1.indice = PERSONAGENS.findIndex((p) => p.pasta === 'vitor');
  entrarNoModo('tutorial');
  comecarTutorial(false);
  irParaPasso(0);
  luta.j1.x = 300;
  luta.j2.x = 560;
});
await dormir(200);
conferir(
  'texto dele no tutorial',
  (await noJogo(() => $('passo-texto').textContent)).includes('o primeiro aperto liga'),
  await noJogo(() => $('passo-texto').textContent)
);
await tecla('KeyH');
conferir('ligou', await esperar(() => luta.j1.flex > 0, 1500));
await dormir(500);
await tecla('KeyH');
await dormir(400);
await foto('tut');
conferir(
  'passo feito',
  await esperar(() => luta.treino.indice === 1, 14000),
  await noJogo(() => JSON.stringify([luta.treino.indice, luta.j1.flex, luta.caixas.length]))
);
await noJogo(() => {
  irParaPasso(luta.treino.passos.length - 1);
});
await dormir(200);
await tecla('KeyH');
conferir('especial do tutorial', await esperar(() => telaAtual() === 'formado', 9000), await tela());

await fim();
