// O busto de um lutador em um quadradinho: usado na escada do arcade, no desafio e nas outras telas
// que mostram quem luta contra quem.

/**
 * @param {HTMLCanvasElement} canvas quadrado
 * @param {Ficha} ficha pode ser a do outro modo do lutador
 * @param {boolean} [escuro] só o contorno, para quem ainda é segredo
 */
function desenharRetrato(canvas, ficha, skin, escuro = false) {
  folhaDoRetrato(ficha, skin).then((imagem) => {
    const c = canvas.getContext('2d');
    const [largura, altura] = ficha.quadro;
    const k = canvas.width / 96;
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.save();
    c.translate(46 * k, 158 * k);
    c.scale(ficha.olhaPara * ficha.escala * 0.8 * k, ficha.escala * 0.8 * k);
    c.drawImage(escuro ? silhueta(imagem, 0, largura, altura, '#0d0716') : imagem, 0, 0, largura, altura, -ficha.centroX, -ficha.peY, largura, altura);
    c.restore();
  });
}

/** As folhas que já apareceram em algum retrato. @type {Map<string, Promise<Desenho>>} */
const folhas = new Map();

// Baixa só a folha "parado" da roupa. A roupa inteira, com todos os movimentos, só quem vai lutar precisa.
/** @param {Ficha} ficha */
function folhaDoRetrato(ficha, skin) {
  const pronta = imagemDa(ficha, 'parado', skin);
  const { nome, pasta, pintar } = ficha.skins[skin];
  if ((!pasta && !pintar) || ficha.imagensDaSkin[skin]) return Promise.resolve(pronta);
  const caminho = caminhoDaImagem(ficha, pasta, ficha.acoes.parado.arquivo ?? 'parado');
  const chave = `${nome}/${caminho}`;
  if (!folhas.has(chave)) {
    folhas.set(chave, carregarImagem(caminho).then((imagem) => (pintar ? pintar(imagem, ficha, 'parado') : imagem), () => pronta)
      .then((imagem) => { retratosProntos.set(`${ficha.pasta}/${nome}`, imagem); return imagem; }));
  }
  return folhas.get(chave);
}

/** Os que já carregaram, por lutador e nome da roupa. @type {Map<string, Desenho>} */
const retratosProntos = new Map();

// Quando a pessoa muda uma roupa, os retratos com ela são feitos de novo.
/** @param {Ficha} ficha @param {string} nome da roupa */
function esquecerRetrato({ pasta }, nome) {
  retratosProntos.delete(`${pasta}/${nome}`);
  for (const chave of folhas.keys()) if (chave.startsWith(`${nome}/img/${pasta}/`)) folhas.delete(chave);
}

// Retrato com o nome embaixo e, se houver, uma plaquinha em cima.
/** @param {Ficha} ficha @param {string} [placa] */
function criarRetrato(ficha, skin, placa = '') {
  const carta = document.createElement('div');
  carta.className = 'retrato';
  carta.innerHTML = `<i></i><canvas width="96" height="96"></canvas><strong style="--letras:${ficha.nome.length}">${ficha.nome}</strong>`;
  carta.querySelector('i').textContent = placa;
  desenharRetrato(carta.querySelector('canvas'), ficha, skin);
  return carta;
}
