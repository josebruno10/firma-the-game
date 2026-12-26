// O segredo da tela inicial: uma sequência de direções libera a roupa Dourada para todo mundo. No celular, são
// toques no nome do jogo. A única dica está nos títulos do Perfil. Depois de achada, ela fica guardada no aparelho.

const SEQUENCIA = ['cima', 'cima', 'baixo', 'baixo', 'esquerda', 'direita', 'esquerda', 'direita'];
const TOQUES_NO_NOME = 7;
const TEMPO_DOS_TOQUES = 4000;      // milissegundos para dar todos

/** @type {Skin} */
const DOURADA = { nome: 'Dourada', cor: '#ffc13b', pintar: dourar };

// A imagem inteira vira uma estátua de ouro. É feita na hora, então não precisa de arquivo novo.
/** @param {HTMLImageElement} imagem */
function dourar(imagem) {
  const folha = document.createElement('canvas');
  Object.assign(folha, { width: imagem.width, height: imagem.height });
  const c = folha.getContext('2d');
  c.drawImage(imagem, 0, 0);
  for (const [mistura, cor] of /** @type {[GlobalCompositeOperation, string][]} */ ([['color', '#ffb01f'], ['multiply', '#ffd35c'], ['overlay', '#c99a3a']])) {
    c.globalCompositeOperation = mistura;
    c.fillStyle = cor;
    c.fillRect(0, 0, folha.width, folha.height);
  }
  c.globalCompositeOperation = 'destination-in';      // devolve o recorte da pessoa
  c.drawImage(imagem, 0, 0);
  return folha;
}

function liberarOuro() {
  for (const { skins } of PERSONAGENS) if (!skins.includes(DOURADA)) skins.splice(skins.filter((skin) => !skin.visual).length, 0, DOURADA);
}

function acharSegredo() {
  if (PERSONAGENS[0].skins.includes(DOURADA)) { tocar('medalha'); return; }
  liberarOuro();
  guardar('firma-segredo', true);
  premiar({ selo: 'Segredo!', titulo: 'Roupa Dourada', como: 'Troque a skin até ela aparecer' });
  conquistar('segredo');
}

/** As últimas direções da tela inicial. @type {string[]} */
const direcoesDadas = [];
function anotarDirecao(direcao) {
  direcoesDadas.push(direcao);
  if (direcoesDadas.length > SEQUENCIA.length) direcoesDadas.shift();
  if (direcoesDadas.join() !== SEQUENCIA.join()) return;
  direcoesDadas.length = 0;
  acharSegredo();
}

/** A hora de cada toque no nome do jogo. @type {number[]} */
let toquesNoNome = [];
function tocarNoNome() {
  const agora = performance.now();
  toquesNoNome = [...toquesNoNome.filter((quando) => agora - quando < TEMPO_DOS_TOQUES), agora];
  if (toquesNoNome.length < TOQUES_NO_NOME) return;
  toquesNoNome = [];
  acharSegredo();
}

if (lerGuardado('firma-segredo', false)) liberarOuro();
