// Carrega as imagens dos lutadores e entrega a certa para cada movimento e roupa.

function carregarImagem(caminho) {
  return insistir(caminho, (endereco) => new Promise((pronto, falhou) => {
    const imagem = new Image();
    imagem.onload = () => pronto(imagem);
    imagem.onerror = falhou;
    imagem.src = endereco;
  }));
}

/** @param {Ficha} ficha */
const caminhoDaImagem = (ficha, pastaDaSkin, arquivo) =>
  ['img', ficha.pasta, pastaDaSkin, ficha.subpasta, `${arquivo}.png`].filter(Boolean).join('/');

// Carrega todas as imagens de todas as fichas antes de o jogo começar.
function carregarPersonagens() {
  const esperas = [...Object.values(PROJETEIS), ...Object.values(JANELAS)]
    .map((projetil) => carregarImagem(projetil.arquivo).then((img) => { projetil.imagem = img; }));
  for (const ficha of /** @type {Ficha[]} */ (PERSONAGENS.flatMap((f) => (f.acordado ? [f, f.acordado] : [f])))) {
    for (const [nome, acao] of Object.entries(ficha.acoes)) {
      esperas.push(
        carregarImagem(caminhoDaImagem(ficha, '', acao.arquivo ?? nome)).then((img) => { acao.imagem = img; })
      );
    }
  }
  return Promise.all(esperas);
}

// As roupas extras só carregam quando alguém escolhe. Elas entram todas de uma vez,
// para o lutador não aparecer com uma roupa em cada movimento.
/** @param {Ficha} ficha */
async function carregarSkin(ficha, skin) {
  const esta = ficha.skins[skin];
  const { pasta, pintar } = esta;
  ficha.carregando ??= new Set();
  if ((!pasta && !pintar) || ficha.imagensDaSkin[skin] || ficha.carregando.has(esta)) return;
  ficha.carregando.add(esta);
  if (ficha.acordado) carregarSkin(/** @type {Ficha} */ (ficha.acordado), skin);
  /** @type {Record<string, Desenho>} */
  const imagens = {};
  const arquivos = new Set(Object.entries(ficha.acoes).map(([nome, acao]) => acao.arquivo ?? nome));
  await Promise.all([...arquivos].map((arquivo) =>
    carregarImagem(caminhoDaImagem(ficha, pasta, arquivo))
      .then(async (img) => { imagens[arquivo] = pintar ? await virarImagem(await pintar(img, ficha, arquivo)) : img; })
      .catch(() => {})                // esta imagem fica com a roupa padrão
  ));
  ficha.carregando.delete(esta);
  if (ficha.skins[skin] === esta) ficha.imagensDaSkin[skin] = imagens;      // a pessoa pode ter mudado o visual enquanto isso
}

// Uma folha pintada na hora ocupa muita memória. Como imagem comum, o navegador guarda ela compactada.
/** @param {Desenho} folha @returns {Promise<Desenho>} */
const virarImagem = (folha) => new Promise((pronto) => {
  if (NO_COMPUTADOR || !(folha instanceof HTMLCanvasElement)) { pronto(folha); return; }      // direto da pasta, o navegador não deixa
  folha.toBlob((dados) => {
    const imagem = new Image();
    imagem.onload = () => { URL.revokeObjectURL(imagem.src); pronto(imagem); };
    imagem.onerror = () => pronto(folha);
    imagem.src = URL.createObjectURL(dados);
  });
});

/** @param {Ficha} ficha */
function imagemDa(ficha, nomeDaAcao, skin = skinPadrao(ficha)) {
  const acao = ficha.acoes[nomeDaAcao];
  return ficha.imagensDaSkin[skin]?.[acao.arquivo ?? nomeDaAcao] ?? acao.imagem;
}
