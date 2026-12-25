// Celular: Os menus.
import { abrirNoCelular } from './base/celular.mjs';
import { dormir } from './base/jogo.mjs';

const { noJogo, esperar, conferir, cabe, tela, foraDoPalco, foto, tamanho, toca, fim } = await abrirNoCelular();

conferir('classe toque', await noJogo(() => noToque()));
conferir('sem 2 jogadores', !(await noJogo(() => $('dois-jogadores').offsetWidth)));
await foto('inicio');
await cabe('cabe início', 'button, h2');
await toca('#opcoes');
conferir('opções', await noJogo(() => menuAberto === 'opcoes'));
await foto('opcoes');
await cabe('cabe opções', 'button, h2');
conferir('sem trocar teclas no celular', !(await noJogo(() => $('menu-opcoes').textContent.includes('Trocar as teclas'))));
await toca('#menu-opcoes button:nth-child(1)');
conferir('ajuda', (await tela()) === 'ajuda');
await foto('ajuda');
await cabe('cabe ajuda', 'button, h2');
await toca('#fechar-ajuda');
conferir('volta para opções', (await tela()) === 'menu');
await toca('#menu-rodape button:last-child');
conferir('volta', (await tela()) === 'inicio');
for (const [id, arq] of [
  ['treino', 'treino'],
  ['perfil', 'perfil']
]) {
  await toca('#' + id);
  await dormir(120);
  await foto(arq);
  conferir('cabe ' + id, (await foraDoPalco('button, h2')) === '[]', await foraDoPalco('button, h2'));
  await toca('#menu-rodape button:last-child');
}
await noJogo(() => {
  abrirTitulos();
});
await dormir(200);
await foto('titulos');
await cabe('cabe títulos', 'button, h2');
await noJogo(() => {
  abrirNumeros();
});
await dormir(200);
await foto('numeros');
await cabe('cabe números', 'button, h2');
await noJogo(() => {
  irAoInicio();
});
await dormir(120);
await toca('#um-jogador');
conferir('dificuldade', (await tela()) === 'dificuldade');
await foto('dif');
await cabe('cabe a dificuldade', 'button, h2');
await toca('.tela--dificuldade .voltar');
conferir('volta da dificuldade', (await tela()) === 'inicio');
await toca('#um-jogador');
await toca('#niveis button:nth-child(2)');
conferir('seleção', (await tela()) === 'selecao');
await dormir(200);
await foto('sel');
await cabe('cabe a seleção', 'button, h2');
await toca('.carta:nth-child(3)');
conferir(
  'o primeiro toque só marca',
  await noJogo(() => escolhas.j1.indice === 2 && !escolhas.j1.pronto),
  await noJogo(() => JSON.stringify(escolhas))
);
const r0 = await noJogo(() => roupas.j1[2]);
await toca('#trocar-skin');
conferir('skin', (await noJogo(() => roupas.j1[2])) === r0 + 1);
await toca('.carta:nth-child(3)');
conferir('o segundo toque escolhe', await noJogo(() => escolhas.j1.pronto));
await toca('.carta:nth-child(2)');
const i2 = await noJogo(() => escolhas.j2.pronto);
if (!i2) await toca('#escolher');
conferir(
  'adversário',
  await noJogo(() => escolhas.j2.pronto && escolhas.j2.indice === 1),
  await noJogo(() => JSON.stringify(escolhas))
);
conferir('pergunta quem ajuda', await esperar(() => telaAtual() === 'amigo', 3000));
await toca('#ajudantes button:nth-child(3)');
conferir('cenário', await esperar(() => telaAtual() === 'cenario', 3000));
await foto('cen');
await cabe('cabe o cenário', 'button, h2');
await toca('.lugar:nth-child(1)');
conferir('luta', (await tela()) === 'luta');
conferir('conversa', await noJogo(() => luta.fase === 'conversa'));
conferir('botões escondidos na conversa', await noJogo(() => getComputedStyle($('acoes').children[0]).visibility === 'hidden'));
await dormir(350);
await foto('conversa');
for (let i = 0; i < 8 && (await noJogo(() => luta.fase === 'conversa')); i++) {
  await toca([420, 150]);
  await dormir(300);
}
conferir('toque pula conversa', await noJogo(() => luta.fase !== 'conversa'));
conferir('botões na luta', await noJogo(() => $('toque').offsetWidth > 0));
conferir('lutando', await esperar(() => luta.fase === 'lutando', 6000));
await toca('#pausar');
conferir('pausa', (await tela()) === 'pausa');
await foto('pausa');
await cabe('cabe pausa', 'button, h2');
await toca('#continuar');
conferir('continua', (await tela()) === 'luta');
await tamanho(390, 844);
await dormir(300);
conferir('em pé pausa', (await tela()) === 'pausa');
conferir('aviso deitar', await noJogo(() => document.querySelector('.deitar').offsetWidth > 0));
await foto('pe');
await tamanho(844, 390);
await dormir(200);
conferir('some', !(await noJogo(() => document.querySelector('.deitar').offsetWidth)));
await toca('#continuar');
await noJogo(() => {
  luta.j2.vida = 0.0001;
  luta.j2.sofrer({ tipo: 'soco', golpe: luta.j1.ficha.golpes.soco, ultimo: true }, 1);
});
conferir('a luta acaba', await esperar(() => telaAtual() === 'fim', 14000), await noJogo(() => luta.fase + luta.j2.vida));
await dormir(700);
await foto('fim');
await cabe('cabe fim', 'button, h2');
await toca('#menu');
conferir('início', (await tela()) === 'inicio');

await fim();
