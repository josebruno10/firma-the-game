// A tela cheia de bugs do FlutterFlow, que o Raio Desbugador do Professor causa.

/* ==================== os bugs do FlutterFlow ==================== */

const ROXO_DO_APP = '#4b39ef';

// Quanto da tela já quebrou, de 0 a 1, e o que o raio já consertou.
function verBugs() {
  const lutador = luta.todos.find((l) => l.golpe?.bugs);
  if (!lutador) return null;
  const parte = Math.min(1, (lutador.quadro + lutador.contador / lutador.ritmoDeAgora) / lutador.golpe.quadroAcerto);
  const ponta = lutador.x - camera + lutador.lado * lutador.flecha * lutador.ficha.escala;
  const consertou = (x) => lutador.flecha > 0 && (ponta - x) * lutador.lado > 0;
  return parte > 0 ? { parte, consertou } : null;
}

// Os componentes que aparecem quebrados no cenário. x e y são o meio; quando vai de 0 a 1.
const PECAS = [
  { tipo: 'erro', x: 236, y: 186, quando: 0.08, giro: -5 },
  { tipo: 'imagem', x: 660, y: 150, quando: 0.18, giro: 4 },
  { tipo: 'botao', x: 868, y: 236, quando: 0.26, giro: -9 },
  { tipo: 'caixa', x: 470, y: 262, quando: 0.34, giro: 2, texto: 'Column' },
  { tipo: 'texto', x: 176, y: 330, quando: 0.42, giro: 180 },
  { tipo: 'lista', x: 836, y: 380, quando: 0.5, giro: 3 },
  { tipo: 'botao', x: 410, y: 158, quando: 0.58, giro: 14 },
  { tipo: 'caixa', x: 104, y: 432, quando: 0.64, giro: -3, texto: 'Row' },
  { tipo: 'imagem', x: 560, y: 392, quando: 0.72, giro: -7 },
  { tipo: 'texto', x: 690, y: 292, quando: 0.8, giro: -90 },
  { tipo: 'erro', x: 330, y: 420, quando: 0.88, giro: 6 }
];

/** @type {Record<string, (peca: { texto?: string }) => void>} */
const DESENHO_DA_PECA = {
  erro() {                          // a tela vermelha de quando o app quebra
    ctx.fillStyle = '#a3001c';
    ctx.fillRect(-150, -54, 300, 108);
    ctx.fillStyle = '#ffe36b';
    ctx.font = '27px "Jersey 25", sans-serif';
    ctx.textAlign = 'left';
    ['Null check operator used', 'on a null value', 'line 67, column 67'].forEach((linha, i) => ctx.fillText(linha, -134, -22 + i * 28));
  },
  imagem() {                        // imagem que não carregou
    ctx.fillStyle = '#c4ccd4';
    ctx.fillRect(-92, -62, 184, 124);
    ctx.strokeStyle = '#7b8794';
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (const lado of [-1, 1]) { ctx.moveTo(-92 * lado, -62); ctx.lineTo(92 * lado, 62); }
    ctx.stroke();
    ctx.strokeRect(-92, -62, 184, 124);
    escreverNaTela('Image not found', 0, 8, 25, '#ffffff');
  },
  botao() {                         // três cópias do mesmo botão, uma por cima da outra
    for (const i of [2, 1, 0]) {
      ctx.globalAlpha = 1 - i * 0.3;
      ctx.fillStyle = i ? '#39d2c0' : ROXO_DO_APP;
      ctx.beginPath();
      ctx.roundRect(-78 + i * 20, -27 + i * 15, 156, 54, 14);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffffff';
    ctx.font = '31px "Jersey 25", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Button', 0, 10);
  },
  texto() { escreverNaTela('Hello World', 0, 12, 46, '#ffffff'); },
  caixa({ texto }) {                // componente selecionado no editor, vazio e fora do lugar
    ctx.strokeStyle = ROXO_DO_APP;
    ctx.fillStyle = 'rgba(75, 57, 239, 0.22)';
    ctx.lineWidth = 4;
    ctx.fillRect(-104, -58, 208, 116);
    ctx.setLineDash([12, 8]);
    ctx.strokeRect(-104, -58, 208, 116);
    ctx.setLineDash([]);
    ctx.fillStyle = ROXO_DO_APP;
    ctx.fillRect(-106, -90, 34 + texto.length * 13, 32);
    ctx.fillStyle = '#ffffff';
    for (const [x, y] of [[-104, -58], [104, -58], [-104, 58], [104, 58]]) ctx.fillRect(x - 6, y - 6, 12, 12);
    ctx.font = '26px "Jersey 25", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(texto, -92, -66);
  },
  lista() {                         // itens de lista encavalados
    for (let i = 0; i < 3; i++) {
      const [x, y] = [[-14, 20, -30][i], -40 + i * 34];
      ctx.fillStyle = '#e8ebef';
      ctx.fillRect(x - 100, y - 24, 200, 48);
      ctx.fillStyle = '#39d2c0';
      ctx.fillRect(x - 90, y - 16, 32, 32);
      ctx.fillStyle = '#8b97a3';
      ctx.fillRect(x - 46, y - 14, 120 - i * 26, 10);
      ctx.fillRect(x - 46, y + 4, 74 + i * 12, 8);
    }
  }
};

