// Finalização cômica. Depois do nocaute aparece "Finalize!", e quem venceu escolhe o final com um golpe:
//
//   soco -> decola e vira estrela        próprio -> leva o carimbo de REPROVADO
//   chute -> sai quicando como uma bola  forte   -> enche e murcha como um balão
//   especial ou agarrar -> vira galinha
//
// Só existe na última cena da luta (noModo('fecho')). O computador faz de vez em quando, quando ganha.

const PODE_FINALIZAR = 40;          // passos depois do nocaute: antes disso a pessoa ainda está apertando golpes
const ESPERA_FINALIZAR = 125;       // até quando dá

/** @type {Record<NomeDoFinal, { dura: number, texto: string }>} */
const FINALIZACOES = {
  estrela: { dura: 110, texto: 'Decolou!' },
  bola: { dura: 130, texto: 'Goooool!' },
  carimbo: { dura: 120, texto: 'Reprovado!' },
  balao: { dura: 140, texto: 'Murchou!' },
  galinha: { dura: 130, texto: 'Virou galinha!' }
};

/** @type {Record<string, NomeDoFinal>} */
const FINAL_DE_CADA_GOLPE = { soco: 'estrela', chute: 'bola', atacar: 'carimbo', forte: 'balao', especial: 'galinha', agarrar: 'galinha' };

const CORPO_DA_GALINHA = [
  '......vv........', '.....vvv........', '.....kbbk.......', '....kbbbbk......', '..aakbkbbk......', '...akbbbbk....kk', '....vkbbbk..kkbk', '....vkbbbbkkbbbk', '.....kbbbbbbbbck', '.....kbbccccbbck', '.....kbbbccbbck.', '......kbbbbbck..', '.......kkkkkk...'
];
const GALINHA = [[...CORPO_DA_GALINHA, '........a..a....', '........a..a....', '.......aa.aa....'], [...CORPO_DA_GALINHA, '.......a....a...', '......a......a..', '.....aa.....aa..']];
/** @type {HTMLCanvasElement[] | null} */
let galinhaPintada = null;

// Quem perdeu ainda pode ser finalizado agora?
const daParaFinalizar = () => luta?.fase === 'acabou' && !luta.final && luta.venceu > 0 && timeCaiu(3 - luta.venceu) && luta.decisiva && noModo('fecho')() &&
  luta.passos - luta.fim >= PODE_FINALIZAR && luta.passos < luta.saida;

/** @param {string} quem @param {string} comando */
function pedirFinal(quem, comando) {
  const lutador = luta[quem];
  if (!FINAL_DE_CADA_GOLPE[comando] || !daParaFinalizar() || lutador?.time !== luta.venceu || controladoPeloPC(lutador)) return;
  finalizar(FINAL_DE_CADA_GOLPE[comando]);
}

/** @param {NomeDoFinal} tipo */
function finalizar(tipo) {
  const [vencedor, alvo] = quemRepresenta();
  const para = alvo.x >= vencedor.x ? 1 : -1;
  luta.final = { tipo, alvo, passos: 0, para, x: alvo.x, y: CHAO, vy: 0, vx: 0 };
  luta.saida = luta.passos + FINALIZACOES[tipo].dura;
  luta.festa = 300;
  alvo.limpar();
  alvo.y = CHAO;
  alvo.mudarAcao('dano', true);
  alvo.quadro = Math.min(2, alvo.ficha.acoes.dano.quadros - 1);
  $('aviso').textContent = '';
  legendar();
}

// Roda a cada passo depois do fim da luta.
function cuidarDoFinal() {
  const passou = luta.passos - luta.fim;
  if (!luta.final) {
    if (!daParaFinalizar()) return;
    const pessoa = luta.todos.some((lutador) => lutador.time === luta.venceu && !lutador.visita && !controladoPeloPC(lutador));
    if (pessoa && passou === PODE_FINALIZAR + 4) { $('aviso').textContent = 'Finalize!'; luta.saida = luta.fim + ESPERA_FINALIZAR; }
    else if (!pessoa && passou === PODE_FINALIZAR + 20 && Math.random() < 0.35) finalizar(/** @type {NomeDoFinal[]} */ (Object.keys(FINALIZACOES))[Math.floor(Math.random() * 5)]);
    return;
  }
  moverFinal(luta.final);
}

