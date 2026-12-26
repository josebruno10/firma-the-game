// Perfil > Personalizar: a tela em que a pessoa monta o visual de cada larper. O que ela escolhe vale na hora e
// vira a skin "Sua" (visual.js).

/** @type {{ quem: number, visual: Visual, aba: string, pose: number, folha: Desenho | null, acao: Acao | null, pedido: number, desde: number }} */
const previa = { quem: 0, visual: null, aba: 'roupa', pose: 0, folha: null, acao: null, pedido: 0, desde: 0 };
const POSES_DA_PREVIA = ['parado', 'provocar', 'correr', 'agarrar'];
const ABAS = { roupa: 'Roupa', camisa: 'Camisa', calca: 'Calça', acessorios: 'Acessórios' };

// Escrito do lado de "Personalizar", no Perfil.
const quantosVisuais = () => (Object.keys(visuais).length ? plural(Object.keys(visuais).length, 'pronto', 'prontos') : '');

function abrirPersonalizar() {
  const abas = Object.entries(ABAS).filter(([aba]) => !NO_COMPUTADOR || !['camisa', 'calca'].includes(aba));
  $('vestir-abas').replaceChildren(...abas.map(([aba, nome]) => criarAmostra(nome, aba, () => mostrarAba(aba))));
  $('vestir-dica').textContent = NO_COMPUTADOR ? 'No site do jogo dá também para escolher a cor da camisa e da calça.' : '';
  mostrarTela('vestir');
  mostrarVisual(escolhas.j1.indice);
  $('vestir-depois').focus();
}

// Troca de larper. Cada um tem as próprias roupas.
function mostrarVisual(quem) {
  previa.quem = (quem + PERSONAGENS.length) % PERSONAGENS.length;
  previa.pose = 0;
  const ficha = PERSONAGENS[previa.quem];
  previa.visual = structuredClone(visualDe(ficha));
  $('vestir-nome').textContent = ficha.nome;
  mostrarAba(previa.aba);
  pintarPrevia();
}

function mostrarAba(aba) {
  previa.aba = aba;
  const ficha = PERSONAGENS[previa.quem];
  const opcoes = $('vestir-opcoes');
  opcoes.dataset.aba = aba;
  if (aba === 'roupa') {
    opcoes.replaceChildren(...ficha.skins.filter((skin) => !skin.visual).map(({ nome, cor }) => criarAmostra(nome, nome, () => mudarVisual({ roupa: nome }), cor)));
  } else if (aba === 'acessorios') {
    opcoes.replaceChildren(...ACESSORIOS.map(({ id, nome }) => criarAmostra(nome, id, () => {
      const { acessorios } = previa.visual;
      mudarVisual({ acessorios: acessorios.includes(id) ? acessorios.filter((um) => um !== id) : [...acessorios, id] });
    })));
  } else {
    const mudarCor = (cor) => mudarVisual({ roupa: LIVRE, [aba]: cor });
    opcoes.replaceChildren(...PALETA.map(([nome, cor]) => criarAmostra(nome, cor, () => mudarCor(cor), cor)), criarOutraCor(aba, mudarCor));
  }
  marcarVisual();
}

/** Um botão que fica marcado quando está em uso. Com cor, ganha um quadradinho dela. */
function criarAmostra(nome, valor, escolher, cor = '') {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'amostra';
  botao.dataset.valor = valor;
  botao.title = nome;
  botao.innerHTML = `${cor ? `<i style="--cor:${cor}"></i>` : ''}<span></span>`;
  botao.querySelector('span').textContent = nome;
  botao.addEventListener('click', () => { tocar('mover'); escolher(); });
  return botao;
}

// O último abre o seletor do navegador, com todas as cores.
function criarOutraCor(peca, mudarCor) {
  const outra = document.createElement('label');
  outra.className = 'amostra amostra--outra';
  outra.innerHTML = '<input type="color" aria-label="Outra cor"><span>Outra</span>';
  const campo = outra.querySelector('input');
  campo.value = previa.visual[peca];
  campo.addEventListener('input', () => mudarCor(campo.value));
  return outra;
}

/** @param {Partial<Visual>} muda */
function mudarVisual(muda) {
  Object.assign(previa.visual, muda);
  const { quem, visual } = previa;
  const ficha = PERSONAGENS[quem];
  const comum = visual.roupa === ficha.skins[skinPadrao(ficha)].nome && visual.acessorios.length === 0;
  if (comum) delete visuais[ficha.pasta];
  else visuais[ficha.pasta] = structuredClone(visual);
  guardar('firma-visual', visuais);
  roupas.j1[quem] = roupas.j2[quem] = atualizarVisual(ficha);
  if (comum) devolverRoupa(quem);
  else conquistar('estilo');
  marcarVisual();
  pintarPrevia();
}

