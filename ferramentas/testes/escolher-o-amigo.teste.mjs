// A tela "Quem vem te ajudar?": aparece em cada modo que tem amigo, e quem foi escolhido é quem vem.
import { abrirJogo, dormir } from './base/jogo.mjs';
import { abrirNoCelular } from './base/celular.mjs';

const { noJogo, testar, conferir, clicarEm, tecla, cabe, foto, fim } = await abrirJogo();
const tela = () => noJogo(() => telaAtual());
await noJogo(() => {
  localStorage.clear();
  ajudantes = { j1: '', j2: '' };
  som.ligado = false;
  window.LUGAR = (pasta) => PERSONAGENS.findIndex((f) => f.pasta === pasta);
  // escolhe os lutadores e para na tela seguinte
  window.escolher = (um, dois) => {
    escolhas.j1.indice = LUGAR(um);
    if (dois) escolhas.j2.indice = LUGAR(dois);
    seguirDaEscolha();
  };
  window.quemVem = (time) => luta.amigos[time]?.ficha.pasta;
  window.pastas = () => [...$('ajudantes').children].map((b) => /** @type {HTMLElement} */ (b).dataset.pasta);
});

// ---- pelo teclado, do começo ao fim, contra o computador
await clicarEm('#um-jogador');
await tecla('Enter');
await dormir(100);
await tecla('Space');
await dormir(100);
await tecla('Space');
await dormir(700);
conferir('depois dos lutadores vem o amigo', (await tela()) === 'amigo', await tela());
await testar('começa na Surpresa', () => document.activeElement === $('ajudantes').children[0]);
await tecla('KeyD');
await tecla('KeyD');
const marcado = await noJogo(() => /** @type {HTMLElement} */ (document.activeElement).dataset.pasta);
conferir('as direções andam pelos rostos', marcado === (await noJogo(() => pastas()[2])), marcado);
await dormir(150);
await foto('contra-o-pc');
await cabe('tudo dentro da tela', 'button, h2, p');
await tecla('Enter');
conferir('Enter escolhe e vai para o lugar', (await tela()) === 'cenario', await tela());
await tecla('Escape');
conferir('voltar do lugar abre o amigo', (await tela()) === 'amigo', await tela());
conferir(
  'com o escolhido marcado',
  (await noJogo(() => /** @type {HTMLElement} */ (document.activeElement).dataset.pasta)) === marcado
);
await tecla('Escape');
conferir('voltar do amigo abre os lutadores', (await tela()) === 'selecao', await tela());

