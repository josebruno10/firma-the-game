// Sons do jogo. Os efeitos são criados na hora, sem arquivos. As vozes são gravações
// em som/voz/<pasta>/, listadas em vozes.js. Quem não gravou fica só com os efeitos.
// Quanto vale cada tipo de som. A pessoa muda na tela Volume (volume.js), e aqui está o mais alto de cada um.
const VOLUME = { musica: 1, efeitos: 0.5, vozes: 1 };

// Uma fala só interrompe outra de importância igual ou menor.
const IMPORTANCIA = { golpe: 1, proprio: 1, forte: 1, provocar: 1, apanhar: 2, escolha: 3, especial: 3, entrada: 3, narrador: 3, derrota: 4, vitoria: 5, final: 5 };

// Sem gravação própria, estas usam a de outra fala.
const RESERVA = { proprio: 'golpe', forte: 'golpe', provocar: 'escolha' };

const som = { ligado: true, /** @type {AudioContext | null} */ contexto: null };
try { som.ligado = localStorage.getItem('firma-som') !== 'nao'; } catch { /* sem memória no navegador */ }

// O navegador só libera som depois de um clique ou tecla. Botão de controle não conta.
const somBloqueado = () => navigator.userActivation?.hasBeenActive === false;

function trocarSom() {
  som.ligado = !som.ligado;
  try { localStorage.setItem('firma-som', som.ligado ? 'sim' : 'nao'); } catch { /* idem */ }
  if (!som.ligado) calar();
  mostrarSom();
  tocar('confirmar');
}

function mostrarSom() {
  for (const botao of palco.querySelectorAll('.botao-som')) botao.textContent = som.ligado ? 'Som: sim' : 'Som: não';
  if (telaAtual() === 'volume') mostrarVolumes();
}

/* ==================== efeitos ==================== */

// Um tom que desliza de uma altura para outra.
function tom(de, ate, duracao, volume, /** @type {OscillatorType} */ forma = 'square', atraso = 0) {
  const c = som.contexto;
  const inicio = c.currentTime + atraso;
  const oscilador = c.createOscillator();
  oscilador.type = forma;
  oscilador.frequency.setValueAtTime(de, inicio);
  oscilador.frequency.exponentialRampToValueAtTime(ate, inicio + duracao);
  oscilador.connect(volumeQueCai(volume, inicio, duracao));
  oscilador.start(inicio);
  oscilador.stop(inicio + duracao);
}

// Chiado filtrado: serve para vento, pancada e explosão.
let ruido;
function pegarRuido() {
  const c = som.contexto;
  if (!ruido) {
    ruido = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const amostras = ruido.getChannelData(0);
    for (let i = 0; i < amostras.length; i++) amostras[i] = Math.random() * 2 - 1;
  }
  return ruido;
}

function chiado(de, ate, duracao, volume, atraso = 0) {
  const c = som.contexto;
  const inicio = c.currentTime + atraso;
  const fonte = c.createBufferSource();
  fonte.buffer = pegarRuido();
  const filtro = c.createBiquadFilter();
  filtro.type = 'bandpass';
  filtro.frequency.setValueAtTime(de, inicio);
  filtro.frequency.exponentialRampToValueAtTime(ate, inicio + duracao);
  fonte.connect(filtro).connect(volumeQueCai(volume, inicio, duracao));
  fonte.start(inicio);
  fonte.stop(inicio + duracao);
}

function volumeQueCai(volume, inicio, duracao) {
  const ganho = som.contexto.createGain();
  ganho.gain.setValueAtTime(volume * VOLUME.efeitos, inicio);
  ganho.gain.exponentialRampToValueAtTime(0.001, inicio + duracao);
  ganho.connect(som.contexto.destination);
  return ganho;
}

