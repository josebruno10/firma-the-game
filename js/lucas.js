// O que é só do Lucas: os 666 da Rajada de binlada, o sumiço do Te peguei!!, a doença da Seringa césio 137 e os
// 20 segundos de gigachad.

const VERMELHO_DO_666 = '#ff4b3e';
const CESIO = ['#d8ffc8', '#4fe05a', '#1c7a2c'];
const DOURADO_DO_CHAD = '#ffd75e';
const CLARAO = 12;                  // passos que a tela fica clara quando ele some

/* ==================== Rajada de binlada ==================== */

// Um 666 por soco, espalhados na frente dele.
/** @param {Lutador} lutador */
function contarSocos(lutador) {
  const { golpe, quadro, contador, x, y, lado } = lutador;
  if (!golpe?.numero || contador !== 0 || quadro < golpe.quadroAcerto || quadro > ultimoAcerto(golpe)) return;
  const vez = quadro - golpe.quadroAcerto;
  luta.numeros.push({
    texto: golpe.numero, cor: vez % 2 ? '#ffffff' : VERMELHO_DO_666, vida: 40, tamanho: 44 + (vez * 5) % 4 * 9,
    x: x + lado * (30 + (vez * 97) % 250), y: y - 70 - (vez * 71) % 170
  });
}

/* ==================== Te peguei!! ==================== */

// A tela pisca uma vez só, e bem de leve para quem pediu menos movimento.
function piscarTela() {
  luta.clarao = CLARAO;
  tocar('sumir');
}

function desenharClarao() {
  if (luta.clarao <= 0) return;
  ctx.fillStyle = `rgba(255, 255, 255, ${luta.clarao / CLARAO * (menosMovimento.matches ? 0.2 : 0.75)})`;
  ctx.fillRect(camera - 20, -20, LARGURA + 40, ALTURA + 40);
}

/* ==================== Seringa césio 137 ==================== */

// O outro fica verde e perde vida aos poucos. A mensagem e a explicação são da ficha dele.
/** @param {Lutador} atacante @param {Lutador} alvo */
function contaminar(atacante, alvo) {
  alvo.radioativo = true;
  escrever(atacante, atacante.golpe.nome);
  luta.letreiro = { palavras: ['SE', 'FODEU'], tom: 'verde', meio: LARGURA / 2 + (atacante.time === 1 ? 170 : -170), passos: 0 };
  luta.numeros.push({ texto: 'Agora você vai ficar verde\nde tanta doença!', cor: CESIO[0], x: atacante.x, y: atacante.y - 200, vida: 130, sobe: 0.15, tamanho: 40 });
  tocar('veneno');
}

// De noite, quem está contaminado brilha e ilumina o lugar em volta. Vai apagando com a doença.
/** @param {Lutador} lutador */
function brilharNoEscuro({ x, y, radioativo, sangrando }) {
  if (!radioativo || sangrando <= 0 || !luta.clima.has('noite')) return;
  const forca = Math.min(1, sangrando / 90) * (menosMovimento.matches ? 0.85 : 0.85 + Math.sin(relogioDoCenario / 130) * 0.12);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const [meio, raio, alto, quanto] of [[y - 80, 260, 1, 0.55], [y + 8, 230, 0.22, 0.6]]) {      // em volta do corpo e no chão
    ctx.save();
    ctx.translate(emPar(x), meio);
    ctx.scale(1, alto);
    const luz = ctx.createRadialGradient(0, 0, 8, 0, 0, raio);
    luz.addColorStop(0, `rgb(120 255 120 / ${quanto * forca})`);
    luz.addColorStop(0.4, `rgb(60 220 90 / ${quanto * 0.45 * forca})`);
    luz.addColorStop(1, 'rgb(20 160 60 / 0)');
    ctx.fillStyle = luz;
    ctx.fillRect(-raio, -raio, raio * 2, raio * 2);
    ctx.restore();
  }
  ctx.restore();
}

/* ==================== modo gigachad ==================== */

/** @param {Lutador} lutador */
function virarChad(lutador) {
  escrever(lutador, 'Modo gigachad!');
  if (!menosMovimento.matches) luta.tremor = 8;
}

// Quanto falta para o óculos voltar, em cima da cabeça.
/** @param {Lutador} lutador */
function desenharTempoDoModo({ x, y, ficha, modo, vivo, derrubado, preso }) {
  if (!ficha.dura || modo <= 0 || !vivo || derrubado || preso) return;
  const [esquerda, alto] = [emPar(x) - 34, emPar(y) - 226];
  ctx.fillStyle = '#1d1026';
  ctx.fillRect(esquerda - 4, alto - 4, 76, 14);
  ctx.fillStyle = DOURADO_DO_CHAD;
  ctx.fillRect(esquerda, alto, emPar(68 * modo / ficha.dura), 6);
}

// O que aparece quando alguém bate nele: o chute é o ponto fraco, e de gigachad quase nada mais machuca.
/** @param {Lutador} atacante @param {Lutador} alvo @param {Golpe} golpe */
function avisarResistencia(atacante, alvo, golpe) {
  const { resiste, fraqueza } = alvo.ficha;
  if (golpe.chute && fraqueza > 1) escrever(atacante, 'Ponto fraco!');
  else if (!golpe.chute && resiste) {
    luta.numeros.push({ texto: 'absorveu', cor: DOURADO_DO_CHAD, x: alvo.x, y: alvo.y - 236, vida: 34, tamanho: 38 });
    tocar('absorver');
  }
}
