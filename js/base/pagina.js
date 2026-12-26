// A página e o que todos os outros arquivos usam: os elementos da tela, o tempo e a luta de agora.

const $ = (id) => document.getElementById(id);
const palco = $('palco');
const arena = /** @type {HTMLCanvasElement} */ ($('arena'));
const capa = /** @type {HTMLVideoElement} */ ($('capa'));
const ctx = arena.getContext('2d');
ctx.imageSmoothingEnabled = false;

const PASSO = 1000 / 60;            // o jogo anda 60 passos por segundo em qualquer monitor
const TEMPO_DE_LUTA = 120;
const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');

let lugarEscolhido = 0;             // posição em CENARIOS; a última carta é "Surpresa"
let cenario;
let camera = 0;
let contraComputador = false;
let luta = null;
