// O Mr. Css e a div centralizada, do Vitor.

/* ==================== Mr. Css ==================== */

// Formas que aparecem no cenário enquanto o cabelo cresce. x e y vão de 0 a 1; quando = passo em que entra.
const FORMAS = [
  { classe: '.quadrado1', cor: '#8a63e0', x: 0.17, y: 0.4, tam: 150, quando: 4 },
  { classe: '.circulovermelho', cor: '#d8404a', x: 0.83, y: 0.36, tam: 176, quando: 9, redondo: true },
  { classe: '.quadradoazul', cor: '#3d86dd', x: 0.52, y: 0.3, tam: 128, quando: 14 },
  { classe: '.circulo2', cor: '#2f9e4f', x: 0.34, y: 0.66, tam: 140, quando: 18, redondo: true },
  { classe: '.quadradoamarelo', cor: '#d99a1c', x: 0.7, y: 0.68, tam: 156, quando: 23 },
  { classe: '.circuloroxo', cor: '#7a3fd6', x: 0.1, y: 0.72, tam: 150, quando: 27, redondo: true },
  { classe: '.quadradogigante', cor: '#d64f8e', x: 0.42, y: 0.44, tam: 210, quando: 31 },
  { classe: '.circuloazul', cor: '#17a3a2', x: 0.9, y: 0.7, tam: 164, quando: 35, redondo: true },
  { classe: '.container', cor: '#e07a30', x: 0.64, y: 0.42, tam: 190, quando: 39 }
];

/** @param {Lutador} lutador */
function desenharFormas(lutador) {
  const { golpe, quadro, contador, ficha } = lutador;
  if (!golpe?.formas || quadro >= golpe.surge) return;
  const passos = quadro * ficha.acoes.especial.ritmo + contador;
  const parado = menosMovimento.matches;                 // com menos movimento, ficam todas na tela, sem piscar
  for (const forma of FORMAS) {
    const idade = passos - forma.quando;
    if (!parado && (idade < 0 || idade > 26)) continue;
    const cresce = parado ? 1 : Math.min(1, 0.4 + idade / 8);
    ctx.globalAlpha = parado ? 0.45 : Math.min(1, (27 - idade) / 9) * 0.9;
    desenharForma(forma, forma.x * LARGURA + Math.round(camera / 2) * 2, forma.y * ALTURA, forma.tam * cresce, forma.tam * cresce, 25);
  }
  ctx.globalAlpha = 1;
}

// A arte cruza a tela e ele já está colado nas costas do outro.
/** @param {Lutador} lutador @param {Lutador} alvo */
function surgir(lutador, alvo) {
  lutador.lado = alvo.lado;
  lutador.seguirDePerto(alvo);
  const { colado = COLADO } = lutador.golpe;
  if (Math.abs(lutador.x - alvo.x) < colado) alvo.x = lutador.x + alvo.lado * colado;      // sem espaço atrás, o outro vai um pouco para a frente
  if (lutador.acao === 'especial') cruzarArte(lutador);
  else piscarTela();
}

// O susto não tira vida, mas o outro fica lento e a força do CSS vai ao máximo.
/** @param {Lutador} atacante @param {Lutador} alvo @param {Acerto} acerto */
function constranger(atacante, alvo, { golpe }) {
  atacante.jaAcertou = true;
  atacante.maximo = alvo.constrangido = golpe.constrange;
  alvo.levarSusto(atacante.x <= alvo.x ? 1 : -1);
  contarGolpe(atacante, alvo, 'especial', 0, false, false);
  anotarNoTreino({ atacante, tipo: 'especial', defendeu: false, resposta: '', primeiro: true });
  luta.congelar = 10;
  luta.festa = 75;
  escrever(atacante, 'Força máxima do CSS!');
  luta.numeros.push({ texto: 'constrangido', cor: '#cbb6ff', x: alvo.x, y: alvo.y - 200, vida: 64, tamanho: 46 });
  tocar('susto');
  vibrar(quemE(alvo), 0.8, 220);
}

// Gota de suor e uns riscos em cima da cabeça.
/** @param {Lutador} lutador */
function desenharVergonha(lutador) {
  if (lutador.constrangido === 0 || !lutador.vivo || lutador.preso) return;
  const parte = menosMovimento.matches ? 0 : (lutador.constrangido % 50) / 50;       // de 1 a 0
  const x = Math.round((lutador.x - lutador.lado * 34) / 2) * 2;
  const y = Math.round((lutador.y - (lutador.abaixado ? 128 : 178) + (1 - parte) * 16) / 2) * 2;
  for (const [cor, folga] of /** @type {[string, number][]} */ ([['#1d1026', 3], ['#8fd8ff', 0]])) {
    ctx.fillStyle = cor;
    ctx.fillRect(x - 3 - folga, y - 14 - folga, 6 + folga * 2, 12 + folga * 2);
    ctx.fillRect(x - 6 - folga, y - 6 - folga, 12 + folga * 2, 14 + folga * 2);
    ctx.fillRect(x - 9 - folga, y - folga, 18 + folga * 2, 10 + folga * 2);
  }
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x - 6, y + 2, 4, 6);
  ctx.fillStyle = '#8f6be0';
  for (let i = 0; i < 4; i++) ctx.fillRect(lutador.x - 8 + i * 11, lutador.y - (lutador.abaixado ? 158 : 204) - (i % 2) * 6, 4, 18 + (i % 2) * 6);
}

/* ==================== div centralizada ==================== */