const nuvemDePo = (x, y) => {
  for (let i = 0; i < 26; i++) luta.faiscas.push({ x: x - 50 + Math.random() * 100, y: y - Math.random() * 150, cores: ['#ffffff', '#d7d3e0', '#8b8a9c'], vx: -3 + Math.random() * 6, vy: -3 + Math.random() * 3, peso: 0, vida: 18 + Math.random() * 16, tamanho: 10 });
};

/** @param {Final} f */
function moverFinal(f) {
  const p = ++f.passos;
  const { texto } = FINALIZACOES[f.tipo];
  if (f.tipo === 'estrela') {
    if (p === 12) { tocar('decolar'); baque(f.x); }
    if (p > 12) { f.x += f.para * 5; f.y -= 11; }
    if (p === 66) { tocar('brilho'); $('aviso').textContent = texto; }
  } else if (f.tipo === 'bola') {
    if (p === 1) { tocar('chute'); f.vx = f.para * 15; f.vy = -13; }
    f.vy += 0.75;
    f.x += f.vx;
    f.y += f.vy;
    if (f.y > CHAO) { f.y = CHAO; f.vy = -12.5; tocar('quica'); }
    const [a, b] = [camera + 60, camera + LARGURA - 60];
    if (p < 85 && (f.x < a || f.x > b)) { f.x = Math.max(a, Math.min(b, f.x)); f.vx *= -1; tocar('quica'); }
    if (p === 85) { tocar('apito'); $('aviso').textContent = texto; }
  } else if (f.tipo === 'carimbo') {
    if (p === 30) { baque(f.x); tocar('nocaute'); if (!menosMovimento.matches) luta.tremor = 20; $('aviso').textContent = texto; }
  } else if (f.tipo === 'balao') {
    if (p === 2) tocar('encher');
    if (p === 46) { tocar('murchar'); f.vx = f.para * 7; }
    if (p > 46 && p < 112) {
      f.x += Math.cos((p - 46) / 7) * 13 * f.para;
      f.y = CHAO - 60 - Math.abs(Math.sin((p - 46) / 11)) * 250 * (1 - (p - 46) / 90);
      f.x = Math.max(camera + 80, Math.min(camera + LARGURA - 80, f.x));
      if (p % 3 === 0) luta.faiscas.push({ x: f.x, y: f.y, cores: ['#ffffff', '#d7d3e0', '#8b8a9c'], vx: -2 + Math.random() * 4, vy: 2, vida: 14, tamanho: 6 });
    }
    if (p >= 112) f.y = Math.min(CHAO, f.y + 12);
    if (p === 112) $('aviso').textContent = texto;
  } else {
    if (p === 14) { nuvemDePo(f.x, f.y); tocar('trocar'); }
    if (p === 34 || p === 84) tocar('galinha');
    if (p === 36) $('aviso').textContent = texto;
    if (p > 50) f.x += f.para * 1.1;
  }
}

/* ==================== desenho ==================== */

const TAMANHO_DA_GALINHA = 6;

