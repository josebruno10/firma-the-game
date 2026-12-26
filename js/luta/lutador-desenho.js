// Desenha um lutador: a sombra no chão, o quadro de agora e os efeitos por cima dele.

// Um quadro da imagem pintado de uma cor só.
const folhaDaSilhueta = document.createElement('canvas');
function silhueta(imagem, quadro, largura, alto, cor) {
  Object.assign(folhaDaSilhueta, { width: largura, height: alto });      // mudar o tamanho também limpa
  const c = folhaDaSilhueta.getContext('2d');
  c.drawImage(imagem, quadro * largura, 0, largura, alto, 0, 0, largura, alto);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = cor;
  c.fillRect(0, 0, largura, alto);
  return folhaDaSilhueta;
}

// Quem está com os controles trocados aparece com defeito: cores separadas e faixas fora do lugar.
/** @param {QuadroPronto} pronto */
function desenharComDefeito(ctx, pronto, passos) {
  const { imagem, quadro, largura, altura: alto, centroX, peY } = pronto;
  const parado = menosMovimento.matches;
  const treme = parado ? 2 : 2 + (passos >> 2) % 3;
  ctx.globalAlpha = 0.6;
  ctx.drawImage(silhueta(imagem, quadro, largura, alto, '#ff2a5f'), -centroX - treme, -peY);
  ctx.drawImage(silhueta(imagem, quadro, largura, alto, '#2ae6ff'), -centroX + treme, -peY);
  ctx.globalAlpha = 1;
  const FAIXA = 8;
  for (let y = 0; y < alto; y += FAIXA) {
    const fora = !parado && ((y / FAIXA) * 7 + (passos >> 3) * 5) % 11 < 2 ? ((passos >> 3) % 2 ? 6 : -6) : 0;
    ctx.drawImage(imagem, quadro * largura, y, largura, FAIXA, fora - centroX, y - peY, largura, FAIXA);
  }
}

/** @param {Lutador} lutador @param {CanvasRenderingContext2D} ctx */
function desenharLutador(lutador, ctx) {
  const { ficha } = lutador;
  const [acao, quadroDeAgora] = lutador.aparencia;
  const { quadros } = ficha.acoes[acao];
  let quadroDaFolha = Math.min(quadroDeAgora, quadros - 1);
  // Recuando de frente para o adversário: a corrida toca ao contrário.
  if ((lutador.acao === 'correr' || lutador.acao === 'esquivar') && lutador.vx * lutador.lado < 0) quadroDaFolha = quadros - 1 - quadroDaFolha;

  if (!lutador.sumiu && luta?.final?.alvo !== lutador) {
    const altura = Math.min(1, (CHAO - lutador.y) / 220);
    ctx.fillStyle = `rgba(29, 16, 38, ${0.45 - altura * 0.25})`;
    const meia = 54 - altura * 20;
    const sombraEm = lutador.preso?.x ?? lutador.x;
    ctx.fillRect(sombraEm - meia, CHAO - 3, meia * 2, 6);
    ctx.fillRect(sombraEm - meia + 9, CHAO - 6, meia * 2 - 18, 12);
  }

  if (lutador.voltando) desenharFantasmas(lutador, ctx);
  const pronto = quadroPronto(ficha, acao, quadroDaFolha, lutador.skin);
  const { imagem, quadro, largura, altura: alto, centroX, peY } = pronto;
  // Na esquiva, duas cópias transparentes ficam para trás como rastro. Na Forma Suprema elas são digitais
  // e aparecem em qualquer movimento rápido.
  /** @type {[atraso: number, opacidade: number, cor?: string][]} */
  const copias = ficha.forma && Math.abs(lutador.vx) > 3 && !lutador.derrubado ? [[7, 0.35, TONS.verde[2]], [3.5, 0.55, TONS.go[2]], [0, 1]]
    : lutador.acao === 'esquivar' ? [[4, 0.2], [2, 0.4], [0, 1]] : [[0, 1]];
  const treme = lutador.congelado && !lutador.dormindo && !menosMovimento.matches ? (lutador.paralisado >> 2) % 2 * 4 - 2 : 0;
  for (const [atraso, opacidade, cor] of copias) {
    ctx.save();
    ctx.globalAlpha = opacidade;
    if (lutador.preso) {
      ctx.translate(Math.round(lutador.preso.x), Math.round(lutador.preso.y));
      ctx.rotate(lutador.preso.angulo);
    } else ctx.translate(Math.round(lutador.x - lutador.vx * atraso) + treme, Math.round(lutador.y));
    if (lutador.congelado && lutador.dormindo) ctx.filter = 'saturate(0.6) brightness(0.8)';
    else if (lutador.congelado && !lutador.tonto && lutador.paralisado % 16 < 10) ctx.filter = 'sepia(1) saturate(5) brightness(1.25)';     // dourado
    ctx.scale(lutador.lado * ficha.olhaPara * ficha.escala, ficha.escala * (ficha.acoes[acao].achatar ?? 1));
    if (lutador.naSombra) {
      // engolido pela sombra: só o contorno claro e o miolo preto
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.drawImage(silhueta(imagem, quadro, largura, alto, '#8b8a9c'), dx - centroX, dy - peY);
      ctx.drawImage(silhueta(imagem, quadro, largura, alto, '#0b0a11'), -centroX, -peY);
    } else if (cor) {
      ctx.drawImage(silhueta(imagem, quadro, largura, alto, cor), -centroX, -peY);
    } else if (lutador.trocado > 0) {
      desenharComDefeito(ctx, pronto, lutador.trocado);
    } else {
      ctx.drawImage(
        imagem,
        quadro * largura, 0, largura, alto,
        -centroX, -peY, largura, alto
      );
      if (lutador.radioativo && lutador.sangrando > 0) {      // contaminado: verde, até a doença passar
        ctx.globalAlpha = opacidade * Math.min(0.5, lutador.sangrando / 80);
        ctx.drawImage(silhueta(imagem, quadro, largura, alto, CESIO[1]), -centroX, -peY);
      }
    }
    ctx.restore();
  }
}

// Por onde ele ainda vai passar enquanto volta no tempo.
/** @param {Lutador} lutador */
function desenharFantasmas(lutador, ctx) {
  const { escala, olhaPara, acoes } = lutador.ficha;
  for (let i = 4; i > 0; i--) {
    const antes = lutador.passado[lutador.passado.length - 1 - i * 10];
    if (!antes) continue;
    const [acao, quadro] = antes.aparencia;
    const pronto = quadroPronto(lutador.ficha, acao, Math.min(quadro, acoes[acao].quadros - 1), lutador.skin);
    ctx.save();
    ctx.globalAlpha = 0.8 - i * 0.14;
    ctx.translate(Math.round(antes.x), Math.round(antes.y));
    ctx.scale(antes.lado * olhaPara * escala, escala);
    ctx.drawImage(silhueta(pronto.imagem, pronto.quadro, pronto.largura, pronto.altura, '#5cc8ff'), -pronto.centroX, -pronto.peY);
    ctx.restore();
  }
}
