// O clima do cenário: noite, chuva, raios, neblina e vento, em qualquer mistura. Quem liga é a pessoa, na
// tela do lugar (preparo.js). É só enfeite: não muda nada na luta, por isso os sorteios daqui são do Math.random
// ou saem do relógio.
//
// Onde o tempo aparece depende do lugar, no campo "tempo" de cada um em js/cenario/cenarios.js:
//   ate       -> lugar coberto: chove só atrás, até esta camada
//   janelas   -> lugar fechado: chove só nestes retângulos [x, y, largura, altura] da primeira camada
//   goteiras  -> e também pinga nestes pontos do teto
//   luzes     -> o que acende de noite: [x, y, tamanho, fundura]
//   escuro    -> quanto a noite escurece, de 0 a 1, para quem tem mais luz que o normal (a quadra, com os refletores)
//   acendem   -> as luzes são refletores: antes da luta acendem uma por uma
// Sem "ate" e sem "janelas", é a céu aberto.

/** @type {ReadonlySet<NomeDaCena>} */
const CEU_LIMPO = new Set();
const PEDE_CEU = ['ceu', 'nuvens', 'fora'];      // as camadas que são o céu: a lua e os raios ficam logo na frente delas

// O clima de agora: o da luta ou, na tela do lugar, o que a pessoa está montando.
const climaDeAgora = () => (luta ? luta.clima : telaAtual() === 'cenario' ? preparo : CEU_LIMPO);

/** @param {Cenario} lugar */
const fechado = (lugar) => lugar.tempo?.janelas !== undefined;

/* ==================== noite ==================== */

const NOITE = 'rgb(16 18 66 / 0.6)';
const NOITE_DENTRO = 'rgb(18 16 58 / 0.42)';      // com a luz acesa, nunca fica tão escuro

const ENTRE_REFLETORES = 10;        // passos entre um e outro: o último acende um pouco antes do "Lutem!"

// Quantas luzes do lugar já estão acesas. Os refletores esperam a conversa acabar e acendem só no primeiro round.
/** @param {Cenario} lugar */
function luzesAcesas({ tempo }) {
  const todas = tempo?.luzes?.length ?? 0;
  if (!tempo?.acendem || !luta || serie.round > 1 || menosMovimento.matches) return todas;
  if (luta.fase === 'conversa') return 0;
  return luta.fase === 'preparar' ? Math.min(todas, Math.floor(luta.passos / ENTRE_REFLETORES)) : todas;
}

// O barulho de cada refletor. Chamada a cada passo da contagem.
function ligarRefletores() {
  if (!luta.clima.has('noite') || luta.passos % ENTRE_REFLETORES !== 0) return;
  if (cenario.tempo?.acendem && serie.round === 1 && !menosMovimento.matches && luta.passos / ENTRE_REFLETORES <= cenario.tempo.luzes.length) tocar('refletor');
}

/** @param {Cenario} lugar */
function noiteDe(lugar) {
  const { escuro, luzes } = lugar.tempo ?? {};
  if (escuro === undefined) return fechado(lugar) ? NOITE_DENTRO : NOITE;
  return `rgb(16 18 66 / ${0.6 + (escuro - 0.6) * luzesAcesas(lugar) / luzes.length})`;      // cada luz clareia um pouco
}

// O que fica na frente do céu é desenhado aqui e escurecido de uma vez, sem apagar as estrelas.
const folhaDaNoite = document.createElement('canvas');
folhaDaNoite.width = LARGURA;
folhaDaNoite.height = ALTURA;
const noEscuro = folhaDaNoite.getContext('2d');
noEscuro.imageSmoothingEnabled = false;

/** @type {[number, number, number][]} x, y e quando cada estrela pisca */
const ESTRELAS = Array.from({ length: 70 }, (_, i) => [(i * 397) % 512 * 2, (i * i * 53 + i * 31) % 130 * 2, i % 9]);

