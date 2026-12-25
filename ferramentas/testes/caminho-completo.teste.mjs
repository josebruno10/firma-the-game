// Da tela inicial até a revanche, com o teclado e os botões, como uma pessoa faria.
import { abrirJogo, dormir } from './base/jogo.mjs';

const { noJogo, esperar, conferir, clicarEm, tecla, fim } = await abrirJogo();

await noJogo(() => {
  som.ligado = true;
});
conferir('começa no início', (await noJogo(() => telaAtual())) === 'inicio');
await clicarEm('#um-jogador');
await noJogo(() => {
  $('niveis').children[1].click();
});
conferir('seleção', (await noJogo(() => telaAtual())) === 'selecao');
conferir(
  'cartas',
  await noJogo(() => [...$('cartas').querySelectorAll('.carta')].map((c) => c.textContent).join('|')).then(
    (x) => x.includes('O Baiano') && x.includes('Glissando')
  )
);
conferir(
  'nome completo na carta',
  await noJogo(() =>
    PERSONAGENS.every((f, i) => $('cartas').querySelectorAll('.carta strong')[i].textContent === (f.nomeCompleto ?? f.nome))
  )
);
await noJogo(() => {
  $('cartas').querySelectorAll('.carta')[2].click();
});
await dormir(150);
await noJogo(() => {
  $('cartas').querySelectorAll('.carta')[3].click();
});
conferir('pergunta quem ajuda', await esperar(() => telaAtual() === 'amigo', 3000));
await tecla('Enter');
conferir('lugares', await esperar(() => telaAtual() === 'cenario', 3000));
await noJogo(() => {
  $('lugares').children[1].click();
});
await dormir(400);
conferir(
  'luta com conversa',
  await noJogo(
    () =>
      telaAtual() === 'luta' && luta.fase === 'conversa' && luta.j1.ficha.pasta === 'carol' && luta.j2.ficha.pasta === 'baiano'
  )
);
await tecla('Space');
conferir('começa a lutar', await esperar(() => luta.fase === 'lutando', 9000));
await noJogo(() => {
  luta.computadores = [];
  luta.j1.x = 400;
  luta.j2.x = 560;
});
await tecla('KeyR');
conferir('R faz o Ricochete', await esperar(() => luta.j1.acertos === 2 && luta.j1.x > luta.j2.x, 3000));
await esperar(() => luta.j1.livre && luta.j1.descanso === 0 && luta.j2.livre && luta.j2.protecao === 0, 3000);
await noJogo(() => {
  luta.j1.x = 400;
  luta.j2.x = 560;
});
await tecla('KeyH');
conferir(
  'H faz o Staccato',
  await esperar(() => luta.j1.acertos === 5, 3000),
  await noJogo(() => JSON.stringify([luta.j1.acao, luta.j1.acertos, luta.j1.x, luta.j2.x, luta.j2.acao]))
);
await tecla('Escape');
conferir('pausa', (await noJogo(() => telaAtual())) === 'pausa');
await clicarEm('#continuar');
conferir('continua', (await noJogo(() => telaAtual())) === 'luta');
await esperar(() => luta.j1.livre && luta.j1.descanso === 0 && luta.j2.livre && luta.j2.protecao === 0, 3000);
await noJogo(() => {
  luta.computadores = [];
  luta.j2.vida = 1;
  luta.j1.x = 400;
  luta.j2.x = 520;
});
await tecla('KeyG');
conferir('fim', await esperar(() => telaAtual() === 'fim', 14000));
await clicarEm('#revanche');
await dormir(150);
conferir('revanche', await noJogo(() => telaAtual() === 'luta' && luta.j2.vida === luta.j2.vidaCheia));
await noJogo(() => {
  luta.fase = 'lutando';
  luta.tempo = 2;
  luta.j1.vida = (50 * luta.j1.vidaCheia) / luta.j2.vidaCheia;
  luta.j2.vida = 50;
  luta.computadores = [];
});
conferir(
  'empate',
  await esperar(() => telaAtual() === 'fim' && $('resultado').textContent === 'Empate', 6000),
  await noJogo(() => $('resultado').textContent)
);
await clicarEm('#menu');
await clicarEm('#dois-jogadores');
conferir('2 jogadores', await noJogo(() => telaAtual() === 'selecao' && !contraComputador));
await tecla('Escape');
await noJogo(() => {
  irAoInicio();
});

await fim();
