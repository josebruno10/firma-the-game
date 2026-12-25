// O que o Vitor faz com CSS: o quadrado que sai quicando, as formas do Mr. Css, a div centralizada
// e as setas da comemoração. Tudo aqui é desenhado na hora, sem imagens.

const LENTIDAO_CSS = 0.55;          // multiplica a velocidade de quem está constrangido
const CAIXA = { lado: 170, vida: 360, espera: 55, peso: 0.5 };      // espera = passos até poder acertar de novo

// Nome e cor de cada quadrado, sorteados. Pode trocar os nomes.
const CLASSES = [
  { classe: '.quadrado1', cor: '#8a63e0' },
  { classe: '.quadradoazul', cor: '#3d86dd' },
  { classe: '.quadradoverde', cor: '#2f9e4f' },
  { classe: '.quadradolaranja', cor: '#e07a30' },
  { classe: '.quadradorosa', cor: '#d64f8e' }
];

// Uma forma com a classe escrita, como na ferramenta de inspecionar do navegador.
function desenharForma({ classe, cor, redondo = false }, x, y, largura, altura, letra = 24) {
  const contorno = () => {
    ctx.beginPath();
    if (redondo) ctx.ellipse(0, 0, largura / 2, altura / 2, 0, 0, Math.PI * 2);
    else ctx.rect(-largura / 2, -altura / 2, largura, altura);
  };
  ctx.save();
  ctx.translate(Math.round(x / 2) * 2, Math.round(y / 2) * 2);
  contorno();
  ctx.fillStyle = `${cor}c8`;       // um pouco transparente, para não esconder ninguém
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#1d1026';
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ffffff';
  ctx.setLineDash([12, 8]);
  ctx.stroke();
  ctx.setLineDash([]);
  if (letra) {
    ctx.font = `${letra}px "Jersey 25", sans-serif`;
    const cabe = Math.min(letra, letra * (largura * (redondo ? 0.86 : 1) - 22) / ctx.measureText(classe).width);      // nome comprido diminui
    escreverNaTela(classe, 0, cabe / 3, cabe, '#ffffff');
  }
  ctx.restore();
}

// Texto centralizado com contorno escuro.
function escreverNaTela(texto, x, y, tamanho, cor) {
  ctx.font = `${tamanho}px "Jersey 25", sans-serif`;
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = tamanho / 4.5;
  ctx.strokeStyle = '#1d1026';
  ctx.strokeText(texto, x, y);
  ctx.fillStyle = cor;
  ctx.fillText(texto, x, y);
}

/* ==================== display flex ==================== */

/** @param {Lutador} lutador */
function ligarFlex(lutador, passos) {
  lutador.flex = passos;
  escrever(lutador, 'display: flex');
}

// O quadrado nasce por cima de quem jogou. Só existe um por vez.
/** @param {Lutador} dono */
function soltarCaixa(dono) {
  luta.caixas = luta.caixas.filter((c) => c.dono !== dono);
  luta.caixas.push({
    ...sortear(CLASSES), dono, golpe: dono.golpe,
    x: dono.x + dono.lado * 70, y: dono.y - 250, vx: dono.lado * (5 + acaso() * 4), vy: -5,
    vida: CAIXA.vida, espera: 0, amassa: 0
  });
}

// Quica no chão, nas bordas da tela e no teto, cada vez para um lado e com uma força.
function moverCaixas() {
  const meia = CAIXA.lado / 2;
  for (const caixa of luta.caixas) {
    caixa.vida--;
    if (caixa.dono.flex === 0) caixa.vida = Math.min(caixa.vida, 20);      // o flex ou a luta acabou
    if (caixa.espera > 0) caixa.espera--;
    caixa.amassa *= 0.86;
    caixa.vy += CAIXA.peso * mundo.gravidade / GRAVIDADE;
    caixa.x += caixa.vx;
    caixa.y += caixa.vy;
    if (caixa.y > CHAO - meia) {
      caixa.y = CHAO - meia;
      caixa.vy = -8 - acaso() * 8;
      caixa.vx = Math.sign(caixa.vx) * (acaso() < 0.3 ? -1 : 1) * (3 + acaso() * 6.5);
      caixa.amassa = 1;
      tocar('quica');
    }
    const [esquerda, direita] = [camera + meia, camera + LARGURA - meia];
    if ((caixa.x < esquerda && caixa.vx < 0) || (caixa.x > direita && caixa.vx > 0)) { caixa.vx *= -1; tocar('quica'); }
    caixa.x = Math.max(esquerda, Math.min(direita, caixa.x));
    if (caixa.y < meia + 70 && caixa.vy < 0) caixa.vy *= -0.5;
    if (luta.fase === 'lutando') baterComACaixa(caixa);
  }
  luta.caixas = luta.caixas.filter((c) => c.vida > 0);
}

// Acerta só o adversário. A defesa segura, e a esquiva e o pulo passam.
function baterComACaixa(caixa) {
  const { dono } = caixa;
  const alvo = rivalDe(dono);
  const meia = CAIXA.lado / 2 - 6;                        // a pontinha não conta
  const { esquerda, direita, topo, base } = alvo.corpo;
  const encostou = caixa.x - meia < direita && caixa.x + meia > esquerda && caixa.y - meia < base && caixa.y + meia > topo;
  if (!encostou || caixa.espera > 0 || !alvo.vivo || alvo.intocavel || alvo.acao === 'esquivar') return;
  caixa.espera = CAIXA.espera;
  const direcao = Math.sign(caixa.vx);
  aplicarGolpe(dono, alvo, {
    tipo: 'atacar', golpe: caixa.golpe, ultimo: true, solto: true, direcao: direcao < 0 ? -1 : 1,
    area: { esquerda: caixa.x - meia, direita: caixa.x + meia, topo: caixa.y - meia, base: caixa.y + meia }
  });
  caixa.vx = -direcao * (3 + acaso() * 3);
  caixa.vy = -9 - acaso() * 4;
  caixa.amassa = 1;
}

function desenharCaixa(caixa) {
  const { x, y, vida, amassa } = caixa;
  const mola = menosMovimento.matches ? 0 : amassa * 0.22;
  const cresce = Math.min(1, (CAIXA.vida - vida + 2) / 8, vida / 10);
  const [largura, altura] = [CAIXA.lado * cresce * (1 + mola), CAIXA.lado * cresce * (1 - mola)];
  desenharForma(caixa, x, y + (CAIXA.lado * cresce - altura) / 2, largura, altura, cresce < 1 ? 0 : 30);
}

// Embaixo dos pés: o que está ligado e quanto tempo falta.
/** @param {Lutador} lutador */
function desenharEtiqueta({ x, flex, maximo, ficha, vivo }) {
  if ((flex === 0 && maximo === 0) || !vivo) return;
  const [texto, cor, parte] = maximo > 0
    ? ['!important', '#ffc13b', maximo / ficha.golpes.especial.constrange]
    : ['display: flex', '#cbb6ff', flex / ficha.golpes.atacar.versoes[0].liga];
  const meio = Math.max(camera + 70, Math.min(camera + LARGURA - 70, x));
  ctx.save();
  escreverNaTela(texto, Math.round(meio), CHAO + 34, 26, cor);
  ctx.fillStyle = '#1d1026';
  ctx.fillRect(meio - 56, CHAO + 40, 112, 10);
  ctx.fillStyle = cor;
  ctx.fillRect(meio - 53, CHAO + 43, 106 * parte, 4);
  ctx.restore();
}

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