/** @param {CanvasRenderingContext2D} c */
function desenharCeuDaNoite(c, agora) {
  c.fillStyle = 'rgb(10 12 48 / 0.86)';
  c.fillRect(-20, -20, LARGURA + 40, ALTURA + 40);
  for (const [x, y, vez] of ESTRELAS) {
    const pisca = vez < 3 && Math.floor(agora / 420 + vez * 3) % 7 === 0;
    c.fillStyle = pisca ? '#5a63a8' : vez % 3 ? '#fff6d8' : '#a9b8f0';
    c.fillRect(x, y, vez === 4 ? 4 : 2, vez === 4 ? 4 : 2);
  }
  // a lua, em degraus de pixel
  const [mx, my, raio] = [812, 74, 34];
  for (let y = -raio; y < raio; y += 4) {
    const meia = Math.round(Math.sqrt(raio * raio - (y + 2) ** 2) / 4) * 4;
    c.fillStyle = '#f7edc4';
    c.fillRect(mx - meia, my + y, meia * 2, 4);
    c.fillStyle = '#e2d3a0';
    c.fillRect(mx + meia - 8, my + y, 8, 4);
  }
  for (const [dx, dy, t] of [[-16, -10, 10], [6, 6, 12], [-8, 14, 6]]) c.fillRect(mx + dx, my + dy, t, t - 2);
}

/** @param {CanvasRenderingContext2D} c @param {Cenario} lugar */
function acenderLuzes(c, lugar, camera) {
  c.save();
  c.globalCompositeOperation = 'lighter';
  for (const [x, y, tamanho, fundura] of (lugar.tempo?.luzes ?? []).slice(0, luzesAcesas(lugar))) {
    const px = x * ZOOM_CENARIO - sobraDo(lugar) - camera * fundura;
    const py = y * ZOOM_CENARIO;
    const brilho = c.createRadialGradient(px, py, 2, px, py, tamanho * ZOOM_CENARIO);
    brilho.addColorStop(0, 'rgb(255 214 130 / 0.6)');
    brilho.addColorStop(0.35, 'rgb(255 190 90 / 0.2)');
    brilho.addColorStop(1, 'rgb(255 170 60 / 0)');
    c.fillStyle = brilho;
    c.fillRect(px - tamanho * ZOOM_CENARIO, py - tamanho * ZOOM_CENARIO, tamanho * ZOOM_CENARIO * 2, tamanho * ZOOM_CENARIO * 2);
  }
  c.restore();
}

// De dia, com chuva ou raios, o azul vira cinza.
/** @param {CanvasRenderingContext2D} c */
function fecharCeu(c) {
  c.fillStyle = 'rgb(92 102 122 / 0.78)';
  c.fillRect(-20, -20, LARGURA + 40, ALTURA + 40);
}

/* ==================== raios ==================== */

const ENTRE_RAIOS = 9000;           // milissegundos, mais ou menos
const raio = { proximo: 0, desde: -10000, x: 300, lado: 1, trovao: false };

// Quanto do clarão ainda está no céu, de 0 a 1. Com "reduzir movimento", a tela não pisca: só o trovão toca.
function clarao() {
  if (menosMovimento.matches) return 0;
  const passou = performance.now() - raio.desde;
  return passou > 420 ? 0 : (1 - passou / 420) * (passou > 90 && passou < 150 ? 0.3 : 1);
}

function cuidarDosRaios() {
  const agora = performance.now();
  if (agora > raio.proximo) {
    if (raio.proximo > 0) Object.assign(raio, { desde: agora, x: 90 + Math.random() * (LARGURA - 180), lado: Math.random() < 0.5 ? 1 : -1, trovao: true });
    raio.proximo = agora + ENTRE_RAIOS * (0.5 + Math.random());
  }
  if (raio.trovao && agora - raio.desde > 350) {      // o som chega depois da luz
    raio.trovao = false;
    tocar('trovao');
  }
}