// Desenha quem está sendo finalizado no lugar do desenho comum dele.
function desenharFinalizado() {
  const { tipo, alvo, passos: p, x, y, para } = luta.final;
  let [giro, largo, alto, pe] = [0, 1, 1, 0];
  if (tipo === 'estrela') {
    if (p > 66) { desenharBrilho(x, y, p - 66); return; }
    const some = p > 12 ? 1 - (p - 12) / 58 : 1;
    [giro, largo, alto, pe] = [p > 12 ? (p - 12) * 0.32 * para : 0, some, p <= 12 ? 1 - p / 24 : some, p > 12 ? 90 : 0];
  } else if (tipo === 'bola') [giro, largo, alto, pe] = [p * 0.3 * Math.sign(luta.final.vx || para), 0.8, 0.8, 76];
  else if (tipo === 'carimbo') [largo, alto] = p < 30 ? [1, 1] : [1.5, 0.14];
  else if (tipo === 'balao') {
    const cheio = p < 46 ? 1 + Math.sin(Math.min(1, p / 40) * Math.PI / 2) * 0.75 + (p % 14 < 5 ? 0.06 : 0) : Math.max(0.42, 1.75 - (p - 46) / 48);
    [giro, largo, alto, pe] = [p > 46 && p < 112 ? (p - 46) * 0.28 : 0, cheio, p < 46 ? 1 + (cheio - 1) * 0.35 : cheio * 0.9, p > 46 && p < 112 ? 60 : 0];
  } else if (p >= 14) { desenharGalinha(x, y, p, para); return; }
  ctx.save();
  ctx.translate(x, y - pe * alto);
  ctx.rotate(giro);
  ctx.scale(largo, alto);
  ctx.translate(-alvo.x, -(alvo.y - pe));
  desenharLutador(alvo, ctx);
  ctx.restore();
  if (tipo === 'carimbo') desenharCarimbo(x, p);
}

function desenharBrilho(x, y, p) {
  const abre = Math.round(Math.sin(Math.min(1, p / 26) * Math.PI) * 30 / 2) * 2;
  const [px, py] = [Math.max(camera + 60, Math.min(camera + LARGURA - 60, x)), Math.max(150, y)];
  for (const [cor, folga] of /** @type {[string, number][]} */ ([['#ffc13b', 4], ['#ffffff', 0]])) {
    ctx.fillStyle = cor;
    ctx.fillRect(px - abre - folga, py - 2 - folga, abre * 2 + folga * 2, 4 + folga * 2);
    ctx.fillRect(px - 2 - folga, py - abre - folga, 4 + folga * 2, abre * 2 + folga * 2);
  }
}

// Um carimbo gigante cai, fica um instante e volta para cima. Embaixo sobra o papel que era a pessoa.
function desenharCarimbo(x, p) {
  const alto = p < 20 ? -500 + p * 6 : p < 30 ? -380 + (p - 20) * 38 : p < 58 ? 0 : -(p - 58) * 16;
  const y = CHAO + alto;
  if (p > 58) {
    ctx.save();
    ctx.translate(x, CHAO - 44);
    ctx.rotate(-0.12);
    ctx.font = '62px "Jersey 25", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 12;
    ctx.strokeStyle = '#ffffff';
    ctx.fillStyle = '#c9303f';
    ctx.strokeText('REPROVADO', 0, 0);
    ctx.fillText('REPROVADO', 0, 0);
    ctx.restore();
  }
  if (y < -40) return;
  for (const [cor, dx, cima, w, h] of /** @type {[string, number, number, number, number][]} */ ([
    ['#1d1026', -104, 66, 208, 66], ['#8f1f2e', -98, 60, 196, 18], ['#c98a4a', -98, 42, 196, 0], ['#8a5430', -98, 42, 196, 36],
    ['#1d1026', -34, 196, 68, 136], ['#c98a4a', -28, 190, 56, 128], ['#8a5430', 10, 190, 18, 128], ['#1d1026', -48, 262, 96, 74], ['#c98a4a', -42, 256, 84, 62], ['#e6b06a', -34, 248, 26, 14]
  ])) { ctx.fillStyle = cor; ctx.fillRect(Math.round(x) + dx, Math.round(y) - cima, w, h); }
}

function desenharGalinha(x, y, p, para) {
  galinhaPintada ??= GALINHA.map(pintarLetras);
  const imagem = galinhaPintada[p > 50 ? Math.floor(p / 8) % 2 : 0];
  const [w, h] = [imagem.width * TAMANHO_DA_GALINHA, imagem.height * TAMANHO_DA_GALINHA];
  const pulo = p < 26 ? Math.sin((p - 14) / 12 * Math.PI) * 26 : 0;
  ctx.fillStyle = 'rgb(29 16 38 / 0.45)';
  ctx.fillRect(Math.round(x) - 40, CHAO - 3, 80, 8);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y - pulo));
  ctx.scale(-para, 1);              // o desenho olha para a esquerda
  ctx.drawImage(imagem, -w / 2, -h + 6, w, h);
  ctx.restore();
}
