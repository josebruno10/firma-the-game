// Celular: Arcade.
import { abrirNoCelular } from './base/celular.mjs';
import { dormir } from './base/jogo.mjs';

const { noJogo, esperar, conferir, cabe, tela, foto, toca, fim } = await abrirNoCelular();

await cabe('cabe início', 'button, h2');
await foto('inicio');
await toca('#modos');
await dormir(120);
await foto('modos');
await cabe('cabe modos', 'button, h2');
await toca('#menu-opcoes button:nth-child(1)');
conferir('seleção', (await tela()) === 'selecao');
await toca('.carta:nth-child(2)');
await dormir(60);
if (!(await noJogo(() => escolhas.j1.pronto))) await toca('.carta:nth-child(2)');
await dormir(150);
await foto('sel');
conferir('pergunta quem ajuda', await esperar(() => telaAtual() === 'amigo', 3000));
await toca('#ajudantes button:nth-child(3)');
conferir('chega na escada sozinho', await esperar(() => telaAtual() === 'arcade', 3000), await tela());
await dormir(300);
await foto('escada');
await cabe('cabe escada', 'button, h2');
await toca('#arcade-lutar');
await dormir(300);
conferir('luta', (await tela()) === 'luta');
await noJogo(() => {
  acabarConversa();
  luta.computadores = [];
  luta.fase = 'lutando';
  luta.passos = 200;
  $('aviso').textContent = '';
});
await dormir(100);
await toca('#acoes [data-comando=atacar]');
await dormir(500);
conferir('próprio liga o flex', await noJogo(() => luta.j1.flex > 0));
await toca('#acoes [data-comando=atacar]');
await dormir(350);
conferir('e solta o quadrado', await noJogo(() => luta.caixas.length === 1));
await foto('flex');
await toca('#pausar');
conferir('pausa', (await tela()) === 'pausa');
conferir('texto de sair', (await noJogo(() => $('sair').textContent)) === 'Sair da luta');
await toca('#sair');
conferir('sair volta para a escada', (await tela()) === 'arcade');
await toca('#arcade-lutar');
await dormir(200);
await noJogo(() => {
  acabarConversa();
  luta.fase = 'lutando';
  luta.passos = 200;
  luta.j2.vida = 0;
});
conferir('resultado', await esperar(() => telaAtual() === 'fim', 20000));
await dormir(700);
await foto('fim');
await cabe('cabe fim', 'button, h2');
await toca('#revanche');
await dormir(200);
conferir(
  'segue para a luta 2',
  await noJogo(
    () =>
      telaAtual() === 'arcade' && subida.etapa === 1 && $('arcade-titulo').textContent.includes('2 de ' + subida.degraus.length)
  )
);
await noJogo(() => {
  subida.etapa = subida.degraus.length - 1;
  lutarNoArcade();
  acabarConversa();
  luta.fase = 'lutando';
  luta.passos = 200;
  luta.j2.vida = 0;
});
await esperar(() => telaAtual() === 'fim', 12000);
await dormir(500);
await toca('#revanche');
conferir('final', await esperar(() => telaAtual() === 'campeao', 4000), await tela());
await dormir(800);
await foto('final');
await cabe('cabe final', 'button, h2');
await toca('#campeao-inicio');
conferir('início', (await tela()) === 'inicio');

await fim();