/** @param {CanvasRenderingContext2D} c */
function desenharRaioNoCeu(c) {
  if (clarao() < 0.25) return;
  let { x } = raio;
  for (let y = 0, i = 0; y < 250; y += 22, i++) {
    const vai = raio.lado * ((i * 7 + Math.floor(raio.x)) % 5 - 1.5) * 12;
    for (const [grosso, cor] of /** @type {[number, string][]} */ ([[10, 'rgb(150 170 255 / 0.5)'], [4, '#ffffff']])) {
      c.fillStyle = cor;
      c.fillRect(Math.round(x / 2) * 2 - grosso / 2, y, grosso, 24);
      c.fillRect(Math.round(Math.min(x, x + vai) / 2) * 2 - grosso / 2, y + 20, Math.abs(vai) + grosso, grosso);
    }
    x += vai;
  }
}

/* ==================== chuva, neblina e vento ==================== */

const FOLHAS = [['#6f9f3a', '#4d7a2a'], ['#c98a2e', '#9a6420'], ['#8fbf4a', '#5f8f34']];
const PAPEL = ['#f4ead0', '#d6c8a4'];

/** @param {CanvasRenderingContext2D} c @param {number} quantas @param {boolean} deLado com vento */
function desenharChuva(c, agora, quantas, deLado, perto = false) {
  const [cai, alto] = perto ? [1.5, 34] : [1.05, 22];
  c.fillStyle = perto ? 'rgb(214 232 255 / 0.42)' : 'rgb(200 222 255 / 0.62)';
  const inclina = deLado ? 0.5 : 0.08;
  for (let i = 0; i < quantas; i++) {
    const y = (agora * cai + i * 173) % (ALTURA + 80) - 40;
    const x = ((i * 271 - y * inclina - Math.floor((agora * cai + i * 173) / (ALTURA + 80)) * 97) % LARGURA + LARGURA * 3) % LARGURA;
    for (let k = 0; k < 3; k++) c.fillRect(Math.round((x - k * alto / 3 * inclina) / 2) * 2, Math.round((y + k * alto / 3) / 2) * 2, 2, Math.ceil(alto / 3));
  }
}

// Onde as gotas batem no chão.
/** @param {CanvasRenderingContext2D} c */
function desenharRespingos(c, agora) {
  c.fillStyle = 'rgb(224 238 255 / 0.6)';
  for (let i = 0; i < 26; i++) {
    const fase = (agora / 260 + i * 0.37) % 1;
    const vez = Math.floor(agora / 260 + i * 0.37);
    const x = (i * 311 + vez * 137) % LARGURA;
    const y = CHAO - 14 + (i * 29 + vez * 13) % 66;
    const abre = Math.round(fase * 5) * 2;
    c.fillRect(x - abre, y, 4, 2);
    c.fillRect(x + abre, y, 4, 2);
    if (fase < 0.5) c.fillRect(x, y - 6, 2, 4);
  }
}

// Faixas compridas que passam devagar, umas por cima das outras.
/** @param {CanvasRenderingContext2D} c */
function desenharNeblina(c, agora, forca = 1) {
  c.fillStyle = `rgb(214 222 234 / ${0.075 * forca})`;
  for (let i = 0; i < 20; i++) {
    const largo = 420 + (i * 97) % 380;
    const anda = agora * (0.01 + i % 5 * 0.004) * (i % 2 ? 1 : -1);
    const volta = LARGURA + largo + 80;
    const x = ((i * 263 + anda) % volta + volta) % volta - largo - 40;
    const y = 296 + (i * 37) % 236;
    for (let k = 0; k < 4; k++) c.fillRect(Math.round((x + k * k * 14) / 2) * 2, y - k * 8, largo - k * k * 28, 22 + k * 16);
  }
}

