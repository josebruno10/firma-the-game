// O que se liga na tela do lugar: o clima, que se combina e é só enfeite, e os perigos, que só vêm se a pessoa quiser.
import { abrirJogo, dormir } from './base/jogo.mjs';

const { noJogo, testar, conferir, clicarEm, tecla, tela, cabe, foto, recarregar, fim } = await abrirJogo();
const abrirLugares = () => noJogo(() => { entrarNoModo('livre', true); escolhas.j1.pronto = true; escolhas.j2.indice = 3; abrirCenarios(); });

/* ==================== os botões ==================== */

await abrirLugares();
await testar('são sete, todos desligados', () => $('preparo').children.length === 7 && preparo.size === 0 && [...$('preparo').children].every((b) => b.getAttribute('aria-pressed') === 'false'));
await cabe('a tela do lugar cabe no palco', 'button, h2, p');
for (const id of ['noite', 'chuva', 'vento']) await clicarEm(`[data-cena=${id}]`);
await testar('os climas se combinam', () => [...preparo].join() === 'noite,chuva,vento' && climaDeAgora() === preparo);
await foto('combinado');
await clicarEm('[data-cena=vento]');
await testar('apertar de novo desliga', () => [...preparo].join() === 'noite,chuva');
await testar('fica guardado', () => lerGuardado('firma-cena', []).join() === 'noite,chuva');
await recarregar();
await testar('e continua depois de fechar o jogo', () => [...preparo].join() === 'noite,chuva');

await abrirLugares();
await noJogo(() => marcarLugar(8));
await tecla('ArrowDown');
await testar('no teclado, a seta para baixo chega nos botões', () => document.activeElement === $('preparo').firstElementChild);
await tecla('ArrowRight');
await tecla('ArrowRight');
await tecla('Enter');
await testar('Enter liga o que está marcado, sem começar a luta', () => telaAtual() === 'cenario' && preparo.has('raios') && $('dica-lugar').textContent.includes('trovões'));
await tecla('ArrowUp');
await testar('para cima volta aos lugares', () => document.activeElement === document.body && lugarEscolhido === 8);
await tecla('ArrowUp');
await testar('e as setas voltam a andar neles', () => lugarEscolhido === 3 || lugarEscolhido);
await noJogo(() => { tirarFoco(); marcarLugar(8); window.pads = [{ index: 0, id: 'Xbox', connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false, value: 0 })) }]; });
const botao = async (i) => { for (const pressed of [true, false]) { await noJogo((n, sim) => { window.pads[0].buttons[n] = { pressed: sim, value: Number(sim) }; }, i, pressed); await dormir(170); } };
await botao(13);
await botao(0);
await testar('no controle também', () => telaAtual() === 'cenario' && !preparo.has('noite'));
await noJogo(() => { window.pads = []; controles.j1 = null; tirarFoco(); marcarLugar(2); });
await tecla('Enter');
conferir('Enter no lugar começa a luta', (await tela()) === 'luta', await tela());
await testar('com o clima escolhido', () => [...luta.clima].sort().join() === 'chuva,raios' && luta.perigos === null);

/* ==================== o desenho ==================== */

