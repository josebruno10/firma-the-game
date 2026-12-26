// Modo Cabeção: a cabeça de todo mundo fica enorme. O recorte da cabeça de cada quadro vem de
// ferramentas/gerar_acessorios.py. Ele entra por cima do desenho, aumentado, e fica preso pelo queixo.

const CABECAO = { tamanho: 2, folga: 64, cima: 96 };      // folga: o espaço a mais em volta do quadro, para a cabeça caber

const quadroCabecudo = document.createElement('canvas');

/** As folhas de recortes que já carregaram, com a cor da roupa quando ela muda a pessoa inteira. @type {Map<string, Desenho>} */
const cabecasProntas = new Map();
/** @param {Ficha} ficha @param {number} skin */
const chaveDaCabeca = ({ pasta, skins }, skin) => `${pasta}/${skins[skin].nome}`;

/** @param {Ficha} ficha @param {number} skin */
async function prepararCabeca(ficha, skin) {
  const { pintar } = ficha.skins[skin];
  const recortes = await recortesDe(ficha);
  cabecasProntas.set(`${ficha.pasta}/`, recortes);        // os acessórios não mudam de cor
  cabecasProntas.set(chaveDaCabeca(ficha, skin), pintar ? await pintar(recortes, ficha, '') : recortes);
}

// O que desenhar de um lutador agora: a folha dele ou, no modo Cabeção, o quadro já com a cabeça grande.
/** @param {Ficha} ficha @param {number} [skin] @returns {QuadroPronto} */
function quadroPronto(ficha, acao, quadro, skin = skinPadrao(ficha)) {
  const imagem = imagemDa(ficha, acao, skin);
  const [largura, altura] = ficha.quadro;
  const { centroX, peY } = ficha;
  const cabeca = luta && valeRegra('cabecao') && cabecasProntas.get(chaveDaCabeca(ficha, skin));
  const arquivo = ficha.acoes[acao].arquivo ?? acao;
  const lugar = cabeca && encaixe(ficha, 'cabeca', arquivo, quadro);
  if (!lugar) return { imagem, quadro, largura, altura, centroX, peY };

  const { tamanho, folga, cima } = CABECAO;
  Object.assign(quadroCabecudo, { width: largura + folga * 2, height: altura + cima });
  const c = quadroCabecudo.getContext('2d');
  c.imageSmoothingEnabled = false;
  c.translate(folga, cima);
  c.drawImage(imagem, quadro * largura, 0, largura, altura, 0, 0, largura, altura);
  c.translate(lugar.x + Math.round(lugar.largura / 2), lugar.y + lugar.altura);       // o queixo não sai do lugar
  c.scale(tamanho, tamanho);
  c.translate(-lugar.x - Math.round(lugar.largura / 2), -lugar.y - lugar.altura);
  c.drawImage(cabeca, lugar.deX, lugar.deY, lugar.largura, lugar.altura, lugar.x, lugar.y, lugar.largura, lugar.altura);
  for (const id of /** @type {const} */ (['oculos', 'bone'])) {
    if (!ficha.skins[skin].visual?.acessorios.includes(id)) continue;
    const e = encaixe(ficha, `${id}Solto`, arquivo, quadro) ?? encaixe(ficha, id, arquivo, quadro);      // solto: sem o braço na frente
    if (e) c.drawImage(cabecasProntas.get(`${ficha.pasta}/`), e.deX, e.deY, e.largura, e.altura, e.x, e.y, e.largura, e.altura);
  }
  return { imagem: quadroCabecudo, quadro: 0, largura: quadroCabecudo.width, altura: quadroCabecudo.height, centroX: centroX + folga, peY: peY + cima };
}
