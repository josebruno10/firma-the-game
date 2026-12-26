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
