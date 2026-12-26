// A música de 8 bits: uma nos menus, uma em cada lugar, uma para o chefão e uma para o gigachad. Tudo sai das notas escritas aqui,
// sem nenhum arquivo de som. Nos últimos 20 segundos da luta ela acelera. Liga e desliga em Opções, e o volume dela é na tela Volume.
//
// Quer mudar uma? A melodia usa a mesma escrita dos toques de entrada (js/som/toques.js): 'g4 b5:2 -'.
//   tempo   -> segundos de cada passo: menor = mais rápida
//   forma   -> o som da melodia: 'square', 'triangle' ou 'sawtooth'
//   a, b    -> as duas partes. Cada uma tem os acordes e a melodia de quatro compassos de 8 passos (32 ao todo)
//   ordem   -> em que ordem as partes tocam, antes de recomeçar
//   baixo   -> um compasso do baixo: 1 = a nota do acorde, 5 = a quinta, 8 = a oitava, - = silêncio
//   sino    -> true: a melodia sai em um agogô de metal, como no phonk, e o baixo pesa mais
//   bateria -> um compasso: k = bumbo, s = caixa, h = chimbal, - = nada

/** @typedef {{ acordes: string, melodia: string }} ParteDaMusica */
/** @typedef {{ tempo: number, forma: OscillatorType, ordem: string, baixo: string, bateria: string, sino?: boolean, a: ParteDaMusica, b: ParteDaMusica }} Musica */
/** @type {Record<string, Musica>} */
const MUSICAS = {
  menu: {
    tempo: 0.16, forma: 'square', ordem: 'aaba', baixo: '1-1-5-8-', bateria: 'k-h-s-h-',
    a: { acordes: 'Am F C G', melodia: 'a4:2 c5 e5 a5:2 g5 e5 f5:2 a5 g5 f5:2 c5:2 e5:2 g5 e5 c5:2 d5 e5 d5:3 b4 g4:2 b4:2' },
    b: { acordes: 'F G Em Am', melodia: 'a5:2 g5 f5 e5:2 f5 a5 b5:2 a5 g5 d5:4 g5:2 e5 b4 e5:2 g5 b5 a5:6 -:2' }
  },
  letreiro: {
    tempo: 0.15, forma: 'square', ordem: 'aabb', baixo: '1--11-5-', bateria: 'k-hhs-h-',
    a: { acordes: 'C G Am F', melodia: 'g5:2 e5 c5 e5:2 g5:2 d5:2 b4 d5 g5:4 c5 e5 a5:2 g5 e5 c5:2 f5:2 e5 d5 c5:2 -:2' },
    b: { acordes: 'F G Em Am', melodia: 'a5 - a5 g5 f5:2 a5:2 b5 - b5 a5 g5:2 d5:2 g5:2 b5 g5 e5:4 c6:2 b5 a5 e5:2 -:2' }
  },
  fachada: {
    tempo: 0.165, forma: 'triangle', ordem: 'aaba', baixo: '1-5-1-5-', bateria: 'k-s-k-ss',
    a: { acordes: 'D A Bm G', melodia: 'd5:2 f#5 a5 d5:2 f#5:2 e5:2 c#5 e5 a5:4 f#5:2 d5 b4 d5:2 f#5:2 g5:2 f#5 e5 d5:4' },
    b: { acordes: 'G A F#m Bm', melodia: 'b5:2 a5 g5 d5:2 g5:2 a5:2 g5 e5 c#5:2 e5:2 a5:2 f#5 c#5 f#5:4 b5:2 a5 f#5 d5:2 -:2' }
  },
  quadra: {
    tempo: 0.13, forma: 'square', ordem: 'aabb', baixo: '1-11-1-5', bateria: 'k-hks-hh',
    a: { acordes: 'Em G D A', melodia: 'e5 - e5 g5 - e5 b5:2 d5 - d5 g5 - b5 a5:2 f#5 - f#5 a5 - f#5 d5:2 e5 c#5 e5 a5 g5 e5 c#5:2' },
    b: { acordes: 'C D Em Em', melodia: 'c6:2 b5 g5 e5:2 g5:2 d6:2 c6 a5 f#5:2 a5:2 b5 b5 - b5 a5 g5 f#5 g5 e5:4 -:4' }
  },
  patio: {
    tempo: 0.17, forma: 'triangle', ordem: 'aaba', baixo: '1--5-8--', bateria: 'k-h-s-h-',
    a: { acordes: 'G C G D', melodia: 'b4 d5 g5:2 d5 b4 d5:2 e5:2 g5 e5 c5:4 d5 g5 b5:2 a5 g5 d5:2 f#5:2 e5 d5 a4:4' },
    b: { acordes: 'Em C Am D', melodia: 'g5:2 f#5 e5 b4:4 e5:2 d5 c5 g4:4 c5 e5 a5:2 g5:2 e5:2 f#5:4 d5:2 -:2' }
  },
  sala: {
    tempo: 0.15, forma: 'square', ordem: 'aaba', baixo: '1-8-5-8-', bateria: 'k--hs--h',
    a: { acordes: 'Dm Dm Gm A', melodia: 'd5 - a4 - d5 - f5 e5 d5 - a4 - c5 c#5 d5:2 g4 - d5 - a#4 - g5 f5 e5:2 c#5 a4 e5:2 -:2' },
    b: { acordes: 'A# C Dm A', melodia: 'f5:2 d5 f5 a#5:4 g5:2 e5 g5 c6:4 a5:2 f5 d5 f5:2 a5:2 c#5 e5 a5:2 g5 e5 c#5:2' }
  },
  biblioteca: {
    tempo: 0.19, forma: 'triangle', ordem: 'aaba', baixo: '1---5---', bateria: 'h---h-h-',
    a: { acordes: 'Am Em F C', melodia: 'a4 e5 c5 e5 a5:4 g4 e5 b4 e5 g5:4 a4 f5 c5 f5 a5:4 g4 e5 c5 e5 g5:4' },
    b: { acordes: 'Dm Am E Am', melodia: 'f5:2 e5 d5 a4:4 e5:2 d5 c5 a4:4 g#4 b4 e5:2 d5:2 b4:2 a4:6 -:2' }
  },
  laboratorio: {
    tempo: 0.12, forma: 'sawtooth', ordem: 'aabb', baixo: '1111-1-1', bateria: 'k-h-k-h-',
    a: { acordes: 'Em C G D', melodia: 'e5 b4 e5 g5 e5 b4 g5 e5 e5 c5 e5 g5 e5 c5 g5 e5 d5 b4 d5 g5 d5 b4 b5 g5 d5 a4 d5 f#5 d5 a4 a5 f#5' },
    b: { acordes: 'Am Bm C D', melodia: 'a5:2 e5 c5 a5:2 g5:2 f#5:2 d5 b4 f#5:2 a5:2 g5:2 e5 c5 g5:2 b5:2 a5 f#5 d5 f#5 a5:4' }
  },
  ponto: {
    tempo: 0.14, forma: 'square', ordem: 'aaba', baixo: '1--1--8-', bateria: 'k--ks--h',
    a: { acordes: 'Am G F E', melodia: 'a4 - c5 a4 e5 - d5 c5 b4 - d5 b4 g5 - e5 d5 c5 - f5 c5 a5 - g5 f5 e5:2 g#5 b5 e5:2 -:2' },
    b: { acordes: 'Dm G C E', melodia: 'f5:2 a5 f5 d5:4 g5:2 b5 g5 d5:4 e5:2 g5 c6 g5:4 b5 g#5 e5 g#5 b5:2 -:2' }
  },
  chefao: {
    tempo: 0.12, forma: 'sawtooth', ordem: 'aabb', baixo: '1-1-1-1-', bateria: 'k-kks-h-',
    a: { acordes: 'Am F Dm E', melodia: 'a4 a4 e5 a4 d#5 d5 c5 b4 a4 a4 f5 a4 e5 d5 c5 a4 d5 d5 a5 d5 g#5 g5 f5 e5 e5 g#5 b5 e5 d5 c5 b4:2' },
    b: { acordes: 'F G Am E', melodia: 'c6:2 a5 f5 a5:4 d6:2 b5 g5 b5:4 c6 b5 a5 e5 c5:2 e5:2 g#5:2 b5:2 e5:4' }
  },
  gigachad: {                       // os 20 segundos do Lucas sem óculos (lucas.js)
    tempo: 0.105, forma: 'square', sino: true, ordem: 'aaba', baixo: '1--1--1-', bateria: 'k-hks-kh',
    a: { acordes: 'Em Em C D', melodia: 'e5 - e5 g5 - e5 d5 e5 b4 - b4 d5 - e5:2 - c5 - c5 e5 - g5 e5 c5 d5 - f#5 a5 - f#5 d5 b4' },
    b: { acordes: 'Am Em C B', melodia: 'a5 - g5 e5 - a5 g5 e5 b5 - g5 e5 - b4 d5 e5 c6 - b5 g5 - e5 g5 c5 b4 - d#5 f#5 - b5:2 -' }
  }
};

