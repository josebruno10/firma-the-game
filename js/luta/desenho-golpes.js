// Desenho do que sai dos golpes: projéteis, flecha, sono e tontura.

// Um quadro do desenho de PROJETEIS, com o meio em x, y.
/** @param {Projetil} projetil */
function desenharQuadro({ imagem, quadros }, quadro, x, y, escala, lado = 1) {
  const largura = imagem.width / quadros;
  ctx.save();
  ctx.translate(Math.round(x / 2) * 2, Math.round(y / 2) * 2);
  ctx.scale(lado * escala, escala);
  ctx.drawImage(imagem, (quadro % quadros) * largura, 0, largura, imagem.height, -largura / 2, -imagem.height / 2, largura, imagem.height);
  ctx.restore();
}

// Golpe que sai voando com desenho próprio. Some quando acerta ou quando chega ao alcance.
/** @param {Lutador} lutador */
function desenharProjetil(lutador) {
  const { golpe, flecha, lado, jaAcertou } = lutador;
  const { escala, peY } = lutador.ficha;
  if (flecha === 0 || (jaAcertou && !golpe.atravessa) || flecha >= golpe.alcance) return;
  const projetil = PROJETEIS[golpe.projetil];
  const x = lutador.x + lado * (flecha - golpe.voa) * escala;
  const y = lutador.y - (peY - (golpe.topo + golpe.base) / 2) * escala;
  if (projetil.reto) { desenharQuadro(projetil, flecha * 2 > golpe.alcance ? 1 : 0, x, y, 1); return; }
  for (let i = projetil.rastro ?? 0; i >= 0; i--) {              // as cópias de trás são menores e ficam no chão
    const tam = 1 - i * 0.13;
    if (i === 0 || i * 34 < flecha - 30) desenharQuadro(projetil, Math.floor(flecha / 22) + i, x - lado * i * 68, y + projetil.imagem.height * (1 - tam), escala * tam, lado);
  }
}

// Letrinhas subindo de quem está dormindo.
/** @param {Lutador} lutador */
function desenharSono(lutador) {
  if (!lutador.congelado || !lutador.dormindo) return;
  for (let i = 0; i < 2; i++) {
    const sobe = ((lutador.paralisado + i * 24) % 48) / 48;     // de 1 a 0
    ctx.globalAlpha = Math.min(1, sobe * 2);
    desenharQuadro(PROJETEIS.sono, i, lutador.x - lutador.lado * (16 + (1 - sobe) * 34), lutador.y - 150 - (1 - sobe) * 70, 0.8 + (1 - sobe) * 0.5);
  }
  ctx.globalAlpha = 1;
}

// Estrelas girando em volta da cabeça de quem teve a defesa quebrada.
/** @param {Lutador} lutador */
function desenharTontura(lutador) {
  if (!lutador.congelado || !lutador.tonto) return;
  for (let i = 0; i < 3; i++) {
    const giro = menosMovimento.matches ? i * 2.1 : lutador.paralisado / 6 + i * 2.1;
    const x = Math.round((lutador.x - lutador.lado * 14 + Math.cos(giro) * 40) / 2) * 2;
    const y = Math.round((lutador.y - 196 + Math.sin(giro) * 10) / 2) * 2;
    for (const [cor, folga] of /** @type {[string, number][]} */ ([['#1d1026', 2], ['#ffc13b', 0]])) {
      ctx.fillStyle = cor;
      ctx.fillRect(x - 10 - folga, y - 2 - folga, 20 + folga * 2, 4 + folga * 2);
      ctx.fillRect(x - 2 - folga, y - 10 - folga, 4 + folga * 2, 20 + folga * 2);
      ctx.fillRect(x - 5 - folga, y - 5 - folga, 10 + folga * 2, 10 + folga * 2);
    }
  }
}

// Flecha do especial: um feixe de luz sai da mão, vai até a ponta e afina com o tempo.
/** @param {Lutador} lutador */
function desenharFlecha(lutador) {
  const { golpe, flecha, lado } = lutador;
  const { escala, peY, acoes } = lutador.ficha;
  const SAIDA = 50;                   // onde fica o arco, em pixels da imagem
  if (!golpe?.voa || flecha <= SAIDA) return;
  const par = (n) => Math.round(n / 2) * 2;
  const y = par(lutador.y - (peY - (golpe.topo + golpe.base) / 2) * escala);
  const inicio = lutador.x + lado * SAIDA * escala;
  const comprimento = (flecha - SAIDA) * escala;
  const forca = 1 - (lutador.quadro - golpe.quadroAcerto) / (acoes.especial.quadros - golpe.quadroAcerto);
  const faixa = (de, tamanho, altura, cor) => {
    ctx.fillStyle = cor;
    ctx.fillRect(par(inicio + lado * de - (lado < 0 ? tamanho : 0)), y - par(altura / 2), par(tamanho), par(altura));
  };
  const ponta = Math.min(1, comprimento / 160) * (lutador.jaAcertou ? forca * 0.6 : 1);      // some depois de acertar, para não cobrir o outro
  // rastro de fogo: degraus que afinam para trás e tremem um pouco
  for (let i = 0; i < 9; i++) {
    const treme = menosMovimento.matches ? 0 : Math.sin(flecha / 9 + i * 2.1) * 5;
    const parte = comprimento * (1 - i * 0.085);
    faixa(comprimento - parte, parte, (18 + i * 5.5 + treme) * forca, i < 3 ? 'rgba(185, 90, 28, 0.3)' : 'rgba(242, 162, 50, 0.16)');
  }
  faixa(0, comprimento, 26 * forca, 'rgba(255, 214, 102, 0.6)');
  faixa(0, comprimento, 12 * forca + 2, '#fff0a8');
  faixa(comprimento * 0.25, comprimento * 0.75, 6 * forca, '#ffffff');
  // a ponta: flecha grande, com as abas para trás
  for (const [folga, cor] of /** @type {[number, string][]} */ ([[6, '#5a2f12'], [0, OURO[1]], [-9, OURO[0]]])) {
    for (let i = 0; i < 12; i++) {
      const alto = (54 - i * 4.6) * ponta + folga * 2 * ponta;
      const recuo = i < 3 ? (3 - i) * 6 * ponta : 0;       // abas
      if (alto > 0) faixa(comprimento - 22 + i * 5 - recuo - (folga > 0 ? 4 : 0), 6 + recuo + (folga > 0 ? 8 : 0), alto, cor);
    }
  }
}
