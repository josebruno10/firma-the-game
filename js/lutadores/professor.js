// O que é só do Professor: a tela cheia de bugs do FlutterFlow, o Raio Desbugador, a onda do Chute Machado,
// os códigos da Forma Suprema, o SIX SEVEN e os corações da vitória. Tudo é desenhado na hora, sem imagens.

// Cores da energia, da mais escura para a mais clara.
/** @type {Record<NomeTom, string[]>} */
const TONS = {
  verde: ['#0f5a2e', '#2f9e4f', '#7be86a', '#eaffd0'],
  go: ['#0b3f86', '#1a9be6', '#5ff0f2', '#f2ffff']
};

// Os códigos que voam com a energia. Pode trocar por outros.
/** @type {Record<NomeTom, string[]>} */
const CODIGOS = {
  verde: ['fix()', '0110', '{ }', 'debug', '</>', '67', 'null', '=='],
  go: ['go func()', ':=', 'chan', '<-ch', '{ }', 'defer', '67', '[]byte', 'nil']
};

const emPar = (n) => Math.round(n / 2) * 2;      // de 2 em 2 pixels, como os bonecos

/** @param {Golpe} golpe */
const ultimoAcerto = ({ quadroAcerto, vezes = 1, aCada = 1 }) => quadroAcerto + (vezes - 1) * aCada;

// Chegou no último acerto do golpe, pegando em alguém ou não.
/** @param {Lutador} lutador */
function golpeFinal(lutador) {
  const { golpe, ficha } = lutador;
  if (golpe.letreiro) {
    luta.letreiro = { palavras: golpe.letreiro, tom: ficha.tom, meio: LARGURA / 2 + (lutador.time === 1 ? 118 : -118), passos: 0 };      // longe do nome do golpe
    tocar('sixseven');
  }
  if (golpe.onda) soltarOnda(lutador);
}

/* ==================== onda no chão e código que voa ==================== */

const PEITO = 120;                  // altura em que o código voa: passa por cima de quem abaixa

/** @param {Lutador} dono */
function soltarOnda(dono) {
  const { golpe: { onda, nome }, ficha, lado } = dono;
  luta.ondas.push({
    ...onda, dono, lado, tom: ficha.tom, andou: 0, pegou: false,
    espera: dono.ritmoDeAgora,       // enquanto o golpe ainda pode acertar, ela não sai do lugar
    x: dono.x + lado * 96, y: onda.codigo ? dono.y - PEITO : CHAO,
    golpe: { nome, dano: onda.dano * (ficha.forca ?? 1), joga: 8 }
  });
  if (onda.codigo) tocar('codigo');
}

// O golpe pegou, ou o outro desviou dele: a onda passa sem machucar.
/** @param {Lutador} dono */
function gastarOnda(dono) {
  for (const onda of luta.ondas) if (onda.dono === dono && onda.espera > 0) onda.pegou = true;
}

function moverOndas() {
  for (const onda of luta.ondas) {
    if (onda.espera > 0) { onda.espera--; continue; }
    onda.andou += onda.passo;
    onda.x += onda.lado * onda.passo * onda.dono.ficha.escala;
    if (!onda.codigo && !menosMovimento.matches) {
      luta.faiscas.push({ x: onda.x, y: CHAO - 6, cores: luta.passos % 3 ? POEIRA : TONS[onda.tom].slice(1).reverse(), vx: onda.lado * Math.random() * 4, vy: -4 - Math.random() * 4, vida: 12 + Math.random() * 8, tamanho: 6 });
    }
    if (luta.fase === 'lutando' && !onda.pegou) baterComAOnda(onda);
  }
  luta.ondas = luta.ondas.filter((onda) => onda.andou < onda.longe && !(onda.codigo && onda.pegou));
}

