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
    luta.letreiro = { palavras: golpe.letreiro, tom: ficha.tom, meio: LARGURA / 2 + (lutador === luta.j1 ? 118 : -118), passos: 0 };      // longe do nome do golpe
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
  const alvo = dono === luta.j1 ? luta.j2 : luta.j1;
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

/* ==================== os bugs do FlutterFlow ==================== */

const ROXO_DO_APP = '#4b39ef';

// Quanto da tela já quebrou, de 0 a 1, e o que o raio já consertou.
function verBugs() {
  const lutador = [luta.j1, luta.j2].find((l) => l.golpe?.bugs);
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

/* ==================== Forma Suprema ==================== */

// O raio tirou os bugs dele também: daqui em diante, tudo roda em Go.
/** @param {Lutador} lutador */
function anunciarForma(lutador) {
  const { nome, grito } = lutador.ficha.forma;
  escrever(lutador, nome);
  luta.numeros.push({ texto: grito, cor: TONS.go[3], x: lutador.x, y: lutador.y - 200, vida: 120, sobe: 0.2, tamanho: 44 });
  tocar('forma');
  if (menosMovimento.matches) return;
  luta.tremor = 10;
  for (let i = 0; i < 16; i++) soltarSimbolo(lutador, Math.cos(i / 8 * Math.PI) * 6, Math.sin(i / 8 * Math.PI) * 5 - 1, 90);
}

function soltarSimbolo({ x, y, ficha }, vx, vy, altura) {
  const codigos = CODIGOS[ficha.tom];
  luta.simbolos.push({
    texto: codigos[Math.floor(Math.random() * codigos.length)], cor: Math.random() < 0.4 ? TONS.verde[2] : TONS.go[Math.random() < 0.5 ? 1 : 2],
    x, y: y - altura, vx, vy, vida: 46, tamanho: 20 + Math.floor(Math.random() * 3) * 5
  });
}

// Em Go, códigos sobem dos dois lados do corpo o tempo todo, por trás dele.
/** @param {Lutador} lutador */
function soltarSimbolos(lutador) {
  if (!lutador.ficha.forma || !lutador.vivo || lutador.perdeu || lutador.preso || menosMovimento.matches || luta.passos % 11) return;
  const lado = Math.random() < 0.5 ? -1 : 1;
  soltarSimbolo({ ...lutador, x: lutador.x + lado * (42 + Math.random() * 44) }, 0, -1.6, 10 + Math.random() * 120);
}

function moverSimbolos() {
  for (const s of luta.simbolos) { s.x += s.vx; s.y += s.vy; s.vx *= 0.95; s.vida--; }
  luta.simbolos = luta.simbolos.filter((s) => s.vida > 0);
  if (luta.letreiro && ++luta.letreiro.passos > 58) luta.letreiro = null;
}

function desenharSimbolo({ texto, cor, x, y, vida, tamanho }) {
  ctx.globalAlpha = Math.min(1, vida / 16);
  escreverNaTela(texto, emPar(x), emPar(y), tamanho, cor);
  ctx.globalAlpha = 1;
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

/* ==================== corações da vitória ==================== */

const DESENHO_DO_CORACAO = ['.XX..XX.', 'XooXXXXX', 'XoXXXXXX', 'XXXXXXXX', '.XXXXXX.', '..XXXX..', '...XX...'];
const CORES_DO_CORACAO = ['#e03a5a', '#ff7d9c', '#d8303f'];
/** @type {Map<string, HTMLCanvasElement>} */
const coracoesProntos = new Map();

// O coração em pixel, com contorno escuro. Cada cor é pintada uma vez só.
function coracaoDe(cor) {
  if (!coracoesProntos.has(cor)) {
    const folha = Object.assign(document.createElement('canvas'), { width: 10, height: 9 });
    const c = folha.getContext('2d');
    const pintar = (tinta, folga) => DESENHO_DO_CORACAO.forEach((linha, y) => [...linha].forEach((ponto, x) => {
      if (ponto === '.') return;
      c.fillStyle = tinta ?? (ponto === 'o' ? '#ffffff' : cor);
      c.fillRect(x + 1 - folga, y + 1, 1 + folga * 2, 1);
      if (folga) c.fillRect(x + 1, y, 1, 3);
    }));
    pintar('#1d1026', 1);
    pintar(null, 0);
    coracoesProntos.set(cor, folha);
  }
  return coracoesProntos.get(cor);
}

// Joga corações para um lado e para o outro, no ritmo do desenho. Tem para todo mundo, até para quem perdeu.
/** @param {Lutador} lutador */
function jogarCoracoes(lutador) {
  if (lutador.acao !== 'vitoria' || !lutador.ficha.coracoes) return;
  for (const c of luta.coracoes) {
    c.vida--;
    c.x += c.vx + Math.sin(c.vida / 9 + c.fase) * 1.3;
    c.y += c.vy;
    c.vy += 0.075;
    c.tamanho += c.cresce;
  }
  luta.coracoes = luta.coracoes.filter((c) => c.vida > 0 && c.y < ALTURA + 60);
  if (lutador.contador !== 0 || (lutador.quadro !== 2 && lutador.quadro !== 6)) return;
  const para = lutador.lado * (lutador.quadro === 2 ? 1 : -1);
  if (++lutador.comemorando <= 6) tocar('coracao');
  for (let i = 0; i < (menosMovimento.matches ? 2 : 9); i++) {
    luta.coracoes.push({
      x: lutador.x + para * 66, y: lutador.y - 158, vx: para * (1.5 + Math.random() * 8), vy: -2.5 - Math.random() * 5.5, fase: Math.random() * 6, vida: 140,
      tamanho: 3 + Math.floor(Math.random() * 3), cresce: Math.random() < 0.25 ? 0.05 : 0, cor: CORES_DO_CORACAO[i % 3]
    });
  }
}

function desenharCoracao({ x, y, vida, tamanho, cor }) {
  const [largura, alto] = [emPar(tamanho * 10), emPar(tamanho * 9)];
  ctx.globalAlpha = Math.min(1, vida / 20);
  ctx.drawImage(coracaoDe(cor), emPar(x - largura / 2), emPar(y - alto / 2), largura, alto);
  ctx.globalAlpha = 1;
}
