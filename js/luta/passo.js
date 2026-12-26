// Um passo da luta (1/60 s), na ordem em que tudo acontece. É o melhor lugar para começar a ler a luta.

function passo() {
  if (replay.tocando) { andarNoReplay(); return; }
  darPasso();
  if (luta) gravarReplay();
}

function darPasso() {
  if (luta.tremor > 0) luta.tremor--;
  moverFaiscas();
  moverPetalas();
  if (luta.congelar > 0) {
    if (--luta.congelar === 0 && luta.corte) abrirCorte();
    return;
  }
  moverJanelas();
  esconderEntradas();
  despedirVisitas();
  luta.passos++;
  if (luta.festa > 0) luta.festa--;
  apagarNomes();

  moverLente();
  if (luta.fase === 'conversa') conversar();
  else if (luta.fase === 'preparar') contarParaComecar();
  else if (luta.fase === 'lutando' && !decidir()) return;
  if (luta.fase !== 'lutando') soltarComandos();

  moverLutadores();
  moverEfeitos();
  const { todos } = luta;
  todos.forEach((um, i) => { for (const outro of todos.slice(i + 1)) separar(um, outro); });
  manterNaTela();
  moverCamera();

  if (luta.fase === 'lutando') conferirGolpes();
  else if (luta.fase === 'acabou') {
    cuidarDoFinal();
    if (luta.passos === luta.saida && !comecarReplay()) terminarLuta();
  }
}

// "Preparar..." e, um segundo depois, "Lutem!".
function contarParaComecar() {
  ligarRefletores();
  if (luta.passos === 1) narrar(luta.abertura === 'Chefão!' ? 'chefao' : 'preparar');
  if (luta.passos === 60) {
    $('aviso').textContent = 'Lutem!';
    tocar('lutem');
    narrar('lutem');
    luta.fase = 'lutando';
  }
}

// O relógio, o computador e quem está esperando para entrar. Devolve false se o treino acabou agora.
function decidir() {
  if (luta.passos === 105) {
    $('aviso').textContent = '';
    for (const lutador of luta.todos) if (lutador.ficha.forma) anunciarForma(lutador);      // o chefão já começa assim
  }
  if (luta.treino) noModo('guiar')();
  else {
    for (const computador of luta.computadores) computador.pensar(rivalDe(computador.lutador));
    if (valeRegra('especial')) for (const lutador of luta.todos) if (lutador.acao !== 'especial') lutador.ganharEnergia(ENCHE_SOZINHA);
    if (--luta.tempo % (valeRegra('especial') ? 6 : 60) === 0) atualizarPlacar();
  }
  if (luta.treino?.pronto === -1) return false;
  atenderChamados();
  cuidarDasDuplas();
  return true;
}

// Cada um anda um passo. Depois se vê o que mudou em cada um, para soltar os sons e os efeitos (momentos.js).
function moverLutadores() {
  const { todos } = luta;
  const antes = todos.map(({ acao, ficha }) => ({ acao, ficha }));
  for (const lutador of todos) if (luta.final?.alvo !== lutador && !moverCena(lutador)) lutador.atualizar(rivalDe(lutador));
  todos.forEach((lutador, i) => {
    comemorar(lutador);
    if (!lutador.parou) verMomento(lutador, antes[i]);      // com vergonha, este passo não contou
  });
}

// O que está solto na luta: quem foi agarrado, a div, os quadrados, as ondas, os perigos...
function moverEfeitos() {
  const { todos } = luta;
  todos.forEach(carregarNaMao);
  moverDiv();
  moverAgarrao();
  moverCaixas();
  moverOndas();
  moverPerigos();
  moverSimbolos();
  todos.forEach(soltarFumaca);
  florirChao();
  apagarTela();
  if (luta.clarao > 0) luta.clarao--;
}

// Quem acertou quem neste passo.
function conferirGolpes() {
  const { todos } = luta;
  // Confere todos antes de aplicar: golpes no mesmo instante valem para ambos.
  const acertos = todos.map((lutador) => rivaisDe(lutador).map((alvo) => ({ alvo, acerto: lutador.acerta(alvo) })).filter(({ acerto }) => acerto));
  todos.forEach((lutador, i) => acertos[i].forEach(({ alvo, acerto }, k) => aplicarGolpe(lutador, alvo, k > 0 ? { ...acerto, junto: true } : acerto)));
  tentarAgarrar();
  todos.forEach(sangrar);
  todos.forEach(faiscar);
  contarCombos();
  if (!luta.treino && !luta.corte && (timeCaiu(1) || timeCaiu(2) || luta.tempo <= 0)) acabarLuta();
}

/** @param {Lutador} lutador */
const quemE = (lutador) => lutador.quem;
/** @param {Lutador} lutador */
const controladoPeloPC = (lutador) => luta.computadores.some((computador) => computador.lutador === lutador);

function soltarComandos() {
  if (!luta) return;
  for (const { comandos } of luta.todos) {
    for (const nome in comandos) comandos[nome] = SEGURADOS.includes(nome) ? false : 0;
  }
}