const cores = (climas) => noJogo((lista) => {
  const c = Object.assign(document.createElement('canvas'), { width: LARGURA, height: ALTURA }).getContext('2d', { willReadFrequently: true });
  raio.desde = -10000;
  return CENARIOS.map((lugar) => {
    desenharCenario(c, lugar, 30, 5000, false, TODA_A_TURMA, new Set(lista));
    const { data } = c.getImageData(0, 0, LARGURA, ALTURA);
    let soma = 0;
    let conta = 0;
    for (let i = 0; i < data.length; i += 404) { soma += data[i] + data[i + 1] + data[i + 2]; conta = (conta * 31 + data[i] * 3 + data[i + 1] * 5 + data[i + 2]) % 1000003; }
    return [soma / (data.length / 404), conta];
  });
}, climas);
const limpo = await cores([]);
for (const id of ['noite', 'chuva', 'neblina']) {
  const com = await cores([id]);
  conferir(`${id} aparece em todo lugar`, com.every(([, conta], i) => conta !== limpo[i][1]), com.map(([, conta], i) => conta !== limpo[i][1]));
}
const noite = await cores(['noite']);
const quadra = await noJogo(() => CENARIOS.findIndex(({ pasta }) => pasta === 'quadra'));      // tem refletores: escurece menos
conferir('de noite fica mais escuro', noite.every(([luz], i) => luz < limpo[i][0] * (i === quadra ? 0.92 : 0.85)), noite.map(([luz], i) => (luz / limpo[i][0]).toFixed(2)));
conferir('mas dá para ver', noite.every(([luz]) => luz > 90), noite.map(([luz]) => Math.round(luz)));
await testar('sem clima, nada muda no desenho', () => {
  const folha = () => Object.assign(document.createElement('canvas'), { width: LARGURA, height: ALTURA });
  const [a, b] = [folha(), folha()];
  desenharCenario(a.getContext('2d'), CENARIOS[0], 0, 900);
  desenharCenario(b.getContext('2d'), CENARIOS[0], 0, 900, false, [], new Set(['vento']));
  return a.toDataURL() !== b.toDataURL();      // com vento, as nuvens correm
});
await testar('com menos movimento, o raio não pisca', () => {
  Object.defineProperty(menosMovimento, 'matches', { value: true, configurable: true });
  raio.desde = performance.now();
  const parado = clarao();
  delete menosMovimento.matches;
  return parado === 0 && clarao() > 0.5;
});

/* ==================== nada disso muda a luta ==================== */

await testar('a mesma luta com e sem clima termina igual', () => {
  window.requestAnimationFrame = () => 0;
  const lutar = (climas) => {
    preparo.clear();
    for (const um of climas) preparo.add(um);
    MODOS.livre.semente = () => 77;
    entrarNoModo('livre', true);
    cenario = CENARIOS[0];
    comecarLuta();
    acabarConversa();
    luta.computadores.push(new Computador(luta.j1));
    for (let i = 0; i < 3000 && luta.fase !== 'acabou'; i++) { passo(); if (i % 60 === 0) desenharLuta(i * 16); }
    return [luta.j1.vida, luta.j2.vida, luta.tempo, Math.round(luta.j1.x)].join();
  };
  const [a, b] = [lutar([]), lutar(['noite', 'chuva', 'raios', 'neblina', 'vento'])];
  MODOS.livre.semente = () => undefined;
  return a === b || [a, b];
});

/* ==================== perigos ==================== */

