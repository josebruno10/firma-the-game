// A torcida: quem da turma não está lutando assiste no fundo do cenário e comemora junto.
// O lugar de cada um fica em "turma", nas camadas de js/cenario/cenarios.js. As duas folhas têm uma linha por
// pessoa, na ordem de PERSONAGENS, e vêm de ferramentas/gerar_torcida.py.

/** @typedef {{ largura: number, altura: number, centroX: number, peY: number, pulo: number, imagem?: HTMLImageElement }} FolhaDaTorcida */
/** Medidas em pixels da imagem, como nas fichas. pulo = quanto cada um sai do chão na festa. */
/** @type {Record<'perto' | 'longe', FolhaDaTorcida>} */
const TORCIDA = {
  perto: { largura: 72, altura: 84, centroX: 36, peY: 82, pulo: 6 },
  longe: { largura: 48, altura: 56, centroX: 24, peY: 55, pulo: 4 }
};

const carregarTorcida = () => Promise.all(Object.entries(TORCIDA).map(async ([nome, folha]) => {
  folha.imagem = await carregarImagem(`img/torcida/${nome}.png`);
}));

/** A turma inteira: é quem aparece nos menus. */
const TODA_A_TURMA = PERSONAGENS.map((_, i) => i);

// Quem não está na luta, em uma ordem diferente a cada vez.
function formarTorcida() {
  const lutando = [...luta.todos, ...luta.reservas].map(({ ficha }) => ficha.pasta);
  luta.torcida = embaralhar(TODA_A_TURMA.filter((i) => !lutando.includes(PERSONAGENS[i].pasta)));
}

// Quem foi chamado para ajudar deixa o lugar vazio até voltar (-1).
const quemTorce = () => luta.torcida.map((i) => (luta.todos.some(({ visita, ficha }) => visita && ficha.pasta === PERSONAGENS[i].pasta) ? -1 : i));

/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} quem posição em PERSONAGENS
 * @param {'perto' | 'longe'} tamanho
 * @param {number} x meio dos pés, em pixels da arena
 * @param {boolean} [molha] está chovendo em cima: aparece de guarda-chuva
 * @param {boolean} [venta] e com vento: de vez em quando ele vira do avesso
 */
function desenharTorcedor(ctx, quem, tamanho, x, y, lado, agora, emFesta, molha = false, venta = false) {
  const { imagem, largura, altura, centroX, peY, pulo } = TORCIDA[tamanho];
  const relogio = agora / PASSO + quem * 37;                 // cada um no seu tempo
  const quadro = emFesta ? 4 + Math.floor(relogio / 9) % 4 : Math.floor(relogio / 28) % 4;
  const sobe = emFesta && agora ? Math.round(Math.abs(Math.sin(relogio / 7)) * pulo) * ZOOM_CENARIO : 0;
  ctx.save();
  ctx.translate(x, y - sobe);
  ctx.scale(lado * ZOOM_CENARIO, ZOOM_CENARIO);
  ctx.drawImage(imagem, quadro * largura, quem * altura, largura, altura, -centroX, -peY, largura, altura);
  if (molha) desenharGuardaChuva(ctx, quem, quadro, venta && virouDoAvesso(quem, agora));
  ctx.restore();
}

/* ==================== na chuva ==================== */

/** Clara e escura, uma dupla por pessoa. */
const CORES_DO_GUARDA_CHUVA = [['#e8587a', '#a93455'], ['#8a5be0', '#5d37a8'], ['#f0b429', '#b67d12'], ['#e5672e', '#a8431a'], ['#3f9be0', '#246aa6'],
  ['#3fae6a', '#24774a'], ['#e04848', '#9c2a32'], ['#2fb6b0', '#1c7d7c'], ['#f4ead0', '#c2b08a']];
/** Onde está a mão da frente em cada quadro da folha "perto", a partir do meio dos pés. @type {[number, number][]} */
const MAO_DO_GUARDA_CHUVA = [[11, -29], [11, -29], [11, -29], [11, -29], [13, -61], [15, -61], [20, -46], [12, -61]];
/** De cima para baixo: onde começa e quanto mede cada linha do pano. */
const PANO = [[-3, 7], [-8, 17], [-12, 25], [-15, 31], [-17, 35], [-18, 37], [-19, 39], [-19, 39]];

// O vento passa pela turma: cada um leva a rajada em uma hora, luta um pouco com o guarda-chuva e desvira.
const RAJADA = { cada: 6500, dura: 1700 };
const virouDoAvesso = (quem, agora) => (agora + quem * 2300) % RAJADA.cada < RAJADA.dura;

// Já com o tamanho e o lado de quem segura: cada medida é um pixel do desenho.
/** @param {CanvasRenderingContext2D} ctx */
function desenharGuardaChuva(ctx, quem, quadro, avesso = false) {
  const [clara, escura] = CORES_DO_GUARDA_CHUVA[quem % CORES_DO_GUARDA_CHUVA.length];
  const [mx, my] = MAO_DO_GUARDA_CHUVA[quadro];
  const meio = mx - 5;                                       // o pano cobre a cabeça, e o cabo fica na mão
  const alto = Math.min(-88, my - 28);
  const ret = (cor, x, y, w, h) => { ctx.fillStyle = cor; ctx.fillRect(x, y, w, h); };
  ret('#241a2e', mx - 1, alto + 6, 3, my - alto - 2);
  ret('#b9b4c8', mx, alto + 6, 1, my - alto - 6);
  if (!avesso) ret('#241a2e', meio, alto - 3, 1, 3);
  PANO.forEach(([x, largo], i) => {
    const y = avesso ? alto + 7 - i : alto + i;              // do avesso, abre para cima, como uma tigela
    const [frente, fundo] = avesso ? [escura, clara] : [clara, escura];
    ret('#241a2e', meio + x - 1, y, largo + 2, 1);
    ret(frente, meio + x, y, largo, 1);
    ret(fundo, meio + Math.round(x * 0.35), y, Math.max(1, Math.round(largo * 0.2)), 1);      // os gomos
    ret(fundo, meio + x + largo - Math.ceil(largo * 0.2), y, Math.ceil(largo * 0.2), 1);
  });
  if (avesso) {                                              // as varetas espetadas para fora
    for (let i = 0; i < 5; i++) ret('#241a2e', meio - 19 + i * 9 + (i > 2 ? 1 : 0), alto - 3, 1, 3);
    return;
  }
  for (let i = 0; i < 4; i++) ret('#241a2e', meio - 19 + i * 10, alto + PANO.length, 9, 1);
}
