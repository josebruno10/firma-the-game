// Controles de videogame. O navegador só mostra um controle depois que alguém
// aperta um botão nele, então "entrar no jogo" é apertar qualquer botão.
//
// O número é a posição do botão no padrão dos navegadores (o do Xbox).
const BOTOES = {
  0: 'chute', 1: 'forte', 2: 'soco', 3: 'atacar',
  4: 'agarrar', 5: 'defender', 6: 'esquivar', 7: 'especial', 8: 'provocar', 9: 'pausar', 10: 'chamar', 11: 'chamar',
  12: 'cima', 13: 'baixo', 14: 'esquerda', 15: 'direita'
};
const NOMES_DOS_BOTOES = {
  xbox: ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Back', 'Start', 'LS', 'RS'],
  playstation: ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options', 'L3', 'R3']
};
const FOLGA = 0.45;                 // quanto inclinar o analógico para valer
const SEGURADOS = ['esquerda', 'direita', 'abaixar', 'defender'];
const DIRECOES = ['cima', 'baixo', 'esquerda', 'direita'];
const ANDAR = ['esquerda', 'direita', 'pular', 'abaixar'];     // não pulam as falas do começo
const NA_LUTA = { cima: 'pular', baixo: 'abaixar' };       // o que a direção vira durante a luta

/** Número do controle de cada jogador. @type {{ j1: number | null, j2: number | null }} */
const controles = { j1: null, j2: null };
const tecladoEmUso = { j1: false, j2: false };
/** @type {Map<number, Set<string>>} */
const apertados = new Map();
let marcaDoControle = 'xbox';

const nomeDoBotao = (i) => NOMES_DOS_BOTOES[marcaDoControle][i];
const temControle = () => controles.j1 !== null || controles.j2 !== null;

/** @param {Gamepad} controle */
function comandosDo(controle) {
  /** @type {Set<string>} */
  const comandos = new Set();
  controle.buttons.forEach((botao, i) => {
    if (BOTOES[i] && (botao.pressed || botao.value > 0.5)) comandos.add(BOTOES[i]);
  });
  const eixos = (x, y) => {
    if (x < -FOLGA) comandos.add('esquerda');
    if (x > FOLGA) comandos.add('direita');
    if (y < -0.55) comandos.add('cima');
    if (y > 0.55) comandos.add('baixo');
  };
  eixos(controle.axes[0], controle.axes[1]);
  // Em alguns controles genéricos o direcional vem como mais dois eixos.
  if (controle.mapping !== 'standard') eixos(controle.axes[6], controle.axes[7]);
  return comandos;
}

// De quem é este controle? Quem chega primeiro é o J1, a menos que alguém já
// esteja jogando de J1 no teclado.
function donoDoControle(indice) {
  if (contraComputador) { controles.j1 = indice; controles.j2 = null; return 'j1'; }
  if (controles.j1 === indice) return 'j1';
  if (controles.j2 === indice) return 'j2';
  const vaga = ['j1', 'j2'].find((quem) => controles[quem] === null && !tecladoEmUso[quem])
    ?? ['j1', 'j2'].find((quem) => controles[quem] === null);
  if (!vaga) return null;
  controles[vaga] = indice;
  return vaga;
}

// Com um controle e um teclado, o teclado inteiro serve para o outro jogador.
function donoDaTecla(dono) {
  if (contraComputador) return 'j1';
  if (controles.j1 !== null && controles.j2 === null) return 'j2';
  if (controles.j2 !== null && controles.j1 === null) return 'j1';
  return dono;
}

// Chamada a cada quadro do jogo.
function lerControles() {
  for (const controle of navigator.getGamepads?.() ?? []) {
    if (!controle?.connected) continue;
    const antes = apertados.get(controle.index) ?? new Set();
    const agora = comandosDo(controle);
    apertados.set(controle.index, agora);

    const novos = [...agora].filter((comando) => !antes.has(comando));
    if (novos.length > 0) {
      marcaDoControle = /playstation|dualshock|dualsense|054c|sony/i.test(controle.id) ? 'playstation' : 'xbox';
      const quem = donoDoControle(controle.index);
      if (telaAtual() === 'luta') usouAparelho('controle');
      if (contraComputador || (controles.j1 !== null && controles.j2 !== null)) mostrarToque(false);
      mostrarControles();
      if (quem) novos.forEach((comando) => apertouNoControle(quem, comando));
    }

    const quem = ['j1', 'j2'].find((j) => controles[j] === controle.index);
    if (quem && telaAtual() === 'luta') manterApertado(quem, antes, agora);
  }
}