// Folhas na rua, papéis dentro das salas.
/** @param {CanvasRenderingContext2D} c */
function desenharVento(c, agora, dentro) {
  for (let i = 0; i < (dentro ? 9 : 20); i++) {
    const veloz = 0.32 + i % 5 * 0.07;
    const x = LARGURA + 40 - (agora * veloz + i * 211) % (LARGURA + 80);
    const y = 90 + (i * 83) % 400 + Math.sin(agora / 260 + i * 1.7) * 26;
    const [clara, escura] = dentro ? PAPEL : FOLHAS[i % 3];
    const deitada = Math.floor(agora / 110 + i) % 3;
    c.fillStyle = clara;
    c.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2, deitada === 0 ? 6 : 12, deitada === 0 ? 12 : 6);
    c.fillStyle = escura;
    c.fillRect(Math.round(x / 2) * 2, Math.round(y / 2) * 2 + (deitada === 0 ? 10 : 4), deitada === 0 ? 6 : 12, 2);
  }
}

// Dentro das salas a chuva vira goteira: a gota cai do teto e abre uma pocinha no chão.
/** @param {CanvasRenderingContext2D} c @param {Cenario} lugar */
function desenharGoteiras(c, lugar, camera, agora) {
  (lugar.tempo.goteiras ?? []).forEach((onde, i) => {
    const x = Math.round((onde * ZOOM_CENARIO - sobraDo(lugar) - camera) / 2) * 2;
    const fase = (agora / 1500 + i * 0.43) % 1;
    const chao = CHAO + 14 + i % 2 * 20;
    c.fillStyle = 'rgb(150 190 235 / 0.55)';
    c.fillRect(x - 34, chao, 72, 6);
    c.fillRect(x - 24, chao - 2, 52, 10);
    c.fillStyle = '#dcebff';
    if (fase < 0.55) c.fillRect(x, 60 + (fase / 0.55) ** 2 * (chao - 60), 4, 12);
    else {
      const abre = Math.round((fase - 0.55) * 34) * 2;
      c.fillRect(x - abre, chao + 2, 8, 2);
      c.fillRect(x + abre, chao + 2, 8, 2);
    }
  });
}

/* ==================== no cenário ==================== */

// O que cai do lado de fora. Chamada no meio do desenho do cenário, logo depois da camada certa.
/** @param {CanvasRenderingContext2D} c @param {Cenario} lugar @param {ReadonlySet<NomeDaCena>} clima */
function pintarLaFora(c, lugar, clima, camera, agora, fundura) {
  const { janelas } = lugar.tempo ?? {};
  c.save();
  if (janelas) {
    c.beginPath();
    for (const [x, y, w, h] of janelas) c.rect(Math.round((x * ZOOM_CENARIO - sobraDo(lugar) - camera * fundura) / 2) * 2, y * ZOOM_CENARIO, w * ZOOM_CENARIO, h * ZOOM_CENARIO);
    c.clip();
    if (clima.has('noite')) { c.fillStyle = '#0d1036'; c.fillRect(0, 0, LARGURA, ALTURA); }
    else if (clima.has('chuva') || clima.has('raios')) { c.fillStyle = 'rgb(70 82 110 / 0.55)'; c.fillRect(0, 0, LARGURA, ALTURA); }
  }
  if (clima.has('raios') && clarao() > 0.25) { c.fillStyle = `rgb(220 230 255 / ${clarao() * 0.7})`; c.fillRect(0, 0, LARGURA, ALTURA); }
  if (clima.has('neblina')) desenharNeblina(c, agora, 1.6);
  if (clima.has('chuva')) desenharChuva(c, agora, janelas ? 260 : 150, clima.has('vento'));
  c.restore();
}