// Quem estava no torneio com o visual que deixou de existir volta para a roupa de sempre.
function devolverRoupa(quem) {
  const perdidos = torneio.gente.filter(({ indice, skin }) => indice === quem && !PERSONAGENS[quem].skins[skin]);
  for (const um of perdidos) um.skin = skinPadrao(PERSONAGENS[quem]);
  if (perdidos.length) guardar('firma-torneio', torneio);
}

function marcarVisual() {
  const { visual, aba, quem } = previa;
  const livre = visual.roupa === LIVRE;
  const emUso = { roupa: (nome) => nome === visual.roupa, acessorios: (id) => visual.acessorios.includes(id) }[aba] ?? ((cor) => livre && cor === visual[aba]);
  const marcar = (onde, usa) => {
    for (const botao of /** @type {NodeListOf<HTMLElement>} */ ($(onde).querySelectorAll('button'))) botao.setAttribute('aria-pressed', String(usa(botao.dataset.valor)));
  };
  marcar('vestir-abas', (nome) => nome === aba);
  marcar('vestir-opcoes', emUso);
  $('vestir-opcoes').querySelector('.amostra--outra')?.classList.toggle('amostra--usada', livre && !PALETA.some(([, cor]) => cor === visual[aba]));
  /** @type {HTMLButtonElement} */ ($('vestir-limpar')).disabled = !visuais[PERSONAGENS[quem].pasta];
}

/* ==================== a prévia ==================== */

// Quem tem um segundo modo também mostra ele: é só ir tocando no desenho.
function posesDaPrevia() {
  const ficha = PERSONAGENS[previa.quem];
  const doOutro = ficha.acordado ? [{ dono: /** @type {Ficha} */ (ficha.acordado), nome: 'parado' }] : [];
  return [...POSES_DA_PREVIA.map((nome) => ({ dono: ficha, nome })), ...doOutro];
}

async function pintarPrevia() {
  const pedido = ++previa.pedido;
  const { dono, nome } = posesDaPrevia()[previa.pose];
  const acao = dono.acoes[nome];
  const arquivo = acao.arquivo ?? nome;
  const skin = skinDoVisual(PERSONAGENS[previa.quem], previa.visual);
  const imagem = await carregarImagem(caminhoDaImagem(dono, skin.pasta, arquivo));
  const folha = await skin.pintar(imagem, dono, arquivo);
  if (pedido !== previa.pedido) return;       // a pessoa já escolheu outra coisa
  if (previa.acao !== acao) previa.desde = performance.now();
  Object.assign(previa, { folha, acao });
}

function desenharPrevia(agora) {
  const { folha, acao, desde, quem } = previa;
  if (!folha) return;
  const { quadro: [largura, altura], centroX, peY, escala } = PERSONAGENS[quem];
  const tela = /** @type {HTMLCanvasElement} */ ($('vestir-previa'));
  const c = tela.getContext('2d');
  const quadro = menosMovimento.matches ? 0 : Math.floor(Math.max(0, agora - desde) / (acao.ritmo * PASSO)) % acao.quadros;
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, tela.width, tela.height);
  c.fillStyle = 'rgb(29 16 38 / 0.45)';
  c.fillRect(tela.width / 2 - 30, tela.height - 11, 60, 5);
  c.save();
  c.translate(tela.width / 2 - 2, tela.height - 8);
  c.scale(escala / 2, escala / 2);
  c.drawImage(folha, quadro * largura, 0, largura, altura, -centroX, -peY, largura, altura);
  c.restore();
}

$('vestir-antes').addEventListener('click', () => { tocar('mover'); mostrarVisual(previa.quem - 1); });
$('vestir-depois').addEventListener('click', () => { tocar('mover'); mostrarVisual(previa.quem + 1); });
$('vestir-pose').addEventListener('click', () => {
  tocar('mover');
  previa.pose = (previa.pose + 1) % posesDaPrevia().length;
  pintarPrevia();
});
$('vestir-limpar').addEventListener('click', () => {
  const ficha = PERSONAGENS[previa.quem];
  mudarVisual({ roupa: ficha.skins[skinPadrao(ficha)].nome, acessorios: [] });
  /** @type {HTMLElement} */ (document.querySelector('.tela--vestir .voltar')).focus();
});