const EFEITOS = {
  mover: () => tom(520, 520, 0.05, 0.16),
  confirmar: () => { tom(520, 520, 0.07, 0.2); tom(780, 780, 0.12, 0.2, 'square', 0.07); },
  lutem: () => { tom(392, 392, 0.12, 0.25); tom(392, 392, 0.12, 0.25, 'square', 0.14); tom(784, 784, 0.35, 0.25, 'square', 0.28); },
  refletor: () => { chiado(1800, 300, 0.07, 1.4); tom(110, 70, 0.22, 0.4, 'square'); tom(1960, 1960, 0.25, 0.05, 'sine', 0.05); },
  vento: () => chiado(500, 1800, 0.18, 1),
  esquiva: () => chiado(2400, 500, 0.2, 0.4),
  soco: () => { chiado(2200, 700, 0.07, 0.8); tom(300, 120, 0.08, 0.3); },
  chute: () => { chiado(1300, 300, 0.12, 1); tom(200, 70, 0.13, 0.38); },
  rasteira: () => { chiado(800, 200, 0.14, 1.1); tom(150, 60, 0.12, 0.35); },
  voadora: () => { chiado(1500, 300, 0.12, 1.1); tom(260, 70, 0.14, 0.4); },
  agarrar: () => { chiado(700, 260, 0.1, 1.2); tom(130, 210, 0.09, 0.35, 'triangle'); },
  chamar: () => { tom(440, 1760, 0.24, 0.16, 'triangle'); tom(1760, 1320, 0.16, 0.12, 'triangle', 0.24); },
  trocar: () => { tom(392, 784, 0.12, 0.16, 'square'); tom(784, 1175, 0.14, 0.14, 'square', 0.1); chiado(900, 3200, 0.2, 0.6); },
  medalha: () => { [784, 988, 1175, 1568].forEach((nota, i) => tom(nota, nota, 0.22, 0.14, 'square', i * 0.09)); tom(1568, 1568, 0.5, 0.1, 'triangle', 0.36); },
  provocar: () => { tom(620, 930, 0.12, 0.14, 'triangle'); tom(930, 700, 0.18, 0.14, 'triangle', 0.14); },
  atacar: () => { chiado(1600, 400, 0.1, 1); tom(240, 80, 0.12, 0.35); },
  forte: () => { chiado(900, 150, 0.22, 1.4); tom(170, 45, 0.25, 0.5); },
  defesa: () => { tom(900, 620, 0.09, 0.3, 'triangle'); chiado(3000, 2200, 0.06, 0.5); },
  desvio: () => { tom(700, 1900, 0.13, 0.2, 'triangle'); chiado(3200, 5200, 0.12, 0.4); },
  counter: () => { chiado(2600, 200, 0.2, 1.5); tom(420, 60, 0.22, 0.5); tom(1400, 700, 0.12, 0.16, 'square', 0.02); },
  quebra: () => { chiado(4200, 600, 0.3, 1.3); tom(1100, 180, 0.28, 0.35, 'sawtooth'); },
  carregar: () => { tom(160, 960, 0.34, 0.25, 'sawtooth'); chiado(400, 3000, 0.34, 0.3); },
  absorver: () => { tom(330, 990, 0.16, 0.16, 'square', 0.04); tom(660, 1320, 0.14, 0.1, 'square', 0.1); },
  flecha: () => { tom(392, 1568, 0.32, 0.22, 'triangle'); chiado(700, 4200, 0.3, 0.9); },
  acaraje: () => { chiado(900, 2600, 0.22, 0.9); tom(260, 520, 0.12, 0.14, 'triangle'); },
  sono: () => { tom(300, 130, 0.5, 0.35, 'sine'); chiado(260, 120, 0.5, 0.9); },
  rede: () => { chiado(500, 2600, 0.4, 1.4); tom(140, 420, 0.3, 0.25, 'sawtooth'); },
  sombra: () => { tom(140, 38, 0.9, 0.5, 'sawtooth'); chiado(220, 1400, 0.8, 1.5); },
  fogo: () => { chiado(700, 2400, 0.36, 1.3); tom(120, 70, 0.34, 0.2, 'sawtooth'); },
  rugido: () => { tom(150, 62, 0.6, 0.45, 'sawtooth'); tom(97, 48, 0.6, 0.4, 'square'); chiado(500, 160, 0.5, 0.9); },
  push: () => { chiado(600, 3000, 0.3, 1.2); tom(180, 720, 0.26, 0.25, 'square'); },
  rosa: () => { tom(660, 1320, 0.2, 0.2, 'triangle'); tom(990, 1980, 0.24, 0.16, 'triangle', 0.07); chiado(900, 3600, 0.26, 0.6); },
  bug: () => { for (let i = 0; i < 5; i++) tom(140 + (i % 2) * 260, 90 + (i % 3) * 120, 0.05, 0.2, 'square', i * 0.06); },
  lamina: () => { chiado(4200, 1800, 0.09, 0.8); tom(1900, 1300, 0.1, 0.07, 'triangle'); },
  corte: () => { chiado(5200, 1200, 0.16, 1.4); tom(2400, 900, 0.3, 0.14, 'triangle', 0.03); },
  digitar: () => { for (let i = 0; i < 7; i++) chiado(2600 + (i % 3) * 500, 1800, 0.03, 0.6, i * 0.055); },
  resumir: () => { chiado(400, 4200, 0.36, 0.9); tom(220, 1320, 0.36, 0.16, 'triangle'); },
  aura: () => { tom(196, 784, 0.3, 0.16, 'triangle'); chiado(500, 2600, 0.3, 0.6); },
  sixseven: () => { tom(330, 330, 0.14, 0.24, 'square'); tom(494, 494, 0.3, 0.24, 'square', 0.15); chiado(900, 3000, 0.3, 0.8, 0.1); },
  machado: () => { chiado(420, 50, 0.5, 2); tom(110, 28, 0.45, 0.7); tom(1400, 300, 0.12, 0.14, 'sawtooth'); },
  codigo: () => { for (let i = 0; i < 4; i++) tom(620 + i * 180, 900 + i * 180, 0.05, 0.12, 'square', i * 0.035); },
  glitch: () => { for (let i = 0; i < 9; i++) tom([90, 1400, 220, 880, 60][i % 5], [70, 300, 900, 120, 60][i % 5], 0.05, 0.14, 'square', i * 0.085); },
  raio: () => { chiado(200, 5000, 0.7, 1.6); tom(70, 420, 0.6, 0.5, 'sawtooth'); tom(880, 1760, 0.5, 0.12, 'square', 0.05); },
  forma: () => { [262, 392, 523, 784, 1047].forEach((nota, i) => tom(nota, nota * 1.01, 0.3, 0.15, 'square', i * 0.07)); chiado(600, 5000, 0.5, 0.8); },
  coracao: () => { tom(784, 988, 0.1, 0.12, 'triangle'); tom(988, 1319, 0.12, 0.1, 'triangle', 0.08); },
  flex: () => { tom(196, 392, 0.14, 0.24, 'square'); tom(294, 588, 0.18, 0.2, 'square', 0.1); },
  quica: () => { tom(170, 340, 0.1, 0.22, 'triangle'); chiado(420, 180, 0.07, 0.5); },
  formas: () => FORMAS.forEach(({ quando }, i) => tom(330 + (i * 5 % 9) * 70, 330 + (i * 5 % 9) * 70, 0.08, 0.13, 'square', quando / 60)),
  susto: () => { for (const nota of [932, 988, 1397]) tom(nota, nota * 0.94, 0.5, 0.12, 'sawtooth'); chiado(3000, 500, 0.3, 0.9); },
  puxar: () => { tom(130, 1040, 0.42, 0.28, 'sawtooth'); chiado(300, 3600, 0.42, 0.9); },
  seta: (i = 0) => { const nota = [392, 494, 587, 784][i]; tom(nota, nota, 0.2, 0.16, 'square'); },
  florir: () => { [523, 659, 784, 1047].forEach((nota, i) => tom(nota, nota, 0.16, 0.12, 'triangle', i * 0.06)); },
  desfazer: () => { tom(1200, 200, 0.4, 0.2, 'triangle'); chiado(3000, 400, 0.4, 0.7); tom(400, 800, 0.14, 0.2, 'square', 0.42); },
  baque: () => { chiado(500, 60, 0.28, 1.7); tom(120, 32, 0.26, 0.6); },
  especial: () => { chiado(1200, 90, 0.5, 1.7); tom(220, 35, 0.5, 0.6); tom(880, 220, 0.3, 0.2, 'square', 0.03); },
  nocaute: () => { chiado(700, 60, 0.8, 1.8); tom(200, 30, 0.8, 0.6); },
  sumir: () => { tom(300, 2600, 0.12, 0.16, 'triangle'); chiado(5200, 900, 0.22, 0.7, 0.04); },
  veneno: () => { for (let i = 0; i < 10; i++) chiado(5200, 4200, 0.02, 0.9, 0.1 + [0, 0.05, 0.07, 0.15, 0.17, 0.24, 0.26, 0.3, 0.42, 0.45][i]); tom(520, 130, 0.5, 0.2, 'sawtooth'); },
  // o clima, os perigos, o replay e as finalizações
  trovao: () => { chiado(300, 50, 1.6, 1.6); chiado(900, 90, 0.5, 0.9); tom(70, 28, 1.3, 0.4, 'sawtooth'); },
  perigo: () => { tom(880, 880, 0.08, 0.16); tom(880, 880, 0.08, 0.16, 'square', 0.14); },
  latido: () => { for (const quando of [0, 0.16]) { tom(420, 190, 0.09, 0.26, 'sawtooth', quando); chiado(1100, 500, 0.07, 0.6, quando); } },
  buzina: () => { tom(311, 311, 0.34, 0.14, 'sawtooth'); tom(392, 392, 0.34, 0.14, 'sawtooth'); },
  choque: () => { for (let i = 0; i < 6; i++) tom(90 + (i % 2) * 40, 1500, 0.04, 0.14, 'sawtooth', i * 0.05); chiado(5200, 2600, 0.3, 0.8); },
  rodas: () => { chiado(260, 520, 0.7, 1.1); tom(90, 130, 0.6, 0.12, 'sawtooth'); },
  agua: () => { chiado(900, 300, 0.5, 1.2); chiado(2600, 900, 0.3, 0.5, 0.1); },
  rebobinar: () => { tom(1400, 260, 0.35, 0.16, 'square'); chiado(4200, 900, 0.35, 0.5); },
  brilho: () => { tom(1568, 2637, 0.12, 0.16, 'triangle'); tom(2637, 2637, 0.5, 0.12, 'triangle', 0.1); },
  decolar: () => { tom(180, 1900, 0.8, 0.22, 'square'); chiado(600, 4200, 0.7, 0.8); },
  encher: () => { for (let i = 0; i < 4; i++) { tom(160 + i * 70, 260 + i * 90, 0.12, 0.16, 'triangle', i * 0.14); chiado(700, 1600, 0.1, 0.4, i * 0.14); } },
  murchar: () => { for (let i = 0; i < 12; i++) tom(760 - i * 42 + (i % 2) * 130, 700 - i * 46, 0.09, 0.15, 'sawtooth', i * 0.08); },
  galinha: () => { for (const [quando, nota] of [[0, 620], [0.11, 620], [0.22, 700], [0.34, 980]]) tom(nota, nota * 0.72, nota > 900 ? 0.26 : 0.08, 0.2, 'sawtooth', quando); },
  apito: () => { tom(2100, 2160, 0.16, 0.12, 'square'); tom(2100, 2160, 0.4, 0.12, 'square', 0.22); }
};