// Por cima de tudo que é cenário, e atrás de quem luta.
/** @param {CanvasRenderingContext2D} c @param {Cenario} lugar @param {ReadonlySet<NomeDaCena>} clima */
function pintarPorCima(c, lugar, clima, camera, agora) {
  const aberto = !lugar.tempo?.ate && !fechado(lugar);
  if (clima.has('chuva') && !clima.has('noite')) { c.fillStyle = `rgb(44 58 88 / ${aberto ? 0.3 : 0.16})`; c.fillRect(-20, -20, LARGURA + 40, ALTURA + 40); }      // o dia fecha
  if (clima.has('noite')) acenderLuzes(c, lugar, camera);
  if (clima.has('chuva')) {
    if (aberto) { desenharChuva(c, agora, 90, clima.has('vento')); desenharRespingos(c, agora); }
    else if (fechado(lugar)) desenharGoteiras(c, lugar, camera, agora);
  }
  if (clima.has('neblina')) desenharNeblina(c, agora, aberto ? 1 : 0.6);
  if (clima.has('raios') && clarao() > 0) {      // dentro, a luz falha em vez de clarear
    c.fillStyle = fechado(lugar) ? `rgb(8 6 24 / ${clarao() * 0.5})` : `rgb(210 222 255 / ${clarao() * 0.35})`;
    c.fillRect(-20, -20, LARGURA + 40, ALTURA + 40);
  }
}

// Uma parte pequena passa na frente de quem luta, só a céu aberto. É pouca, para não atrapalhar.
/** @param {CanvasRenderingContext2D} c @param {Cenario} lugar @param {ReadonlySet<NomeDaCena>} clima */
function pintarNaFrente(c, lugar, clima, agora) {
  if (clima.has('chuva') && !lugar.tempo?.ate && !fechado(lugar)) desenharChuva(c, agora, 34, clima.has('vento'), true);
  if (clima.has('vento')) desenharVento(c, agora, fechado(lugar));
}

/* ==================== som do tempo ==================== */

// Um chiado que não para: grosso para a chuva, assobiando para o vento.
/** @type {{ nome: NomeDaCena, volume: number, onda: GainNode, fonte: AudioBufferSourceNode }[]} */
let sonsDoTempo = [];

/** @param {NomeDaCena} nome */
function ligarSomDoTempo(nome) {
  const c = som.contexto;
  const fonte = c.createBufferSource();
  fonte.buffer = pegarRuido();
  fonte.loop = true;
  const filtro = c.createBiquadFilter();
  filtro.type = nome === 'vento' ? 'bandpass' : 'lowpass';
  filtro.frequency.value = nome === 'vento' ? 420 : 1500;
  filtro.Q.value = nome === 'vento' ? 2.5 : 0.4;
  const onda = c.createGain();
  onda.gain.value = 0;
  fonte.connect(filtro).connect(onda).connect(c.destination);
  if (nome === 'vento') {           // sobe e desce devagar
    const sopro = c.createOscillator();
    const quanto = c.createGain();
    sopro.frequency.value = 0.16;
    quanto.gain.value = 190;
    sopro.connect(quanto).connect(filtro.frequency);
    sopro.start();
    fonte.addEventListener('ended', () => sopro.stop());
  }
  fonte.start();
  sonsDoTempo.push({ nome, volume: nome === 'vento' ? 0.16 : 0.07, onda, fonte });
}

// Chamada a cada quadro do jogo.
function cuidarDoTempo() {
  const clima = climaDeAgora();
  if (clima.has('raios') && ['luta', 'cenario'].includes(telaAtual())) cuidarDosRaios();
  const naTela = som.ligado && som.contexto?.state === 'running' && ['luta', 'cenario', 'fim'].includes(telaAtual());
  for (const nome of /** @type {NomeDaCena[]} */ (['chuva', 'vento'])) {
    if (naTela && clima.has(nome) && !sonsDoTempo.some((um) => um.nome === nome)) ligarSomDoTempo(nome);
  }
  sonsDoTempo = sonsDoTempo.filter(({ nome, volume, onda, fonte }) => {
    const vale = naTela && clima.has(nome);
    const abafado = fechado(cenario) ? 0.5 : 1;
    onda.gain.setTargetAtTime(vale ? volume * VOLUME.efeitos * abafado : 0, som.contexto.currentTime, 0.15);
    if (!vale) fonte.stop(som.contexto.currentTime + 0.8);
    return vale;
  });
}