const DIV = { lado: 176, y: 196, subida: 24, fica: 74 };      // subida = passos do lugar em que o outro estava até bater
const meioDaTela = () => Math.round((camera + LARGURA / 2) / 2) * 2;

// Pegou o outro de onde ele estava. Daqui até bater, quem manda nele é a div.
/** @param {Lutador} atacante @param {Lutador} alvo @param {Acerto} acerto */
function centralizar(atacante, alvo, { golpe }) {
  atacante.jaAcertou = true;
  atacante.maximo = 0;                                    // só vale uma vez por especial
  alvo.limpar();
  alvo.mudarAcao('dano', true);
  luta.centraliza = { atacante, alvo, golpe, passos: 0, x: alvo.x, y: alvo.y, bateu: 0 };
  tocar('puxar');
}

function moverDiv() {
  const c = luta.centraliza;
  if (!c) return;
  if (c.bateu > 0) {
    if (--c.bateu === 0) luta.centraliza = null;
    return;
  }
  const { alvo } = c;
  const parte = Math.min(1, ++c.passos / DIV.subida);
  const puxa = parte * parte;                             // vai pegando velocidade
  const giro = menosMovimento.matches ? 0 : alvo.lado * parte * Math.PI * 2;
  const meio = { x: c.x + (meioDaTela() - c.x) * puxa, y: c.y - 75 + (DIV.y + DIV.lado / 2 + 78 - c.y + 75) * puxa };
  alvo.x = limitarX(meio.x);
  alvo.y = Math.min(CHAO, meio.y + 75);
  alvo.vx = alvo.vy = 0;
  alvo.protecao = 2;                                      // no caminho, nada mais acerta
  alvo.preso = { x: meio.x - Math.sin(giro) * 75, y: meio.y + Math.cos(giro) * 75, angulo: giro };
  if (parte < 1 && luta.fase === 'lutando') return;
  alvo.preso = null;
  alvo.despenca = true;
  if (luta.fase !== 'lutando') { luta.centraliza = null; return; }        // o tempo acabou no meio do caminho
  c.bateu = DIV.fica;
  alvo.protecao = 0;
  aplicarGolpe(c.atacante, alvo, {
    tipo: 'forte', golpe: c.golpe, ultimo: true, solto: true,
    area: { esquerda: alvo.x - 40, direita: alvo.x + 40, topo: DIV.y + DIV.lado / 2, base: DIV.y + DIV.lado / 2 }
  });
  luta.congelar = Math.max(luta.congelar, 18);
  alvo.despenca = !alvo.voltando;                         // com Ctrl + Z ele escapa da queda
  alvo.vx = 0;
  alvo.vy = 5;
}

// A div aparece antes de puxar, com uma marca em volta de quem vai ser centralizado: é a hora de esquivar.
/** @param {Lutador} lutador */
function desenharDiv(lutador) {
  const { golpe, quadro, contador, ficha, jaAcertou, desviado } = lutador;
  const c = luta.centraliza?.atacante === lutador ? luta.centraliza : null;
  const mirando = golpe?.centraliza && !jaAcertou && !desviado && quadro <= golpe.quadroAcerto;
  if (!c && !mirando) return;
  const passos = mirando ? quadro * ficha.acoes[lutador.desenho].ritmo + contador : 99;
  ctx.globalAlpha = c ? Math.min(1, (c.bateu || 99) / 16) : Math.min(1, (passos + 2) / 10);
  const treme = c?.bateu && luta.congelar > 0 && !menosMovimento.matches ? (luta.congelar % 4 < 2 ? 5 : -5) : 0;
  desenharForma({ classe: '<div>', cor: c?.bateu ? '#ffc13b' : '#7a3fd6' }, meioDaTela() + treme, DIV.y, DIV.lado, DIV.lado, c?.bateu ? 0 : 44);
  if (mirando) {
    const alvo = rivalDe(lutador);
    const fecha = menosMovimento.matches ? 0 : Math.max(0, 14 - passos) * 4;      // a marca fecha em volta do outro
    ctx.strokeStyle = '#ffc13b';
    ctx.lineWidth = 5;
    ctx.setLineDash([14, 9]);
    ctx.strokeRect(alvo.x - 60 - fecha, alvo.y - 176 - fecha, 120 + fecha * 2, 184 + fecha);
    ctx.setLineDash([]);
  }
  ctx.globalAlpha = 1;
}

// "div centralizada" chega grande e encolhe enquanto o impacto segura a tela.
function desenharImpacto() {
  const c = luta.centraliza;
  if (!c?.bateu) return;
  const cresce = menosMovimento.matches ? 1 : 1 + Math.min(18, luta.congelar) / 18 * 0.35;
  ctx.save();
  ctx.globalAlpha = Math.min(1, c.bateu / 16);
  ctx.translate(meioDaTela(), DIV.y + 26);
  ctx.rotate(-0.05);
  ctx.scale(cresce, cresce);
  ctx.fillStyle = '#7a3fd6';
  ctx.beginPath();
  for (let i = 0; i < 36; i++) {                          // estouro atrás do texto
    const raio = i % 2 ? 1 : 0.8;
    ctx.lineTo(Math.cos(i / 18 * Math.PI) * 380 * raio, -26 + Math.sin(i / 18 * Math.PI) * 104 * raio);
  }
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#1d1026';
  ctx.stroke();
  escreverNaTela('div centralizada', 0, 0, 92, '#fff0bd');
  ctx.restore();
}