await testar('quem está na luta não aparece', () => {
  entrarNoModo('livre');
  escolher('ze', 'carol');
  return (pastas().length === PERSONAGENS.length - 1 && !pastas().includes('ze') && !pastas().includes('carol')) || pastas();
});
await testar('cada um que aparece vem mesmo, e o do computador é outro', () => {
  const r = [];
  for (const pasta of pastas().slice(1)) {
    entrarNoModo('livre');
    escolher('ze', 'carol');
    escolherAmigo(pasta);
    cenario = CENARIOS[0];
    comecarLuta();
    if (quemVem(1) !== pasta || quemVem(2) === pasta || !quemVem(2)) r.push([pasta, quemVem(1), quemVem(2)]);
  }
  return r.length === 0 || r;
});
await testar('Surpresa varia', () => {
  ajudantes.j1 = '';
  const quem = new Set();
  for (let i = 0; i < 40; i++) {
    comecarLuta();
    quem.add(quemVem(1));
  }
  return quem.size >= 4 || [...quem];
});
await testar('dois jogadores: cada um escolhe o seu', () => {
  entrarNoModo('livre', false);
  escolher('ze', 'carol');
  const titulos = [$('titulo-amigo').textContent];
  escolherAmigo('kevyn');
  titulos.push($('titulo-amigo').textContent);
  voltar();
  titulos.push($('titulo-amigo').textContent);
  escolherAmigo('kevyn');
  escolherAmigo('gabz');
  const depois = telaAtual();
  comecarLuta();
  return (
    (titulos.join('|') === 'J1, quem vem te ajudar?|J2, quem vem te ajudar?|J1, quem vem te ajudar?' &&
      depois === 'cenario' &&
      quemVem(1) === 'kevyn' &&
      quemVem(2) === 'gabz') || [titulos, depois, quemVem(1), quemVem(2)]
  );
});
await testar('escolhido chamado na luta entra e bate', () => {
  acabarConversa();
  luta.fase = 'lutando';
  luta.computadores = [];
  luta.j1.comandos.chamar = 5;
  passo();
  return (luta.todos.length === 3 && luta.todos[2].ficha.pasta === 'kevyn') || luta.todos.length;
});
await testar('arcade: vem em todas as lutas, menos contra ele mesmo', () => {
  subida = null;
  entrarNoModo('arcade');
  escolher('ze');
  const antes = telaAtual();
  escolherAmigo('kevyn');
  ajudantes.j1 = 'gabz'; // outra luta no meio não muda o da subida
  const r = [];
  subida.degraus.forEach(({ indice }, etapa) => {
    subida.etapa = etapa;
    lutarNoArcade();
    const contraEle = PERSONAGENS[indice].pasta === 'kevyn';
    if ((quemVem(1) === 'kevyn') === contraEle || !quemVem(1)) r.push([etapa, quemVem(1)]);
  });
  subida = null;
  return (antes === 'amigo' && r.length === 0) || [antes, r];
});
await testar('sobrevivência e treino livre também perguntam', () => {
  entrarNoModo('sobrevivencia');
  escolher('ze');
  const um = telaAtual();
  escolherAmigo('vitor');
  const dois = luta && (quemVem(1) === 'vitor' || luta.j2.ficha.pasta === 'vitor');
  entrarNoModo('treinolivre');
  escolher('ze', 'carol');
  const tres = telaAtual();
  escolherAmigo('vitor');
  comecarLuta();
  return (um === 'amigo' && dois && tres === 'amigo' && quemVem(1) === 'vitor') || [um, dois, tres, quemVem(1)];
});
await testar('torneio: cada pessoa tem o seu amigo', () => {
  torneio = { quantos: 2, nomes: ['Um', 'Dois'], gente: [], fases: [] };
  abrirInscricao();
  comecarInscricao();
  escolher('ze');
  const titulo = $('titulo-amigo').textContent;
  escolherAmigo('gabz');
  escolher('carol');
  escolherAmigo('ana');
  const amigos = torneio.gente.filter(({ pc }) => !pc).map(({ indice, amigo }) => PERSONAGENS[indice].pasta + '>' + amigo);
  lutarNoTorneio();
  const { ficha } = luta.j1;
  const certo = { ze: 'gabz', carol: 'ana' }[ficha.pasta];
  const veio = quemVem(1) === certo || luta.j2.ficha.pasta === certo;
  return (
    (titulo === 'Um, quem vem te ajudar?' && amigos.sort().join() === 'carol>ana,ze>gabz' && veio) || [titulo, amigos, quemVem(1)]
  );
});
await testar('onde não há amigo, não pergunta', () => {
  const r = [];
  for (const nome of ['dupla', 'chefao', 'missoes', 'tutorial', 'desafio']) {
    if (nome === 'desafio') abrirDesafio();
    else entrarNoModo(nome);
    if (daParaEscolherAmigo()) r.push(nome);
  }
  entrarNoModo('livre');
  regrasLigadas.add('umgolpe');
  if (daParaEscolherAmigo()) r.push('umgolpe');
  regrasLigadas.clear();
  return r.length === 0 || r;
});
await testar('desafio do dia: a minha escolha não muda o amigo', () => {
  const vem = (pasta) => {
    abrirDesafio();
    ajudantes.j1 = pasta;
    lutarNoDesafio();
    return quemVem(1);
  };
  const todos = new Set(PERSONAGENS.map(({ pasta }) => vem(pasta)));
  return todos.size === 1 || [...todos];
});
await testar('fica guardado no navegador', () => {
  irAoInicio();
  entrarNoModo('livre');
  escolher('ze', 'carol');
  escolherAmigo('lucas');
  return lerGuardado('firma-amigos', {}).j1 === 'lucas';
});
await noJogo(() => {
  entrarNoModo('torneio');
  torneio.nomes = ['WWWWWWWWWW'];
  inscritos = [];
  escolher('ze');
});
await dormir(200);
await cabe('cabe com um rosto a mais e nome comprido', 'button, h2, p');
await testar(
  'título em uma linha',
  () => $('titulo-amigo').getBoundingClientRect().height < 1.5 * parseFloat(getComputedStyle($('titulo-amigo')).fontSize)
);
await foto('torneio');
await fim();

// ---- no celular, com o dedo
const c = await abrirNoCelular();
await c.noJogo(() => {
  localStorage.clear();
  ajudantes = { j1: '', j2: '' };
  entrarNoModo('arcade');
  subida = null;
  escolhas.j1.indice = 0;
  seguirDaEscolha();
});
await dormir(200);
await c.cabe('celular: tudo dentro da tela', 'button, h2, p');
await c.foto('celular');
await c.clicarEm('#ajudantes button:nth-child(4)');
await c.testar(
  'celular: um toque escolhe',
  () => (telaAtual() === 'arcade' && subida.amigo === PERSONAGENS[3].pasta) || [telaAtual(), subida?.amigo]
);
await c.fim();
