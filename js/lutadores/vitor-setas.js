// As setas da comemoração do Vitor.

/* ==================== setas da comemoração ==================== */

const SETAS = [
  { cor: '#b35ce6', giro: Math.PI },          // esquerda
  { cor: '#2fc8e6', giro: Math.PI / 2 },      // baixo
  { cor: '#4fd15a', giro: -Math.PI / 2 },     // cima
  { cor: '#f0484f', giro: 0 }                 // direita
];
const MUSICA = [0, 1, 3, 1, 2, 1, 0, 0, 3, 2, 1, 2, 0, 3, 1, 0];      // qual seta vem em cada batida
const BATIDA = 16;                  // passos entre uma seta e outra
const SOBE = 4;                     // quanto cada seta sobe por passo
const ALVO_DAS_SETAS = 366;         // altura em que elas acendem, logo acima da cabeça dele
const CHEGADA = Math.round((ALTURA + 40 - ALVO_DAS_SETAS) / SOBE);      // passos do pé da tela até acender

// Faz as setas subirem. A musiquinha toca duas vezes e para, mas as setas continuam.
/** @param {Lutador} lutador */
function comemorar(lutador) {
  jogarCoracoes(lutador);
  if (lutador.acao !== 'vitoria' || !lutador.ficha.setas) return;
  const passos = ++lutador.comemorando - CHEGADA;
  if (passos >= 0 && passos % BATIDA === 0 && passos < BATIDA * MUSICA.length * 2) tocar('seta', MUSICA[passos / BATIDA % MUSICA.length]);
}

function desenharSeta(x, y, { cor, giro }, tam, acesa) {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(giro);
  ctx.scale(tam / 40, tam / 40);
  ctx.beginPath();
  for (const [a, b] of [[36, 0], [2, -34], [2, -13], [-34, -13], [-34, 13], [2, 13], [2, 34]]) ctx.lineTo(a, b);
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#1d1026';
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.strokeStyle = acesa ? '#ffffff' : '#fff0bd';
  ctx.stroke();
  ctx.fillStyle = cor;
  ctx.fill();
  ctx.restore();
}

/** @param {Lutador} lutador */
function desenharSetas({ x, acao, ficha, comemorando }) {
  if (acao !== 'vitoria' || !ficha.setas) return;
  const parado = menosMovimento.matches;
  const agora = parado ? CHEGADA + BATIDA : comemorando;
  const meio = Math.max(camera + 190, Math.min(camera + LARGURA - 190, x));
  const coluna = (i) => meio - 129 + i * 86;
  const batida = Math.floor((agora - CHEGADA) / BATIDA);
  const acesa = !parado && agora >= CHEGADA && (agora - CHEGADA) % BATIDA < 7 ? MUSICA[batida % MUSICA.length] : -1;
  ctx.globalAlpha = 0.85;
  SETAS.forEach((seta, i) => desenharSeta(coluna(i), ALVO_DAS_SETAS, i === acesa ? seta : { ...seta, cor: '#565366' }, i === acesa ? 44 : 38, i === acesa));
  ctx.globalAlpha = 1;
  for (let i = Math.max(0, batida); i <= agora / BATIDA; i++) {
    const y = ALTURA + 40 - (agora - i * BATIDA) * SOBE;
    if (y > ALVO_DAS_SETAS) desenharSeta(coluna(MUSICA[i % MUSICA.length]), y, SETAS[MUSICA[i % MUSICA.length]], 40, false);
  }
}