// Diz se dá para fazer som agora, e deixa tudo pronto.
function prepararSom() {
  if (!som.ligado || somBloqueado()) return false;
  som.contexto ??= new AudioContext();
  if (som.contexto.state !== 'running') som.contexto.resume().catch(() => {});
  return true;
}

/** @param {keyof typeof EFEITOS} nome @param {number} [nota] só a seta usa */
function tocar(nome, nota) {
  if (prepararSom() && VOLUME.efeitos > 0) EFEITOS[nome](nota);
}

/* ==================== vozes ==================== */

/** @type {Record<string, { fala: string, audio: HTMLAudioElement } | null>} */
const falando = { j1: null, j2: null, pc: null, amigo: null, narrador: null };
/** @type {Map<string, HTMLAudioElement>} */
const gravacoes = new Map();

/** @param {HTMLAudioElement} audio */
function ajustarVoz(audio) {
  audio.volume = VOLUME.vozes;
  audio.muted = VOLUME.vozes === 0;      // no iPhone, é só isto que funciona
}

// Cada jogador tem a sua cópia, para os dois poderem usar o mesmo lutador.
function pegarGravacao(quem, pasta, arquivo) {
  const chave = `${quem}/${pasta}/${arquivo}`;
  if (!gravacoes.has(chave)) {
    const audio = new Audio(`som/voz/${pasta}/${arquivo}.mp3`);
    audio.preload = 'auto';
    ajustarVoz(audio);
    audio.load();                   // dentro de um toque, isto libera a voz no iPhone
    gravacoes.set(chave, audio);
  }
  return gravacoes.get(chave);
}

