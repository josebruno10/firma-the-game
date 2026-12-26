// Ajuste dos botões do celular: a pessoa arrasta cada um para onde quiser e muda o tamanho de todos.
// O lugar fica guardado na medida da tela (--m, no css/celular.css), então serve em qualquer celular.

const TAMANHOS = { menor: 0.7, maior: 1.4, passo: 0.1 };

/** x e y são o quanto cada peça saiu do lugar. A cruz se chama "direcional". */
/** @type {{ tamanho: number, lugares: Record<string, { x: number, y: number }> }} */
let ajuste = lerGuardado('firma-botoes', { tamanho: 1, lugares: {} });

/** O que cada dedo está arrastando. @type {Map<number, { nome: string, peca: HTMLElement, x: number, y: number, de: { x: number, y: number } }>} */
const arrastando = new Map();

/** Cada peça que se move e o nome dela. @returns {[string, HTMLElement][]} */
const pecasDoToque = () => [
  ['direcional', $('area-direcional')],
  .../** @type {HTMLElement[]} */ ([...$('acoes').children]).map((peca) => /** @type {[string, HTMLElement]} */ ([peca.dataset.comando, peca]))
];

// A cruz se move com a área em volta dela, que é maior que o desenho.
/** @param {HTMLElement} peca */
const medirPeca = (peca) => (peca.id ? $('direcional') : peca).getBoundingClientRect();
// Quantos pixels tem a medida da tela agora. A roda dos golpes tem 36 dela, vezes o tamanho.
const medidaDaTela = () => $('acoes').offsetWidth / 36 / ajuste.tamanho;

function aplicarAjuste() {
  $('toque').style.setProperty('--tamanho', String(ajuste.tamanho));
  for (const [nome, peca] of pecasDoToque()) porNoLugar(peca, ajuste.lugares[nome] ?? { x: 0, y: 0 });
}

// Em outra tela, ou com os botões maiores, o lugar escolhido pode cair fora: aí a peça encosta na beirada.
/** @param {HTMLElement} peca @returns {{ x: number, y: number }} o lugar em que ela ficou */
function porNoLugar(peca, { x, y }) {
  const mover = () => {
    peca.style.setProperty('--dx', String(x));
    peca.style.setProperty('--dy', String(y));
  };
  mover();
  const m = medidaDaTela();
  if (!m) return { x, y };              // jogando no teclado: os botões nem estão na página
  let { left, right, top, bottom } = medirPeca(peca);
  x += (Math.max(0, -left) - Math.max(0, right - innerWidth)) / m;
  y += (Math.max(0, -top) - Math.max(0, bottom - innerHeight)) / m;
  mover();
  // No alto, no meio, ficam o tempo e o botão de pausar. Nesta tela, o lugar deles é o da barra.
  const barra = $('ajuste-barra').getBoundingClientRect();
  ({ left, right, top, bottom } = medirPeca(peca));
  if (barra.width && top < barra.bottom && left < barra.right && right > barra.left) {
    const saidas = [[barra.left - right, 0], [barra.right - left, 0], [0, barra.bottom - top]];
    const [dx, dy] = saidas.reduce((menor, saida) => (Math.hypot(...saida) < Math.hypot(...menor) ? saida : menor));
    x += dx / m;
    y += dy / m;
    mover();
  }
  return { x, y };
}

function guardarAjuste() {
  guardar('firma-botoes', ajuste);
  aplicarAjuste();
}

function abrirAjuste() {
  mostrarTela('ajuste');
  aplicarAjuste();
  mostrarTamanho();
}

function mostrarTamanho() { $('ajuste-tamanho').textContent = `${Math.round(ajuste.tamanho * 100)}%`; }

/** @param {1 | -1} sentido */
function mudarTamanho(sentido) {
  const novo = ajuste.tamanho + sentido * TAMANHOS.passo;
  ajuste.tamanho = Math.round(Math.max(TAMANHOS.menor, Math.min(TAMANHOS.maior, novo)) * 10) / 10;
  guardarAjuste();
  mostrarTamanho();
}

function desfazerAjuste() {
  ajuste = { tamanho: 1, lugares: {} };
  guardarAjuste();
  mostrarTamanho();
}

/* ==================== arrastar ==================== */

/** @param {PointerEvent} evento */
function pegarPeca({ pointerId, clientX, clientY }) {
  const distancia = (/** @type {HTMLElement} */ peca) => {
    const { left, top, width, height } = medirPeca(peca);
    return Math.hypot(clientX - left - width / 2, clientY - top - height / 2) / width;
  };
  const [nome, peca] = pecasDoToque().reduce((perto, outra) => (distancia(outra[1]) < distancia(perto[1]) ? outra : perto));
  if ([...arrastando.values()].some((outra) => outra.nome === nome)) return;      // já está na mão, com outro dedo
  arrastando.set(pointerId, { nome, peca, x: clientX, y: clientY, de: porNoLugar(peca, ajuste.lugares[nome] ?? { x: 0, y: 0 }) });
  peca.classList.add('na-mao');
}

/** @param {PointerEvent} evento */
function arrastarPeca({ pointerId, clientX, clientY }) {
  const { nome, peca, x, y, de } = arrastando.get(pointerId);
  const m = medidaDaTela();
  ajuste.lugares[nome] = porNoLugar(peca, { x: de.x + (clientX - x) / m, y: de.y + (clientY - y) / m });
}

/** @param {number} dedo */
function soltarPeca(dedo) {
  arrastando.get(dedo).peca.classList.remove('na-mao');
  arrastando.delete(dedo);
  guardarAjuste();
}

$('ajuste-menor').addEventListener('click', () => mudarTamanho(-1));
$('ajuste-maior').addEventListener('click', () => mudarTamanho(1));
$('ajuste-padrao').addEventListener('click', desfazerAjuste);
addEventListener('resize', aplicarAjuste);
