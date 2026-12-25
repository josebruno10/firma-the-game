// Celular: Modos.
import { abrirNoCelular } from './base/celular.mjs';
import { dormir } from './base/jogo.mjs';

const { noJogo, esperar, conferir, cabe, tela, foto, meio, toca, fim } = await abrirNoCelular();

const olhar = async (nome, arq) => {
  await dormir(180);
  await foto(arq);
  await cabe('cabe ' + nome, 'button, h2');
};
const bot = async (txt) => {
  await esperar(
    (txt) =>
      [...document.querySelectorAll('.tela--' + telaAtual() + ' button')].some(
        (b) => b.offsetWidth && b.textContent.includes(txt)
      ),
    2500,
    txt
  );
  const s = await noJogo((txt) => {
    const b = [...document.querySelectorAll('.tela--' + telaAtual() + ' button')].find(
      (b) => b.offsetWidth && b.textContent.includes(txt)
    );
    if (!b) return '';
    document.querySelectorAll('[data-alvo]').forEach((x) => delete x.dataset.alvo);
    b.dataset.alvo = '1';
    return '[data-alvo]';
  }, txt);
  if (!s) return conferir('botão ' + txt, false, await tela());
  await toca(s);
};
await toca('#modos');
await olhar('modos', 'modos');
await bot('Modos malucos');
await bot('Gravidade');
await olhar('malucos', 'malucos');
conferir('ligou no toque', await noJogo(() => regrasLigadas.has('lua')));
conferir(
  'sem 2 jogadores nos malucos',
  !(await noJogo(() => [...document.querySelectorAll('#menu-rodape button')].some((b) => b.textContent === '2 jogadores')))
);
await bot('Voltar');
await bot('Desafio');
await olhar('desafio', 'desafio');
await toca('#desafio-lutar');
await dormir(200);
conferir('luta do desafio', (await tela()) === 'luta');
await noJogo(() => {
  luta.fase = 'lutando';
  luta.passos = 200;
  luta.computadores = [];
  luta.j2.vida = 0;
});
await esperar(() => telaAtual() === 'fim', 6000);
await olhar('fim do desafio', 'fim');
await toca('#menu');
conferir('início', (await tela()) === 'inicio');
await toca('#modos');
await bot('Torneio');
await olhar('inscrição', 'inscricao');
conferir(
  'só uma pessoa',
  await noJogo(() => torneio.quantos === 1 && !$('quantos').offsetWidth && $('nomes').children.length === 1)
);
await bot('Escolher');
conferir('seleção', (await tela()) === 'selecao');
await toca('.carta:nth-child(3)');
await dormir(60);
if (!(await noJogo(() => escolhas.j1.pronto))) await toca('.carta:nth-child(3)');
conferir('pergunta quem ajuda', await esperar(() => telaAtual() === 'amigo', 3000));
await toca('#ajudantes button:nth-child(3)');
conferir('chave', await esperar(() => telaAtual() === 'chave', 3000), await tela());
await dormir(300);
await olhar('chave', 'chave');
conferir(
  'só a primeira luta falta',
  await noJogo(() => torneio.fases[0].length === 4 && torneio.gente.filter((g) => !g.pc).length === 1)
);
await toca('#chave-lutar');
await dormir(200);
conferir('luta', (await tela()) === 'luta');
await noJogo(() => {
  acabarConversa();
  luta.fase = 'lutando';
  luta.passos = 200;
  luta.computadores = [];
  luta.j1.vida = 0;
});
await esperar(() => telaAtual() === 'fim', 6000);
await dormir(700);
await toca('#revanche');
await dormir(300);
conferir(
  'perdeu: o computador termina o torneio sozinho',
  await noJogo(() => telaAtual() === 'chave' && $('chave-titulo').textContent === 'Deu computador!'),
  await tela()
);
await olhar('chave cheia', 'deu');
await bot('Voltar');
await bot('Sobreviv');
await toca('.carta:nth-child(1)');
await dormir(60);
if (!(await noJogo(() => escolhas.j1.pronto))) await toca('.carta:nth-child(1)');
conferir('pergunta quem ajuda', await esperar(() => telaAtual() === 'amigo', 3000));
await toca('#ajudantes button:nth-child(3)');
conferir('fila começa', await esperar(() => telaAtual() === 'luta', 3000));
await noJogo(() => {
  luta.fase = 'lutando';
  luta.passos = 200;
  luta.computadores = [];
  luta.j2.vida = 0;
});
await esperar(() => fila.derrubados === 1, 6000);
await dormir(300);
await noJogo(() => {
  luta.fase = 'lutando';
  luta.passos = 200;
  luta.computadores = [];
  $('aviso').textContent = '';
});
await dormir(250);
await olhar('fila', 'fila');
const a = await meio('#pausar i');
const b = await meio('#contagem');
conferir('pausar não cobre a contagem', a[1] - a[3] / 2 >= b[1] + b[3] / 2 - 1, JSON.stringify([a, b]));
await noJogo(() => {
  window.pads = [
    {
      index: 0,
      connected: true,
      id: 'Xbox 360',
      mapping: 'standard',
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, (_, k) => ({ pressed: k === 13, value: k === 13 ? 1 : 0 }))
    }
  ];
  irAoInicio();
  abrirInscricao();
});
await dormir(200);
conferir(
  'com controle, até 8',
  await noJogo(() => $('quantos').children.length === 8),
  await noJogo(() => $('quantos').children.length)
);
await noJogo(() => {
  torneio.quantos = 8;
  mostrarInscricao();
});
await olhar('inscrição de 8', 'inscricao8');

await fim();