const VOLUME_DA_MUSICA = 0.05;      // de propósito mais baixa que os golpes e as vozes
const COMPASSO = 8;
const PARTE = COMPASSO * 4;
const NO_FIM = { segundos: 20, tempo: 0.8 };      // quando acelera, e para quanto cai o tempo de cada passo
const ADIANTADA = 0.35;             // segundos já marcados: se o jogo engasgar, ela não falha

const musica = {
  ligada: lerGuardado('firma-musica', true),
  /** @type {string} a que está tocando */
  nome: '',
  passo: 0,
  quando: 0,                        // a hora do próximo passo, no relógio do som
  /** @type {GainNode | null} */
  saida: null,
  baixaAte: 0                       // até quando fica baixinha, por causa de uma voz ou de um toque
};

function trocarMusica() {
  musica.ligada = !musica.ligada;
  guardar('firma-musica', musica.ligada);
  if (!musica.ligada) pararMusica();
}

/** Fica baixinha por uns segundos. @param {number} segundos */
function abaixarMusica(segundos) {
  if (som.contexto) musica.baixaAte = Math.max(musica.baixaAte, som.contexto.currentTime + segundos);
}

function qualMusica() {
  if (!luta) return telaAtual() === 'carregando' ? '' : 'menu';
  if (telaAtual() === 'pausa' || telaAtual() === 'ajuda') return '';
  if (luta.todos.some(({ ficha, modo, vivo }) => ficha.dura && modo > 0 && vivo)) return 'gigachad';
  return luta.pc || luta.todos.some(({ fichaDoComeco, ficha }) => fichaDoComeco.pasta === 'professor' && ficha !== fichaDoComeco) ? 'chefao' : cenario.pasta;
}

