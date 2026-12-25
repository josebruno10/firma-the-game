// Botões na tela, para jogar no celular. Eles entram no jogo pelo mesmo caminho do
// controle (apertouNoControle e manterApertado), então as regras da luta são as mesmas.
// Aparecem quando alguém toca na tela e somem quando alguém usa o teclado ou o controle.

/** O que cada dedo está apertando. @type {Map<number, string[]>} */
const dedos = new Map();
const NOMES_DO_TOQUE = {
  soco: 'Soco', chute: 'Chute', atacar: 'Próprio', forte: 'Forte',
  especial: 'Especial', defender: 'Defender', esquivar: 'Esquivar'
};

const noToque = () => document.documentElement.classList.contains('toque');

function mostrarToque(ligado) {
  if (noToque() === ligado) return;
  document.documentElement.classList.toggle('toque', ligado);
  soltarDedos();
  mostrarControles();
}

// Quem joga na tela ocupa o lugar de quem jogaria no teclado.
const donoDoToque = () => donoDaTecla('j1');

/* ==================== durante a luta ==================== */

// O direcional vale pela direção do dedo a partir do centro, mesmo fora do círculo.
function direcoesDoDedo({ clientX, clientY }) {
  const { left, top, width } = $('direcional').getBoundingClientRect();
  const x = clientX - left - width / 2;
  const y = clientY - top - width / 2;
  const distancia = Math.hypot(x, y);
  if (distancia < width * 0.12) return [];
  const direcoes = [];
  if (Math.abs(x) > distancia * 0.4) direcoes.push(x < 0 ? 'esquerda' : 'direita');
  if (Math.abs(y) > distancia * 0.5) direcoes.push(y < 0 ? 'cima' : 'baixo');
  return direcoes;
}

// O dedo pode escorregar de um botão para outro sem sair da tela.
function comandosDoDedo(evento, comecouNoDirecional) {
  if (comecouNoDirecional) return direcoesDoDedo(evento);
  const botao = document.elementFromPoint(evento.clientX, evento.clientY)?.closest('#acoes [data-comando]');
  return botao instanceof HTMLElement ? [botao.dataset.comando] : [];
}

const apertadosNaTela = () => new Set([...dedos.values()].flat());

/** @param {number} dedo @param {string[] | null} comandos null quando o dedo sai da tela */
function moverDedo(dedo, comandos) {
  const antes = apertadosNaTela();
  if (comandos) dedos.set(dedo, comandos);
  else dedos.delete(dedo);
  const agora = apertadosNaTela();
  for (const botao of $('toque').querySelectorAll('[data-comando]')) {
    botao.classList.toggle('apertado', agora.has(/** @type {HTMLElement} */ (botao).dataset.comando));
  }
  if (telaAtual() !== 'luta') return;
  const quem = donoDoToque();
  for (const comando of agora) {
    if (antes.has(comando)) continue;
    usouAparelho('toque');
    apertouNoControle(quem, comando);
  }
  manterApertado(quem, antes, agora);
}

function soltarDedos() {
  for (const dedo of [...dedos.keys()]) moverDedo(dedo, null);
}

/** Dedos que começaram no direcional continuam nele até sair da tela. @type {Set<number>} */
const noDirecional = new Set();

$('toque').addEventListener('pointerdown', (evento) => {
  const { target, pointerId } = evento;
  if (!(target instanceof HTMLElement)) return;
  if (target.closest('#area-direcional')) noDirecional.add(pointerId);
  moverDedo(pointerId, comandosDoDedo(evento, noDirecional.has(pointerId)));
});
addEventListener('pointermove', (evento) => {
  if (!dedos.has(evento.pointerId)) return;
  moverDedo(evento.pointerId, comandosDoDedo(evento, noDirecional.has(evento.pointerId)));
});
for (const saida of ['pointerup', 'pointercancel']) {
  addEventListener(saida, (/** @type {PointerEvent} */ { pointerId }) => {
    noDirecional.delete(pointerId);
    if (dedos.has(pointerId)) moverDedo(pointerId, null);
  });
}
// Sem isto, tocar rápido dá zoom e segurar abre o menu do navegador.
$('toque').addEventListener('touchstart', (evento) => evento.preventDefault(), { passive: false });
palco.addEventListener('contextmenu', (evento) => { if (noToque()) evento.preventDefault(); });

/* ==================== nos menus ==================== */

if (matchMedia('(hover: none) and (pointer: coarse)').matches) document.documentElement.classList.add('toque');
addEventListener('pointerdown', ({ pointerType }) => { if (pointerType === 'touch') mostrarToque(true); }, { capture: true });

// Tocar em qualquer lugar passa para a próxima fala.
palco.addEventListener('pointerup', ({ pointerType, target }) => {
  if (pointerType !== 'touch' || telaAtual() !== 'luta' || luta?.fase !== 'conversa') return;
  if (target instanceof HTMLElement && !target.closest('button')) pularFala();
});

$('pausar').addEventListener('click', pausar);
for (const botao of palco.querySelectorAll('.voltar')) botao.addEventListener('click', voltar);
$('trocar-skin').addEventListener('click', () => trocarSkin(quemToca()));
$('escolher').addEventListener('click', () => confirmar(quemToca()));

/* ==================== celular deitado ==================== */

// Tela cheia e deitada só funcionam a partir de um toque, e o iPhone não tem nenhuma das duas.
// O jogo instalado já abre assim.
async function deitarTela() {
  try {
    if (!document.fullscreenElement && !noApp) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
    await /** @type {any} */ (screen.orientation).lock('landscape');
  } catch { /* o aviso para deitar o celular continua valendo */ }
}
$('virar').hidden = !document.fullscreenEnabled;
$('virar').addEventListener('click', deitarTela);
for (const id of ['um-jogador', 'arcade', 'dois-jogadores', 'tutorial']) {
  $(id).addEventListener('click', () => { if (noToque()) deitarTela(); });
}

matchMedia('(orientation: portrait)').addEventListener('change', ({ matches }) => { if (matches && noToque()) pausar(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); });
