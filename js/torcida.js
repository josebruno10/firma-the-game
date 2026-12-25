// A torcida: quem da turma não está lutando assiste no fundo do cenário e comemora junto.
// O lugar de cada um fica em "turma", nas camadas de js/cenarios.js. As duas folhas têm uma linha por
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
 */
function desenharTorcedor(ctx, quem, tamanho, x, y, lado, agora, emFesta) {
  const { imagem, largura, altura, centroX, peY, pulo } = TORCIDA[tamanho];
  const relogio = agora / PASSO + quem * 37;                 // cada um no seu tempo
  const quadro = emFesta ? 4 + Math.floor(relogio / 9) % 4 : Math.floor(relogio / 28) % 4;
  const sobe = emFesta && agora ? Math.round(Math.abs(Math.sin(relogio / 7)) * pulo) * ZOOM_CENARIO : 0;
  ctx.save();
  ctx.translate(x, y - sobe);
  ctx.scale(lado * ZOOM_CENARIO, ZOOM_CENARIO);
  ctx.drawImage(imagem, quadro * largura, quem * altura, largura, altura, -centroX, -peY, largura, altura);
  ctx.restore();
}