function calar() {
  for (const voz of Object.values(falando)) voz?.audio.pause();
  calarToque();
}

// Espera a pessoa terminar de falar. Se ela estiver quieta, segue na hora.
function depoisDaFala(quem, seguir) {
  const audio = falando[quem]?.audio;
  if (!audio || audio.paused) seguir();
  else audio.addEventListener('pause', seguir, { once: true });     // também avisa quando acaba
}

// As gravações de uma fala: golpe, golpe2, golpe3…
const gravadasDe = (pasta, nome) => (VOZES[pasta] ?? []).filter((arquivo) => arquivo.replace(/\d+$/, '') === nome);

// O narrador: a voz de um de vocês nos avisos da luta, gravada em gravacoes/narrador/. Sem ela, fica só o som.
/** @param {'preparar' | 'lutem' | 'counter' | 'nocaute' | 'tempo' | 'empate' | 'chefao'} nome */
const narrar = (nome) => tocarVoz('narrador', { pasta: 'narrador' }, 'narrador', gravadasDe('narrador', nome));

// Carrega antes da luta, para a voz não atrasar.
function prepararVozes(quem, ficha) {
  for (const arquivo of VOZES[ficha.pasta] ?? []) pegarGravacao(quem, ficha.pasta, arquivo);
}

/**
 * Se houver golpe, golpe2 e golpe3, sorteia uma delas. Com rival, prefere a gravação feita
 * para ele (vitoria-ze) e usa a geral (vitoria) se não houver.
 * @param {string} quem
 * @param {Ficha} ficha
 * @param {keyof typeof IMPORTANCIA} fala
 * @param {Ficha} [rival]
 */
