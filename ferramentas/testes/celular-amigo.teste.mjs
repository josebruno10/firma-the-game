// Celular: Chamar um amigo.
import { abrirNoCelular } from './base/celular.mjs';
import { dormir } from './base/jogo.mjs';

const { noJogo, esperar, conferir, cabe, foto, meio, toca, encosta, levanta, lutar, fim } = await abrirNoCelular();

await lutar();
await noJogo(() => {
  luta.amigos[1] = { ficha: PERSONAGENS[6], usado: false };
  mostrarAjudas();
});
await dormir(250);
await foto('rosto');
const r = await meio('#ajuda1');
conferir('rosto grande o bastante para o dedo', r[2] >= 44, JSON.stringify(r));
await toca('#ajuda1');
await dormir(60);
conferir('tocar no rosto chama', await noJogo(() => luta.amigos[1].usado && luta.todos.length === 3));
await dormir(500);
await foto('amigo');
conferir('foi embora', await esperar(() => luta.todos.length === 2, 6000));
await noJogo(() => {
  luta.computadores = [{ lutador: luta.j2, pensar() {} }];
});
await toca('#ajuda2');
await dormir(60);
conferir('o rosto do computador não faz nada', await noJogo(() => luta.amigos[2].usado === false));
// andando com um dedo e chamando com o outro
await lutar();
await encosta(1, '#direcional', 45, 0);
await dormir(80);
await encosta(2, '#ajuda1');
await dormir(50);
await levanta(2);
await dormir(60);
conferir('chama com outro dedo andando', await noJogo(() => luta.amigos[1].usado && luta.j1.comandos.direita));
await levanta(1);
await noJogo(() => {
  irAoInicio();
  abrirMenu('modos');
});
await dormir(250);
await foto('modos');
await cabe('cabe modos', 'button, h2');
await noJogo(() => {
  abrirModoDeDois('dupla');
});
conferir(
  'sem controle vai direto para a escolha',
  await noJogo(() => telaAtual() === 'selecao' && contraComputador && modo === 'dupla')
);
await noJogo(() => {
  for (const i of [0, 2]) {
    escolhas.j1.indice = i;
    escolherDupla();
  }
  cenario = CENARIOS[0];
  comecarLuta();
  acabarConversa();
  luta.computadores = [];
  luta.fase = 'lutando';
  luta.passos = 200;
  $('aviso').textContent = '';
});
await dormir(250);
await toca('#ajuda1');
await dormir(80);
conferir('troca no toque', await noJogo(() => luta.j1.ficha.pasta === 'carol'));
await dormir(700);
await foto('dupla');
await noJogo(() => {
  entrarNoModoDeDois('chefao', true);
  escolhas.j1.indice = 1;
  escolhas.j2.indice = 2;
  MODOS.chefao.escolheu();
  luta.computadores = [];
  luta.fase = 'lutando';
  luta.passos = 200;
  $('aviso').textContent = '';
});
await dormir(400);
await foto('chefao');

await fim();