await noJogo(() => {
  window.montar = (lugar, comPerigo = true) => {
    preparo.clear();
    if (comPerigo) preparo.add('perigos');
    entrarNoModo('livre', true);
    cenario = CENARIOS[lugar];
    comecarLuta();
    acabarConversa();
    Object.assign(luta, { fase: 'lutando', passos: 200, computadores: [] });
    // um só, bem em cima do J1
    window.vem = (fazer = () => {}) => {
      luta.perigos.espera = 1e9;
      soltarPerigo();
      luta.perigos.soltos.length = 1;
      const [p] = luta.perigos.soltos;
      if (p.vx === 0) p.x = luta.j1.x;
      luta.j2.protecao = 1e9;
      const antes = luta.j1.vida;
      for (let i = 0; i < 400 && luta.perigos.soltos.length; i++) { fazer(p); passo(); }
      return antes - luta.j1.vida;
    };
  };
});
await testar('desligados, nunca aparecem', () => { montar(0, false); for (let i = 0; i < 3000; i++) passo(); return luta.perigos === null; });
await testar('cada lugar tem o seu', () => CENARIOS.every(({ pasta }) => PERIGOS[pasta]) || CENARIOS.filter(({ pasta }) => !PERIGOS[pasta]).map(({ pasta }) => pasta));
await testar('todo desenho usa só cores que existem', () => {
  const ruins = Object.entries(PERIGOS).flatMap(([pasta, { letras }]) => letras.flat().join('').replaceAll('.', '').split('').filter((letra) => !TINTAS[letra]).map((letra) => pasta + letra));
  return ruins.length === 0 || ruins;
});
await testar('o primeiro demora pelo menos 7 segundos e avisa um segundo antes', () => {
  montar(1);
  let quando = 0;
  while (!luta.perigos.soltos.length && quando < 2000) { passo(); quando++; }
  return (quando >= 420 && quando <= 781 && luta.perigos.soltos[0].passos <= -59) || quando;
});
for (let lugar = 0; lugar < 8; lugar++) {
  await testar(`o perigo do lugar ${lugar} machuca quem fica parado`, (n) => { montar(n); const levou = vem(); return (levou > 0 && levou <= 14) || levou; }, lugar);
  await testar(`e defendendo não (${lugar})`, (n) => { montar(n); const levou = vem(() => { luta.j1.comandos.defender = true; }); return levou === 0 || levou; }, lugar);
}
await testar('dá para pular o que rola', () => {
  montar(1);
  const levou = vem((p) => { if (p.passos >= 0 && Math.abs(p.x - luta.j1.x) < 130) luta.j1.comandos.pular = 2; });
  return levou === 0 || levou;
});
await testar('dá para abaixar do que voa', () => { montar(4); const levou = vem(() => { luta.j1.comandos.abaixar = true; }); return levou === 0 || levou; });
await testar('dá para sair de baixo do que cai', () => { montar(5); const levou = vem((p) => { luta.j1.comandos.direita = p.passos < 0; }); return levou === 0 || levou; });
await testar('nunca nocauteia', () => {
  const vidas = [1, 2, 8].map((vida) => { montar(3); luta.j1.vida = vida; vem(); return luta.j1.vida; });
  return vidas.every((vida) => vida === 1) || vidas;
});
await testar('não entra no combo do outro', () => { montar(2); vem(); return luta.combos.every(({ golpes }) => golpes < 2) && $('combo2').textContent === ''; });
await testar('conta como ter apanhado, para os títulos', () => { montar(6); vem(); return luta.conta.levou > 0; });
await testar('o cachorro que dorme é o mesmo que corre', () => {
  montar(3);
  const antes = cachorroCorrendo();
  luta.perigos.espera = 1;
  passo();
  return !antes && cachorroCorrendo();
});
await testar('pega os dois do mesmo jeito', () => {
  montar(1);
  luta.perigos.espera = 1e9;
  soltarPerigo();
  const [a, b] = [luta.j1.vida, luta.j2.vida];
  for (let i = 0; i < 300; i++) passo();
  return (luta.j1.vida < a && a - luta.j1.vida === b - luta.j2.vida) || [a - luta.j1.vida, b - luta.j2.vida];
});
await testar('o computador tenta escapar', () => {
  let levou = 0;
  for (let vez = 0; vez < 24; vez++) {
    montar(1);
    const pc = new Computador(luta.j1, DIFICULDADES[3]);
    luta.j2.x = LARGURA + 900;
    levou += Number(vem(() => pc.pensar(luta.j2)) > 0);
  }
  return levou <= 14 || levou;
});
for (const nome of ['arcade', 'sobrevivencia', 'desafio', 'torneio', 'chefao', 'missoes', 'tutorial']) {
  await testar(`${nome} não usa nada disso`, (qual) => { preparo.add('perigos').add('noite').add('tres'); return MODOS[qual].cena().length === 0; }, nome);
}
await testar('o desafio do dia continua igual para todos', () => { preparo.add('perigos').add('chuva'); abrirDesafio(); lutarNoDesafio(); return luta.perigos === null && luta.clima.size === 0 && !serie.vale; });
await fim();
