// Botões na tela, para jogar no celular. Eles entram no jogo pelo mesmo caminho do
// controle (apertouNoControle e manterApertado), então as regras da luta são as mesmas.
// Aparecem quando alguém toca na tela e somem quando alguém usa o teclado ou o controle.

/** O que cada dedo está apertando. @type {Map<number, string[]>} */
const dedos = new Map();
const NOMES_DO_TOQUE = {
  soco: 'Soco', chute: 'Chute', atacar: 'Próprio', forte: 'Forte',
  especial: 'Especial', defender: 'Defender', esquivar: 'Esquivar',
  agarrar: 'Agarrar', provocar: 'Provocar'
};      // o amigo é chamado tocando no rosto dele, embaixo da vida

// O golpe próprio tem um desenho para cada lutador (o "icone" da ficha). A ordem é a de PROPRIOS, em
// ferramentas/gerar_botoes.py, e o primeiro deles é o 12º botão da imagem.
const ICONES_DO_PROPRIO = ['rosa', 'chaves', 'acaraje', 'espada', 'meiameia', 'garrafa', 'livro', 'seissete', 'aura', 'fogo'];
/** @param {Ficha | null} ficha */
function mostrarIcone(ficha) {
  const posicao = ICONES_DO_PROPRIO.indexOf(ficha?.icone);
  const { style } = document.documentElement;
  if (posicao < 0) style.removeProperty('--proprio');
  else style.setProperty('--proprio', String(11 + posicao));
}

const noToque = () => document.documentElement.classList.contains('toque');

function mostrarToque(ligado) {
  if (noToque() === ligado) return;
  document.documentElement.classList.toggle('toque', ligado);
  soltarDedos();
  mostrarControles();
  if (ligado) aplicarAjuste();
}

// Quem joga na tela ocupa o lugar de quem jogaria no teclado.
const donoDoToque = () => donoDaTecla('j1');

// As imagens dos botões entram pelo mesmo caminho das outras, que insiste quando a internet falha.
// O css/celular.css usa cada uma pelo nome: var(--botoes) e var(--direcional).
const carregarBotoes = () => Promise.all(['botoes', 'direcional'].map(async (nome) => {
  const { src } = await carregarImagem(`img/toque/${nome}.png`);
  document.documentElement.style.setProperty(`--${nome}`, `url("${src}")`);
}));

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

const FOLGA_DO_BOTAO = 1.7;         // até onde o toque ainda vale: 1 seria só em cima do desenho

// Vale o botão mais perto do dedo, por isso eles podem ser pequenos. O dedo também pode escorregar
// de um para outro sem sair da tela.
function comandosDoDedo(evento, comecouNoDirecional) {
  if (comecouNoDirecional) return direcoesDoDedo(evento);
  let menor = FOLGA_DO_BOTAO;
  let comando = '';
  for (const botao of /** @type {NodeListOf<HTMLElement>} */ ($('acoes').querySelectorAll('[data-comando]'))) {
    const { left, top, width } = botao.getBoundingClientRect();
    const raio = width / 2;
    const distancia = Math.hypot(evento.clientX - left - raio, evento.clientY - top - raio) / raio;
    if (distancia < menor) { menor = distancia; comando = botao.dataset.comando; }
  }
  return comando ? [comando] : [];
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
  if (telaAtual() === 'ajuste') { pegarPeca(evento); return; }
  if (target.closest('#area-direcional')) noDirecional.add(pointerId);
  moverDedo(pointerId, comandosDoDedo(evento, noDirecional.has(pointerId)));
});
addEventListener('pointermove', (evento) => {
  if (arrastando.has(evento.pointerId)) { arrastarPeca(evento); return; }
  if (!dedos.has(evento.pointerId)) return;
  moverDedo(evento.pointerId, comandosDoDedo(evento, noDirecional.has(evento.pointerId)));
});
for (const saida of ['pointerup', 'pointercancel']) {
  addEventListener(saida, (/** @type {PointerEvent} */ { pointerId }) => {
    noDirecional.delete(pointerId);
    if (arrastando.has(pointerId)) soltarPeca(pointerId);
    if (dedos.has(pointerId)) moverDedo(pointerId, null);
  });
}
// Sem isto, tocar rápido dá zoom e segurar abre o menu do navegador.
$('toque').addEventListener('touchstart', (evento) => { if (evento.cancelable) evento.preventDefault(); }, { passive: false });
palco.addEventListener('contextmenu', (evento) => { if (noToque()) evento.preventDefault(); });

/* ==================== nos menus ==================== */

if (matchMedia('(hover: none) and (pointer: coarse)').matches) document.documentElement.classList.add('toque');
aplicarAjuste();
addEventListener('pointerdown', ({ pointerType }) => { if (pointerType === 'touch') mostrarToque(true); }, { capture: true });

// Tocar em qualquer lugar passa para a próxima fala.
palco.addEventListener('pointerup', ({ pointerType, target }) => {
  if (pointerType !== 'touch' || telaAtual() !== 'luta' || luta?.fase !== 'conversa') return;
  if (target instanceof HTMLElement && !target.closest('button')) pularFala();
});

$('pausar').addEventListener('click', pausar);
// O rosto do amigo, ou do parceiro na dupla, também é um botão: o do lado de quem está na tela.
for (const time of [1, 2]) {
  $(`ajuda${time}`).addEventListener('pointerdown', () => {
    const dono = luta?.todos.find((lutador) => lutador.lugar === time && !lutador.visita);
    if (dono && telaAtual() === 'luta' && !controladoPeloPC(dono)) apertouNoControle(dono.quem, 'chamar');
  });
  $(`ajuda${time}`).addEventListener('click', tirarFoco);
}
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
for (const id of ['um-jogador', 'rapida', 'modos', 'dois-jogadores', 'treino', 'perfil', 'opcoes']) {
  $(id).addEventListener('click', () => { if (noToque()) deitarTela(); });
}

matchMedia('(orientation: portrait)').addEventListener('change', ({ matches }) => { if (matches && noToque()) pausar(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(); });