function falar(quem, ficha, fala, chance = 1, rival = undefined) {
  if (Math.random() > chance) return;
  const gravadas = (nome) => gravadasDe(ficha.pasta, nome);
  const proprias = rival ? gravadas(`${fala}-${rival.pasta}`) : [];
  const reserva = RESERVA[fala];
  const gerais = gravadas(fala).length === 0 && reserva ? gravadas(reserva) : gravadas(fala);
  const opcoes = proprias.length > 0 ? proprias : gerais;
  if (opcoes.length === 0) escreverFala(quem, ficha.falas?.[fala] ?? (fala === 'provocar' ? ficha.falas?.escolha : undefined));
  tocarVoz(quem, ficha, fala, opcoes);
}

// Enquanto a pessoa não grava, a fala da luta sobe escrita da cabeça dela.
function escreverFala(quem, texto) {
  if (!texto || telaAtual() !== 'luta' || replay.tocando) return;
  const { x, y } = luta[quem];
  const comprida = texto.length > 14;      // fica mais tempo e quase não sobe, para dar para ler
  luta.numeros.push({ texto, cor: '#ffffff', x, y: y - 190, vida: comprida ? 40 + texto.length * 1.3 : 46, sobe: comprida ? 0.12 : 1, tamanho: 48 });
}

/** @param {keyof typeof IMPORTANCIA} fala */
function tocarVoz(quem, ficha, fala, opcoes) {
  if (!som.ligado || somBloqueado() || opcoes.length === 0) return;
  const atual = falando[quem];
  if (atual && !atual.audio.paused) {
    if (IMPORTANCIA[atual.fala] > IMPORTANCIA[fala]) return;
    atual.audio.pause();
  }
  const audio = pegarGravacao(quem, ficha.pasta, opcoes[Math.floor(Math.random() * opcoes.length)]);
  audio.currentTime = 0;
  audio.play().catch(() => {});
  if (VOLUME.vozes > 0) abaixarMusica(1.6);
  falando[quem] = { fala, audio };
}