// A defesa segura. Da onda se escapa pulando; do código, abaixando; e a esquiva passa pelos dois.
function baterComAOnda(onda) {
  const { dono, codigo, golpe, lado } = onda;
  const alvo = rivalDe(dono);
  if (!alvo.vivo || alvo.intocavel || alvo.acao === 'esquivar') return;
  const area = { esquerda: onda.x - 32, direita: onda.x + 32, topo: onda.y - (codigo ? 22 : 46), base: onda.y + (codigo ? 16 : 0) };
  const { esquerda, direita, topo, base } = alvo.corpo;
  if (area.esquerda >= direita || area.direita <= esquerda || area.topo >= base || area.base <= topo) return;
  onda.pegou = true;
  aplicarGolpe(dono, alvo, { tipo: codigo ? 'atacar' : 'rasteira', golpe, ultimo: true, solto: true, direcao: lado, area });
}

function desenharOnda({ x, y, lado, andou, longe, espera, tom, codigo }) {
  const cores = TONS[tom];
  const forca = Math.min(1, (longe - andou) / (longe * 0.3));      // no fim, vai sumindo
  const tempo = menosMovimento.matches ? 0 : andou;
  ctx.save();
  if (codigo) {
    ctx.globalAlpha = forca;
    for (let i = 3; i > 0; i--) escreverNaTela(CODIGOS[tom][(i + Math.floor(tempo / 40)) % CODIGOS[tom].length], emPar(x - lado * (22 + i * 46)), emPar(y + 10 + Math.sin(tempo / 14 + i * 2) * 12), 32 - i * 5, cores[i === 3 ? 1 : 2]);
    for (const [folga, cor] of /** @type {[number, string][]} */ ([[34, `${cores[1]}66`], [26, `${cores[2]}aa`]])) {
      ctx.fillStyle = cor;
      ctx.beginPath();
      ctx.ellipse(emPar(x), emPar(y), folga * 1.5, folga, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    escreverNaTela(codigo, emPar(x), emPar(y) + 20, 62, cores[3]);
    ctx.restore();
    return;
  }
  const alto = (i) => Math.max(0, (70 - i * 6) * forca * (espera > 0 ? 0.5 : 1) * (0.84 + 0.16 * Math.sin(tempo / 4 + i * 1.9)));
  ctx.fillStyle = 'rgba(29, 16, 38, 0.6)';                        // a rachadura que ela deixa
  for (let i = 0; i < 9; i++) ctx.fillRect(emPar(x - lado * i * 20 - 10), CHAO + (i % 2) * 4, 20, 4);
  for (const [parte, folga, cor] of /** @type {[number, number, string][]} */ ([[1, 6, cores[0]], [1, 2, cores[1]], [0.72, 0, cores[2]], [0.4, -2, cores[3]]])) {
    ctx.fillStyle = cor;
    for (let i = 0; i < 11; i++) {                                 // a crista vem na frente e cai para trás
      const topo = emPar(alto(i) * parte + (folga > 2 ? 4 : 0));
      ctx.fillRect(emPar(x + lado * (24 - i * 10)) - 6 - folga, CHAO - topo, 12 + folga * 2, topo);
    }
  }
  ctx.restore();
}

/* ==================== Raio Desbugador ==================== */

// Sai das duas mãos, abre e atravessa a tela com código dentro. Depois de um instante, afina e some.
/** @param {Lutador} lutador */
function desenharRaio(lutador) {
  const { golpe, flecha, lado, quadro, contador, ficha } = lutador;
  const { ritmo } = ficha.acoes.especial;
  const passos = (quadro - golpe.quadroAcerto) * ritmo + contador;
  const forca = Math.min(1, (passos + 2) / 5, (5 * ritmo - passos) / (ritmo * 1.6));      // são 5 quadros com as mãos para a frente
  const comprimento = flecha * ficha.escala - 104;
  if (flecha === 0 || forca <= 0 || comprimento <= 0) return;
  const cores = TONS[ficha.tom];
  const inicio = lutador.x + lado * 104;
  const y = emPar(lutador.y - 124);
  const tempo = menosMovimento.matches ? 0 : passos;
  ctx.save();
  for (const [parte, cor, opacidade] of /** @type {[number, string, number][]} */ ([[1.5, cores[1], 0.3], [1.14, cores[0], 1], [1.02, cores[1], 1], [0.8, cores[2], 1], [0.5, cores[3], 1]])) {
    ctx.globalAlpha = opacidade;
    ctx.fillStyle = cor;
    for (let d = 0; d < comprimento; d += 12) {
      const abre = Math.min(1, 0.36 + d / 180);
      const ponta = Math.sqrt(Math.max(0, 1 - Math.max(0, (d - comprimento + 90) / 90) ** 2));
      const treme = 1 + Math.sin(d / 26 - tempo * 1.3) * 0.07 + Math.sin(d / 11 + tempo * 0.9) * 0.04;
      const meia = emPar(88 * forca * abre * ponta * treme * parte);
      if (meia > 0) ctx.fillRect(emPar(inicio + lado * d) - (lado < 0 ? 12 : 0), y - meia, 12, meia * 2);
    }
  }
  ctx.globalAlpha = 0.9 * forca;
  ctx.fillStyle = cores[0];
  ctx.font = '36px "Jersey 25", sans-serif';
  ctx.textAlign = 'center';
  for (let i = 0; i < 7; i++) {
    const d = (i * 168 + tempo * 24) % 1176;
    if (d > 110 && d < comprimento - 70) ctx.fillText(CODIGOS[ficha.tom][i], Math.round(inicio + lado * d), y + [-14, 12, 36][i % 3] * forca);
  }
  ctx.restore();
}

/* ==================== SIX SEVEN ==================== */

// Como as mãos no meme: enquanto uma palavra sobe, a outra desce.
function desenharLetreiro() {
  if (!luta.letreiro) return;
  const { palavras, tom, meio: centro, passos } = luta.letreiro;
  const cores = TONS[tom];
  const parado = menosMovimento.matches;
  const TAMANHO = 116;
  ctx.save();
  ctx.font = `${TAMANHO}px "Jersey 25", sans-serif`;
  ctx.textAlign = 'center';
  const larguras = palavras.map((palavra) => ctx.measureText(palavra).width);
  const total = larguras[0] + larguras[1] + 34;
  ctx.globalAlpha = Math.min(1, (58 - passos) / 12);
  ctx.translate(camera + centro, 188);
  const cresce = parado ? 1 : 1 + Math.max(0, 7 - passos) / 7 * 0.2;
  ctx.scale(cresce, cresce);
  ctx.lineJoin = 'round';
  palavras.forEach((palavra, i) => {
    const meio = i ? (total - larguras[1]) / 2 : (larguras[0] - total) / 2;
    const y = parado ? 0 : Math.round(Math.sin(passos / 4.5) * (i ? 13 : -13));
    ctx.fillStyle = cores[2];
    for (let k = 0; k < 9; k++) {                                  // riscos de energia saindo da palavra
      const g = (k + 0.5) / 9 * Math.PI * 2;
      const longe = 1 + (parado ? 0.2 : (passos * 0.06 + k * 0.37) % 0.5);
      ctx.fillRect(emPar(meio + Math.cos(g) * (larguras[i] / 2 + 8) * longe), emPar(y - 40 + Math.sin(g) * 66 * longe), 10, 6);
    }
    const tinta = ctx.createLinearGradient(0, y - TAMANHO * 0.62, 0, y);
    [cores[3], cores[2], cores[1]].forEach((cor, k) => tinta.addColorStop(k / 2, cor));
    for (const [grossura, cor] of /** @type {[number, string][]} */ ([[34, cores[1]], [24, '#1d1026']])) {
      ctx.lineWidth = grossura;
      ctx.strokeStyle = cor;
      ctx.strokeText(palavra, meio, y);
    }
    ctx.fillStyle = tinta;
    ctx.fillText(palavra, meio, y);
  });
  ctx.restore();
}
