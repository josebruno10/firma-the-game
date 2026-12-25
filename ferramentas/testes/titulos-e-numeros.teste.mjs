// Perfil: conquistas, títulos e estatísticas.
import { abrirJogo, dormir } from './base/jogo.mjs';

const { noJogo, testar, esperar, conferir, cabe, tela, clicar, tecla, foto, fim } = await abrirJogo();

await noJogo(() => {
  localStorage.clear();
  som.ligado = false;
  window.nova = (a = 1, b = 2, nivel = 1, modoDaLuta = 'livre') => {
    localStorage.removeItem('firma-perfil');
    medalhas.length = 0;
    return outra(a, b, nivel, modoDaLuta);
  };
  window.outra = (a = 1, b = 2, nivel = 1, modoDaLuta = 'livre') => {
    entrarNoModo(modoDaLuta, true);
    escolhas.j1.indice = a;
    escolhas.j2.indice = b;
    cenario = CENARIOS[0];
    comecarLuta();
    acabarConversa();
    luta.fase = 'lutando';
    luta.passos = 200;
    $('aviso').textContent = '';
    luta.computadores = [Object.assign(new Computador(luta.j2, DIFICULDADES[nivel]), { pensar() {} })];
    return luta;
  };
  window.solta = () => {
    for (
      let i = 0;
      i < 150 &&
      !(
        luta.j1.livre &&
        luta.j1.noChao &&
        luta.j1.descanso === 0 &&
        luta.j2.livre &&
        luta.j2.protecao === 0 &&
        luta.j2.noChao &&
        luta.congelar <= 0
      );
      i++
    )
      passo();
  };
  window.bate = (golpe, ajuda = {}) => {
    solta();
    const { j1, j2 } = luta;
    j1.x = 480;
    j2.x = 480 + (ajuda.d ?? 90);
    j1.lado = 1;
    const antes = j2.vida;
    Object.assign(j1.comandos, ajuda.junto ?? {});
    j1.comandos[golpe] = 3;
    for (let i = 0; i < 90 && j2.vida === antes; i++) passo();
    for (const k in ajuda.junto ?? {}) j1.comandos[k] = false;
    return antes - j2.vida;
  };
  window.acaba = (quem = 1) => {
    for (let i = 0; i < 200 && (luta.congelar > 0 || luta.corte); i++) passo();
    const { j1, j2 } = luta;
    (quem === 1 ? j2 : j1).vida = 0;
    acabarLuta();
  };
  window.tem = (...ids) => {
    const g = Object.keys(lerPerfil().ganhas);
    return ids.every((i) => g.includes(i)) || g;
  };
});
await testar('todas têm título, como e id próprios', () => {
  const ids = CONQUISTAS.map((c) => c.id);
  return (
    (new Set(ids).size === ids.length &&
      CONQUISTAS.every((c) => c.como && (typeof c.titulo === 'string' || c.titulo.length === 2))) ||
    ids.length
  );
});
await testar('sem luta, nada', () => Object.keys(lerPerfil().ganhas).length === 0 && tituloEmUso() === '');
await testar('vencer sem apanhar', () => {
  nova();
  acaba();
  return tem('calouro', 'intocavel');
});
await testar('perder não dá nada', () => {
  nova();
  acaba(2);
  return Object.keys(lerPerfil().ganhas).length === 0 || Object.keys(lerPerfil().ganhas);
});
await testar('apanhou: não é intocável', () => {
  const l = nova();
  l.j2.x = l.j1.x + 90;
  l.j2.comandos.soco = 3;
  for (let i = 0; i < 60; i++) passo();
  const levou = l.conta.levou;
  acaba();
  const g = Object.keys(lerPerfil().ganhas);
  return (levou > 0 && !g.includes('intocavel')) || [levou, g];
});
await testar('só com chutes', () => {
  nova();
  bate('chute');
  bate('chute', { junto: { abaixar: true } });
  acaba();
  return tem('chutes');
});
await testar('um soco no meio estraga', () => {
  nova();
  bate('chute');
  bate('soco');
  acaba();
  return !Object.keys(lerPerfil().ganhas).includes('chutes');
});
await testar('5 rasteiras', () => {
  const l = nova();
  for (let i = 0; i < 5; i++) {
    l.j2.vida = l.j2.vidaCheia;
    bate('chute', { junto: { abaixar: true } });
  }
  const q = l.conta.golpes.rasteira;
  acaba(2);
  return (q === 5 && tem('rasteira') === true) || [q, tem('rasteira')];
});
await testar('3 voadoras', () => {
  const l = nova();
  for (let i = 0; i < 3; i++) {
    solta();
    l.j2.vida = l.j2.vidaCheia;
    l.j1.x = 480;
    l.j2.x = 590;
    l.j1.comandos.pular = 2;
    for (let k = 0; k < 80 && !(l.j1.vy > 0); k++) passo();
    l.j1.comandos.chute = 3;
    for (let k = 0; k < 60; k++) passo();
  }
  const q = l.conta.golpes.voadora;
  acaba(2);
  return (q === 3 && tem('voadora') === true) || [q, tem('voadora')];
});
await testar('termina com agarrão', () => {
  const l = nova();
  l.j2.vida = 2;
  solta();
  l.j1.x = 480;
  l.j2.x = 560;
  l.j1.comandos.agarrar = 3;
  for (let i = 0; i < 400 && l.fase !== 'acabou'; i++) passo();
  return (l.venceu === 1 && tem('agarrao') === true) || [l.venceu, l.conta.ultimo, tem('agarrao')];
});
await testar('combo de 5', () => {
  const l = nova();
  l.j2.vidaCheia = l.j2.vida = 5000;
  l.j1.energia = 100;
  solta();
  l.j1.x = 480;
  l.j2.x = 570;
  const seq = ['soco', 'chute', 'soco', 'forte', 'especial'];
  let k = 0;
  l.j1.comandos[seq[k++]] = 3;
  for (let i = 0; i < 500 && k < 5; i++) {
    if (l.congelar <= 0 && l.j1.podeEmendar) l.j1.comandos[seq[k++]] = 3;
    passo();
  }
  for (let i = 0; i < 120; i++) passo();
  const m = l.conta.maiorCombo;
  acaba(2);
  return (m >= 4 && (m < 5 || tem('combo') === true)) || [m, tem('combo')];
});
await testar('contas do desvio e do counter', () => {
  const l = nova();
  for (let i = 0; i < 5; i++) contarDesvio(l.j1);
  for (let i = 0; i < 3; i++) contarGolpe(l.j1, l.j2, 'soco', 9, false, true);
  const { conta } = l;
  acaba(2);
  return (conta.maisSeguidos === 5 && conta.counters === 3 && tem('desvios', 'counter') === true) || tem('desvios', 'counter');
});
await testar('apanhar zera os desvios seguidos', () => {
  const l = nova();
  for (let i = 0; i < 4; i++) contarDesvio(l.j1);
  contarGolpe(l.j2, l.j1, 'soco', 9, false, false);
  contarDesvio(l.j1);
  acaba(2);
  return !Object.keys(lerPerfil().ganhas).includes('desvios');
});
await testar('desvio de verdade conta', () => {
  const l = nova();
  l.j2.x = l.j1.x + 90;
  l.j2.comandos.forte = 3;
  for (let i = 0; i < 60 && l.conta.desvios === 0; i++) {
    const g = l.j2.golpe;
    if (g && l.j2.quadro === g.quadroAcerto - 1) l.j1.comandos.esquivar = 2;
    passo();
  }
  return l.conta.desvios === 1;
});
await testar('provocar 3 e vencer', () => {
  const l = nova();
  for (let i = 0; i < 3; i++) {
    solta();
    l.j2.x = l.j1.x + 500;
    l.j1.comandos.provocar = 2;
    for (let k = 0; k < 90; k++) passo();
  }
  const p = l.conta.provocou;
  acaba();
  return (p === 3 && tem('provocar') === true) || p;
});
await testar('por um fio, de virada e relâmpago', () => {
  const l = nova();
  l.j1.vida = 10;
  contarGolpe(l.j2, l.j1, 'forte', 30, false, false);
  acaba();
  return tem('porumfio', 'virada', 'relampago');
});
await testar('luta demorada não é relâmpago', () => {
  const l = nova();
  l.tempo -= 26 * 60;
  acaba();
  return !Object.keys(lerPerfil().ganhas).includes('relampago');
});
await testar('amigo termina', () => {
  const l = nova();
  l.amigos[1] = { ficha: PERSONAGENS[4], usado: false };
  l.j2.vida = 3;
  solta();
  l.j1.x = 300;
  l.j2.x = 700;
  l.j1.comandos.chamar = 2;
  for (let i = 0; i < 300 && l.fase !== 'acabou'; i++) passo();
  return (l.venceu === 1 && tem('amigo') === true) || [l.venceu, l.conta.ultimo];
});
await testar('coringa só com todos', () => {
  nova();
  for (let i = 0; i < PERSONAGENS.length; i++) {
    const antes = Object.keys(lerPerfil().ganhas).includes('coringa');
    if (antes) return 'cedo ' + i;
    outra(i, (i + 1) % 9);
    acaba();
  }
  return tem('coringa');
});
await testar('insano e nota 10', () => {
  nova(1, 8, 3);
  acaba();
  return tem('insano', 'nota10');
});
await testar('no difícil não', () => {
  nova(1, 8, 2);
  acaba();
  return !Object.keys(lerPerfil().ganhas).some((i) => ['insano', 'nota10'].includes(i));
});
await testar('regra maluca não vale para as de luta comum', () => {
  regrasLigadas.add('umgolpe');
  const l = nova(1, 8, 3);
  regrasLigadas.clear();
  acaba();
  const g = Object.keys(lerPerfil().ganhas);
  return JSON.stringify(g) === '["calouro"]' || g;
});
await testar('2 jogadores não conta', () => {
  localStorage.removeItem('firma-perfil');
  entrarNoModo('livre', false);
  escolhas.j1.indice = 1;
  escolhas.j2.indice = 2;
  comecarLuta();
  acabarConversa();
  luta.fase = 'lutando';
  acaba();
  return luta.conta === null && localStorage.getItem('firma-perfil') === null;
});
await testar('tutorial não conta', () => {
  entrarNoModo('tutorial');
  escolhas.j1.indice = 1;
  comecarTutorial(true);
  return luta.conta === null;
});
await testar('dupla sem ninguém cair', () => {
  localStorage.removeItem('firma-perfil');
  entrarNoModoDeDois('dupla', true);
  for (const i of [1, 3]) {
    escolhas.j1.indice = i;
    escolherDupla();
  }
  cenario = CENARIOS[0];
  comecarLuta();
  acabarConversa();
  luta.fase = 'lutando';
  luta.computadores = [];
  for (const l of doTime(2)) l.vida = 0;
  acabarLuta();
  const p = lerPerfil();
  return (
    (tem('parceria') === true &&
      p.com.vitor.lutas === 1 &&
      p.com.baiano.vitorias === 1 &&
      Object.keys(p.contra).length === 2) || [tem('parceria'), p.com, p.contra]
  );
});
await testar('chefão', () => {
  localStorage.removeItem('firma-perfil');
  entrarNoModoDeDois('chefao', true);
  escolhas.j1.indice = 1;
  escolhas.j2.indice = 2;
  MODOS.chefao.escolheu();
  luta.fase = 'lutando';
  luta.pc.vida = 0;
  acabarLuta();
  mostrarResultado();
  const g = Object.keys(lerPerfil().ganhas);
  return (g.includes('chefao') && !g.includes('nota10') && !g.includes('intocavel')) || g;
});
await testar('sobrevivente no oitavo', () => {
  localStorage.removeItem('firma-perfil');
  entrarNoModo('sobrevivencia');
  escolhas.j1.indice = 1;
  comecarFila();
  fila.derrubados = 6;
  for (const quer of [false, true]) {
    luta.fase = 'lutando';
    luta.j2.vida = 0;
    acabarLuta();
    MODOS.sobrevivencia.terminou();
    if (Object.keys(lerPerfil().ganhas).includes('sobrevivente') !== quer) return fila.derrubados;
  }
  return true;
});
await testar('pontual: 3 dias seguidos', () => {
  localStorage.removeItem('firma-perfil');
  entrarNoModo('desafio');
  desafio = sortearDesafio(hoje());
  const ontem = hoje(new Date(Date.now() - 864e5));
  guardar('firma-desafio', { dia: ontem, tentativas: 1, seguidos: 2, venceuEm: ontem });
  lutarNoDesafio();
  luta.fase = 'lutando';
  luta.j2.vida = 0;
  acabarLuta();
  mostrarResultado();
  return tem('pontual');
});
await testar('zerador', () => {
  localStorage.removeItem('firma-perfil');
  entrarNoModo('arcade');
  escolhas.j1.indice = 2;
  comecarSubida();
  subida.etapa = subida.degraus.length;
  abrirArcade();
  return telaAtual() === 'campeao' && tem('zerador') === true;
});
await testar('campeão do torneio só se for gente', () => {
  localStorage.removeItem('firma-perfil');
  for (const pc of [true, false]) {
    entrarNoModo('torneio');
    torneio.gente = [0, 1, 2, 3].map((i) => ({ nome: 'p' + i, indice: i, skin: 0, pc: i === 0 && pc }));
    torneio.fases = [
      [
        { a: 0, b: 1, venceu: 0, lugar: 0 },
        { a: 2, b: 3, venceu: 2, lugar: 0 }
      ],
      [{ a: 0, b: 2, venceu: 0, lugar: 0 }]
    ];
    abrirFinalDoTorneio();
    if (Object.keys(lerPerfil().ganhas).includes('campeao') === pc) return pc;
  }
  return true;
});
// medalha
await noJogo(() => {
  medalhas.length = 0;
  $('medalha').hidden = true;
});
await dormir((await noJogo(() => TEMPO_DA_MEDALHA)) + 400);
await noJogo(() => {
  medalhas.length = 0;
  $('medalha').hidden = true;
  nova();
  acaba();
});
await dormir(500);
conferir('medalha aparece', await noJogo(() => !$('medalha').hidden && $('medalha-titulo').textContent === 'Calouro'));
await foto('medalha');
conferir('e troca para a próxima', await esperar(() => $('medalha-titulo').textContent === 'Intocável', 4000));
conferir('e some no fim', await esperar(() => $('medalha').hidden, 9000));
await testar('o primeiro título já fica em uso', () => {
  outra();
  return tituloEmUso() === 'Calouro' && $('titulo1').textContent === 'Calouro';
});
await dormir(300);
await foto('titulo');
await testar('não cobre o rosto do amigo', () => {
  const a = $('titulo1').getBoundingClientRect();
  const b = $('ajuda1').getBoundingClientRect();
  const c = $('ajuda2').getBoundingClientRect();
  return (a.bottom <= b.top + 1 && Math.abs(b.top - c.top) < 1) || [a.bottom, b.top, c.top];
});
await testar('no torneio não tem título', () => {
  modo = 'torneio';
  const r = tituloEmUso();
  modo = 'livre';
  return r === '';
});
// tela
await noJogo(() => {
  irAoInicio();
});
await clicar('Perfil');
conferir('menu perfil', (await tela()) === 'menu');
conferir(
  'conta',
  await noJogo(() =>
    [...document.querySelectorAll('#menu-opcoes b')].some((b) => b.textContent.endsWith(`de ${CONQUISTAS.length}`))
  ),
  await noJogo(() => document.querySelector('#menu-opcoes').textContent)
);
await foto('perfil');
await clicar('Títulos');
await dormir(150);
await testar('um botão para cada título', () => $('titulos').children.length === CONQUISTAS.length);
await cabe('cabe', 'button, h2, p, .degrau, .destaque');
conferir('foco no que está em uso', await noJogo(() => document.activeElement.textContent.startsWith('Calouro')));
await foto('titulos');
await testar('nada cortado', () => {
  const r = [...$('titulos').querySelectorAll('b,small')]
    .filter(
      (e) =>
        e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().height > e.parentElement.getBoundingClientRect().height
    )
    .map((e) => e.textContent);
  return r.length === 0 || r;
});
await clicar('O Zerador');
await testar('título que não ganhou não usa', () => {
  [...$('titulos').children].find((b) => b.textContent.includes('Nota 10')).click();
  return lerPerfil().titulo === 'calouro';
});
await clicar('Intocável');
conferir('troca de título', (await noJogo(() => tituloEmUso())) === 'Intocável');
await clicar('Intocável');
conferir('escolher de novo tira', (await noJogo(() => tituloEmUso())) === '');
await clicar('Calouro');
await noJogo(() => {
  $('titulos-jeito').click();
});
conferir(
  'no feminino',
  await noJogo(() => tituloEmUso() === 'Caloura' && $('titulos').textContent.includes('Rainha da Rasteira'))
);
await tecla('Escape');
conferir('Esc volta ao perfil', (await tela()) === 'menu');
// números
await noJogo(() => {
  guardarPerfil({
    ...lerPerfil(),
    com: { ze: { lutas: 23, vitorias: 15 }, vitor: { lutas: 9, vitorias: 4 }, professor: { lutas: 2, vitorias: 2 } },
    contra: { gabz: { lutas: 9, derrotas: 8 }, professor: { lutas: 12, derrotas: 5 } },
    golpes: { soco: 40, rasteira: 61, forte: 12 },
    maiorCombo: 6,
    desvios: 31,
    counters: 12,
    maiorSequencia: 5,
    tempo: 60 * 60 * 42
  });
});
await clicar('Seus números');
await dormir(400);
await foto('numeros');
await cabe('números cabe', 'button, h2, p, .degrau, .destaque');
await testar('números certos', () => {
  const x = $('destaques').textContent.replace(/\s+/g, ' ') + $('numeros-texto').textContent;
  return ['Zé', '23 lutas', 'Gabz', '8 vezes', '21 de 34 lutas', '62%', 'rasteira', '42:00'].every((p) => x.includes(p)) || x;
});
await noJogo(() => {
  localStorage.removeItem('firma-perfil');
  abrirNumeros();
});
await dormir(150);
conferir(
  'vazio tem aviso',
  await noJogo(() => $('destaques').children.length === 0 && $('numeros-texto').textContent.includes('Lute contra'))
);
await foto('vazio');
await tecla('Escape');
conferir('volta', (await tela()) === 'menu');
await testar('perfil estragado no navegador não derruba', () => {
  localStorage.setItem('firma-perfil', '{{');
  abrirTitulos();
  abrirNumeros();
  return true;
});
await noJogo(() => {
  irAoInicio();
});
await dormir(200);
await foto('inicio');
await clicar('Treino');
conferir('treino', (await noJogo(() => $('menu-titulo').textContent)) === 'Treino');
await clicar('Tutorial');
conferir('abre', (await tela()) === 'selecao');
await tecla('Escape');
conferir('volta ao treino', await noJogo(() => telaAtual() === 'menu' && menuAberto === 'treino'));
await clicar('Voltar');
await clicar('Opções');
await clicar('Comandos');
conferir('comandos', (await tela()) === 'ajuda');
await clicar('Voltar');
conferir('volta para opções', await noJogo(() => telaAtual() === 'menu' && menuAberto === 'opcoes'));
await clicar('Som');
conferir('som liga pelo menu', await noJogo(() => som.ligado));
await clicar('Som');

await fim();