// Comandos que valem enquanto o botão está apertado, no controle ou na tela.
function manterApertado(quem, antes, agora) {
  if (luta?.fase !== 'lutando') return;
  for (const comando of SEGURADOS) {
    const botao = comando === 'abaixar' ? 'baixo' : comando;
    if (agora.has(botao)) luta[quem].comandos[comando] = true;
    else if (antes.has(botao)) luta[quem].comandos[comando] = false;
  }
}

function apertouNoControle(quem, botao) {
  const tela = telaAtual();
  const comando = tela === 'luta' ? NA_LUTA[botao] ?? botao : botao;
  if (tela === 'luta') {
    if (comando === 'pausar') pausar();
    else if (luta.fase === 'conversa') { if (!ANDAR.includes(comando)) pularFala(); }
    else if (luta.fase === 'lutando' && comando in luta[quem].comandos && !SEGURADOS.includes(comando)) {
      luta[quem].comandos[comando] = MEMORIA_TECLA;
    }
    return;
  }
  // Quem ainda está apertando botões no nocaute não pula a tela de resultado.
  if (performance.now() - telaDesde < (tela === 'fim' ? 600 : 120)) return;

  const confirma = comando === 'chute' || comando === 'pausar';     // A ou Start
  if (comando === 'forte') {                                        // B
    if (tela === 'selecao' && !contraComputador && escolhas[quem].pronto) confirmar(quem);
    else voltar();
  } else if (tela === 'selecao') {
    if (confirma) confirmar(quem);
    else if (comando === 'soco') trocarSkin(quem);                  // X
    else if (DIRECOES.includes(comando)) moverNaSelecao(quem, comando);
  } else if (tela === 'cenario') {
    if (confirma) confirmarLugar();
    else if (DIRECOES.includes(comando)) moverNoCenario(comando);
  } else if (tela === 'pausa' && comando === 'pausar') {
    voltar();
  } else {
    if (confirma || DIRECOES.includes(comando)) moverFoco(comando, confirma);
  }
}

// Anda pelos botões da tela atual; com confirma, aperta o que está marcado.
function moverFoco(comando, confirma = false) {
  /** @type {NodeListOf<HTMLButtonElement>} */
  const lista = palco.querySelectorAll(`.tela--${telaAtual()} :is(button:not([hidden]), input)`);
  const botoes = [...lista].filter((botao) => botao.offsetWidth > 0);     // alguns só aparecem no celular
  if (botoes.length === 0) return;
  const atual = botoes.findIndex((botao) => botao === document.activeElement);
  if (!confirma) tocar('mover');
  if (atual === -1) botoes[0].focus();                              // o primeiro aperto só marca um botão
  else if (confirma) botoes[atual].click();
  else if (comando === 'direita' || comando === 'baixo') botoes[(atual + 1) % botoes.length].focus();
  else if (comando === 'esquerda' || comando === 'cima') botoes[(atual - 1 + botoes.length) % botoes.length].focus();
}

// forca de 0 a 1. Nem todo controle vibra; nesse caso não acontece nada.
function vibrar(quem, forca, duracao) {
  if (noToque() && quem === donoDoToque()) navigator.vibrate?.(duracao * forca);
  const controle = controles[quem] === null ? null : navigator.getGamepads()[controles[quem]];
  controle?.vibrationActuator?.playEffect('dual-rumble', {
    duration: duracao, strongMagnitude: forca, weakMagnitude: Math.min(1, forca + 0.2)
  }).catch(() => {});
}

addEventListener('gamepaddisconnected', ({ gamepad }) => {
  apertados.delete(gamepad.index);
  for (const quem of ['j1', 'j2']) {
    if (controles[quem] !== gamepad.index) continue;
    controles[quem] = null;
    pausar();                       // a pilha acabou ou o cabo soltou
  }
  mostrarControles();
});