// Atrás dos lutadores: os componentes aparecem um a um e pulam de lugar. O raio leva embora os que alcança.
function desenharPecas() {
  const bugs = verBugs();
  if (!bugs) return;
  const parado = menosMovimento.matches;
  PECAS.forEach((peca, i) => {
    const idade = (bugs.parte - peca.quando) * 50;
    if (idade < 0 || bugs.consertou(peca.x)) return;
    const pulo = parado ? 0 : Math.floor(luta.passos / 9 + i * 0.4) % 4;
    ctx.save();
    ctx.translate(emPar(peca.x + camera + [0, 12, -8, 4][pulo]), emPar(peca.y + [0, -6, 8, 0][pulo]));
    ctx.rotate(peca.giro * Math.PI / 180);
    if (pulo === 2) ctx.transform(1, 0, 0.35, 0.9, 0, 0);          // distorcido
    const cresce = parado ? 1 : Math.min(1, 0.5 + idade / 8);
    ctx.scale(cresce, cresce);
    DESENHO_DA_PECA[peca.tipo](peca);
    ctx.restore();
  });
}

// Listras amarelas e pretas de quando um componente não cabe na tela.
function desenharListras(x, y, largura, altura) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, largura, altura);
  ctx.clip();
  ctx.fillStyle = '#ffd21f';
  ctx.fillRect(x, y, largura, altura);
  ctx.fillStyle = '#17151f';
  for (let k = -altura; k < largura + altura; k += 40) {
    ctx.beginPath();
    for (const [a, b] of [[k, y], [k + 20, y], [k + 20 - altura, y + altura], [k - altura, y + altura]]) ctx.lineTo(x + a, b);
    ctx.fill();
  }
  ctx.restore();
}

// Por cima de tudo, até do placar: faixas da tela fora do lugar, listras nas bordas e o carregando que nunca acaba.
function quebrarTela() {
  const bugs = verBugs();
  palco.classList.toggle('bugado', bugs !== null && bugs.parte > 0.3 && !bugs.consertou(LARGURA / 2));
  if (!bugs) return;
  const { parte, consertou } = bugs;
  const vez = menosMovimento.matches ? 1 : Math.floor(luta.passos / 7);
  const sorte = (i) => Math.abs(Math.sin(i * 127.1 + vez * 311.7) * 43758.5) % 1;      // o mesmo sorteio por 7 passos
  ctx.save();
  if (!consertou(LARGURA / 2)) {
    for (let i = 0; i < Math.round(parte * 7); i++) {
      const [y, alto] = [emPar(sorte(i) * (ALTURA - 50)), 8 + emPar(sorte(i + 20) * 34)];
      ctx.drawImage(arena, 0, y, LARGURA, alto, emPar((sorte(i + 40) - 0.5) * 130 * parte), y, LARGURA, alto);
    }
  }
  if (parte > 0.25 && !consertou(LARGURA - 20)) {
    desenharListras(LARGURA - 38, 0, 38, ALTURA);
    ctx.save();
    ctx.translate(LARGURA - 12, ALTURA / 2 + 40);
    ctx.rotate(-Math.PI / 2);
    escreverNaTela('RIGHT OVERFLOWED BY 67 PIXELS', 0, 0, 27, '#ffffff');
    ctx.restore();
  }
  if (parte > 0.45 && !consertou(LARGURA / 2)) {
    desenharListras(0, ALTURA - 38, LARGURA, 38);
    escreverNaTela('BOTTOM OVERFLOWED BY 99 PIXELS', LARGURA / 2, ALTURA - 11, 27, '#ffffff');
  }
  if (parte > 0.6 && !consertou(LARGURA / 2)) desenharRodinha(LARGURA / 2, 214, 40, ROXO_DO_APP, vez * 0.8);
  ctx.restore();
}

function desenharRodinha(x, y, raio, cor, giro) {
  const lado = raio * 0.42;
  ctx.save();
  for (const [folga, tinta] of /** @type {[number, string][]} */ ([[Math.max(2, raio / 9), '#1d1026'], [0, cor]])) {
    for (let i = 0; i < 10; i++) {                                 // o último pontinho é o mais forte
      const g = giro + i * Math.PI / 5;
      ctx.globalAlpha = 0.2 + i * 0.08;
      ctx.fillStyle = i === 9 && !folga ? '#ffffff' : tinta;
      ctx.fillRect(Math.round(x + Math.cos(g) * raio - lado / 2 - folga), Math.round(y + Math.sin(g) * raio - lado / 2 - folga), lado + folga * 2, lado + folga * 2);
    }
  }
  ctx.restore();
}

// O ponto fraco: depois de cada golpe ele fica carregando.
/** @param {Lutador} lutador */
function desenharCarregando({ x, y, carregando, vivo, derrubado }) {
  if (carregando === 0 || !vivo || derrubado) return;
  desenharRodinha(x, y - 236, 15, '#8d80ff', menosMovimento.matches ? 0 : -Math.floor(carregando / 3) * 0.63);
}