/** As notas de cada parte, já em uma posição por passo. @type {Map<ParteDaMusica, { melodia: ([string, number] | null)[], acordes: number[][] }>} */
const partesLidas = new Map();
/** @param {ParteDaMusica} parte */
function lerParte(parte) {
  if (!partesLidas.has(parte)) {
    const melodia = Array(PARTE).fill(null);
    let onde = 0;
    for (const [nota, tempos] of lerNotas(parte.melodia)) { if (nota !== '-') melodia[onde] = [nota, tempos]; onde += tempos; }
    const acordes = parte.acordes.split(' ').map((escrito) => {
      const [, letra, sobe, menor] = /^([A-G])(#?)(m?)$/.exec(escrito);
      const base = emHertz(`${letra.toLowerCase()}${sobe}2`);
      return [base, base * 2 ** ((menor ? 3 : 4) / 12), base * 2 ** (7 / 12)];
    });
    partesLidas.set(parte, { melodia, acordes });
  }
  return partesLidas.get(parte);
}

// Uma nota com começo seco e fim que some, como nos videogames antigos.
function notaDaMusica(hertz, /** @type {OscillatorType} */ forma, volume, quando, dura) {
  const c = som.contexto;
  const oscilador = c.createOscillator();
  const ganho = c.createGain();
  oscilador.type = forma;
  oscilador.frequency.value = hertz;
  ganho.gain.setValueAtTime(volume, quando);
  ganho.gain.exponentialRampToValueAtTime(volume * 0.05, quando + dura);
  oscilador.connect(ganho).connect(musica.saida);
  oscilador.start(quando);
  oscilador.stop(quando + dura);
}

// Duas notas quase desafinadas, secas: soa como metal.
function baterSino(hertz, quando, dura) {
  notaDaMusica(hertz, 'square', 0.5, quando, Math.min(0.16, dura));
  notaDaMusica(hertz * 1.48, 'square', 0.32, quando, Math.min(0.09, dura));
}

/** @param {string} peca k, s ou h */
function baterTambor(peca, quando) {
  const c = som.contexto;
  const ganho = c.createGain();
  ganho.connect(musica.saida);
  if (peca === 'k') {
    const oscilador = c.createOscillator();
    oscilador.frequency.setValueAtTime(150, quando);
    oscilador.frequency.exponentialRampToValueAtTime(42, quando + 0.11);
    ganho.gain.setValueAtTime(1.7, quando);
    ganho.gain.exponentialRampToValueAtTime(0.01, quando + 0.13);
    oscilador.connect(ganho);
    oscilador.start(quando);
    oscilador.stop(quando + 0.14);
    return;
  }
  const dura = peca === 's' ? 0.11 : 0.035;
  const fonte = c.createBufferSource();
  fonte.buffer = pegarRuido();
  const filtro = c.createBiquadFilter();
  filtro.type = 'highpass';
  filtro.frequency.value = peca === 's' ? 1400 : 6500;
  ganho.gain.setValueAtTime(peca === 's' ? 0.75 : 0.35, quando);
  ganho.gain.exponentialRampToValueAtTime(0.01, quando + dura);
  fonte.connect(filtro).connect(ganho);
  fonte.start(quando, (musica.passo * 0.037) % 0.5, dura + 0.02);
}

function tocarPasso() {
  const { tempo, forma, ordem, baixo, bateria, sino, ...partes } = MUSICAS[musica.nome];
  const acelera = luta?.fase === 'lutando' && !luta.treino && luta.tempo < NO_FIM.segundos * 60;
  const cada = tempo * (acelera ? NO_FIM.tempo : 1);
  const { melodia, acordes } = lerParte(partes[ordem[Math.floor(musica.passo / PARTE) % ordem.length]]);
  const passo = musica.passo % PARTE;
  const noCompasso = passo % COMPASSO;
  const acorde = acordes[Math.floor(passo / COMPASSO)];
  const nota = melodia[passo];
  if (nota && sino) baterSino(emHertz(nota[0]), musica.quando, nota[1] * cada);
  else if (nota) notaDaMusica(emHertz(nota[0]), forma, forma === 'triangle' ? 1.1 : 0.55, musica.quando, nota[1] * cada * 0.95);
  const grau = { 1: 1, 5: 1.5, 8: 2 }[baixo[noCompasso]];
  if (grau) notaDaMusica(acorde[0] * grau, 'triangle', sino ? 2 : 1.3, musica.quando, cada * (sino ? 2.8 : 1.7));
  notaDaMusica(acorde[passo % 3] * 4, 'square', 0.13, musica.quando, cada * 0.8);      // o acorde, uma nota de cada vez
  if (bateria[noCompasso] !== '-') baterTambor(bateria[noCompasso], musica.quando);
  musica.quando += cada;
  musica.passo++;
}

function pararMusica() {
  if (!musica.saida) return;
  const { saida } = musica;
  saida.gain.cancelScheduledValues(0);
  saida.gain.setTargetAtTime(0, som.contexto.currentTime, 0.05);
  setTimeout(() => saida.disconnect(), 700);
  Object.assign(musica, { saida: null, nome: '' });
}

// Chamada a cada quadro do jogo. O som só existe depois do primeiro clique ou tecla.
function cuidarDaMusica() {
  const nome = musica.ligada && som.ligado && som.contexto?.state === 'running' ? qualMusica() : '';
  if (nome !== musica.nome) {
    pararMusica();
    if (nome) {
      const saida = som.contexto.createGain();
      saida.gain.value = 0;
      saida.connect(som.contexto.destination);
      Object.assign(musica, { nome, saida, passo: 0, quando: som.contexto.currentTime + 0.08 });
    }
  }
  if (!nome) return;
  const { currentTime: agora } = som.contexto;
  const baixinha = agora < musica.baixaAte || telaAtual() !== 'volume' && (luta?.fase === 'conversa' || replay.tocando || telaAtual() === 'fim');
  musica.saida.gain.setTargetAtTime(VOLUME_DA_MUSICA * VOLUME.musica * (baixinha ? 0.35 : 1), agora, 0.12);
  if (musica.quando < agora) musica.quando = agora + 0.05;      // a aba ficou parada: continua de onde estava
  while (musica.quando < agora + ADIANTADA) tocarPasso();
}
