// Controles de videogame. O navegador só mostra um controle depois que alguém
// aperta um botão nele, então "entrar no jogo" é apertar qualquer botão.
//
// O número é a posição do botão no padrão dos navegadores (o do Xbox).
const BOTOES_PADRAO = {
  0: 'chute', 1: 'forte', 2: 'soco', 3: 'atacar',
  4: 'agarrar', 5: 'defender', 6: 'esquivar', 7: 'especial', 8: 'provocar', 9: 'pausar', 10: 'chamar', 11: 'chamar',
  12: 'cima', 13: 'baixo', 14: 'esquerda', 15: 'direita'
};
/** O que cada botão faz na luta, com as trocas da pessoa (teclas.js). Nos menus vale sempre o padrão. @type {Record<string, string>} */
const BOTOES = lerGuardado('firma-controle', { ...BOTOES_PADRAO });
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
/** O que está apertado em cada controle: os números dos botões e as direções dos analógicos. @type {Map<number, Set<number | string>>} */
const apertados = new Map();
let marcaDoControle = 'xbox';

const nomeDoBotao = (i) => NOMES_DOS_BOTOES[marcaDoControle][i];
const temControle = () => controles.j1 !== null || controles.j2 !== null;

/** @param {Gamepad} controle */
function botoesDo(controle) {
  /** @type {Set<number | string>} */
  const botoes = new Set();
  controle.buttons.forEach((botao, i) => {
    if (botao.pressed || botao.value > 0.5) botoes.add(i);
  });
  const eixos = (x, y) => {
    if (x < -FOLGA) botoes.add('esquerda');
    if (x > FOLGA) botoes.add('direita');
    if (y < -0.55) botoes.add('cima');
    if (y > 0.55) botoes.add('baixo');
  };
  eixos(controle.axes[0], controle.axes[1]);
  // Em alguns controles genéricos o direcional vem como mais dois eixos.
  if (controle.mapping !== 'standard') eixos(controle.axes[6], controle.axes[7]);
  return botoes;
}

/** @param {Set<number | string>} botoes */
function comandosDe(botoes) {
  const mapa = telaAtual() === 'luta' ? BOTOES : BOTOES_PADRAO;
  return new Set([...botoes].map((botao) => (typeof botao === 'number' ? mapa[botao] : botao)).filter(Boolean));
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
    const eram = apertados.get(controle.index) ?? new Set();
    const sao = botoesDo(controle);
    apertados.set(controle.index, sao);
    if (esperando) {                // trocando os botões (teclas.js)
      const novo = [...sao].find((botao) => typeof botao === 'number' && !eram.has(botao));
      if (novo !== undefined) receberBotao(Number(novo));
      continue;
    }

    const [antes, agora] = [comandosDe(eram), comandosDe(sao)];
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
    else if (luta.fase === 'acabou') apertouNoFim(quem, comando);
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
  } else if (comando === 'provocar') {                              // Back
    atalhoDoInicio();
  } else if (tela === 'selecao') {
    if (confirma) confirmar(quem);
    else if (comando === 'soco') trocarSkin(quem);                  // X
    else if (DIRECOES.includes(comando)) moverNaSelecao(quem, comando);
  } else if (tela === 'cenario') {
    if (confirma) { if (!andarNoPreparo('confirmar')) confirmarLugar(); }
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
  const lista = palco.querySelectorAll(`.tela--${telaAtual()} :is(button:not([hidden]), input), #ir-ao-inicio:not([hidden])`);
  const botoes = [...lista].filter((botao) => botao.offsetWidth > 0);     // alguns só aparecem no celular
  if (botoes.length === 0) return;
  if (telaAtual() === 'inicio' && !confirma) anotarDirecao(comando);      // pode ser o segredo (segredos.js)
  const barra = document.activeElement;
  if (barra instanceof HTMLInputElement && barra.type === 'range' && ['esquerda', 'direita'].includes(comando)) {      // o volume: para os lados, muda
    barra[comando === 'direita' ? 'stepUp' : 'stepDown']();
    barra.dispatchEvent(new Event('input'));
    return;
  }
  const atual = botoes.findIndex((botao) => botao === document.activeElement);
  if (!confirma) tocar('mover');
  if (atual === -1) botoes[0].focus();                              // o primeiro aperto só marca um botão
  else if (confirma) botoes[atual].click();
  else {
    const passo = comando === 'direita' || comando === 'baixo' ? 1 : -1;      // sem ninguém para aquele lado, vai para o vizinho na lista
    (maisPerto(botoes, botoes[atual], comando) ?? botoes[(atual + passo + botoes.length) % botoes.length]).focus();
  }
}

// O botão mais perto na direção pedida, ou undefined. Quem está bem na frente ganha de quem está na diagonal.
/** @param {HTMLElement[]} botoes @param {HTMLElement} este */
function maisPerto(botoes, este, direcao) {
  const deitado = direcao === 'esquerda' || direcao === 'direita';
  const sentido = direcao === 'direita' || direcao === 'baixo' ? 1 : -1;
  const caixa = (/** @type {HTMLElement} */ botao) => {
    const { left, right, top, bottom } = botao.getBoundingClientRect();
    return deitado ? { de: left, ate: right, um: top, dois: bottom } : { de: top, ate: bottom, um: left, dois: right };
  };
  const meu = caixa(este);
  let perto;
  let menor = Infinity;
  for (const botao of botoes) {
    const dele = caixa(botao);
    const longe = sentido > 0 ? dele.de - meu.ate : meu.de - dele.ate;
    if (botao === este || longe < -4) continue;
    const fora = Math.max(0, dele.um - meu.dois, meu.um - dele.dois);      // 0 = está na mesma fileira ou coluna
    if (deitado && fora > 0) continue;                                     // para os lados, só na mesma fileira
    const distancia = longe + fora * 3 + Math.abs(dele.um + dele.dois - meu.um - meu.dois) / 20;
    if (distancia < menor) { menor = distancia; perto = botao; }
  }
  return perto;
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
