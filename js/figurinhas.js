// Perfil > Figurinhas: os larpers prontos para o WhatsApp, em 512 x 512, com contorno branco e legenda.
// As imagens e a lista delas (album.js) saem de ferramentas/gerar_figurinhas.py.

const DONOS_DO_ALBUM = [...PERSONAGENS.map(({ nome, pasta }) => ({ nome, pasta })), { nome: 'A turma', pasta: 'turma' }];

/** @type {{ dono: number, nome: string, arquivo: Promise<File> | null }} */
const figurinha = { dono: 0, nome: '', arquivo: null };

// Escrito do lado de "Figurinhas", no Perfil.
const quantasFigurinhas = () => String(Object.values(ALBUM).flat().length);
const caminhoDaFigurinha = (nome) => `img/figurinhas/${nome}.webp`;

function abrirFigurinhas() {
  const manda = noToque() && navigator.canShare?.({ files: [new File([], 'firma.png', { type: 'image/png' })] });
  $('figurinha-mandar').hidden = !manda;
  $('figurinha-guardar').hidden = NO_COMPUTADOR || manda && noIphone;      // lá quem salva na galeria é o Mandar
  $('figurinhas-todas').hidden = NO_COMPUTADOR || noToque();
  $('figurinhas-dica').textContent = NO_COMPUTADOR ? 'As imagens estão na pasta img/figurinhas, junto com o jogo.'
    : !noToque() ? 'O WhatsApp cria figurinhas no celular: abra o jogo por lá, ou baixe as imagens e mande para ele.'
      : noIphone ? 'Toque em Mandar e em Salvar Imagem. No WhatsApp: Figurinhas, criar figurinha, Usar uma foto.'
        : 'Guarde a imagem. No WhatsApp: Figurinhas, Criar, Fotos. Com um pacote pronto, dá para mandar todas no grupo.';
  mostrarTela('figurinhas');
  mostrarAlbum(escolhas.j1.indice);
  $('figurinhas-depois').focus();
}

// Troca de larper. Depois do último vem a turma toda.
function mostrarAlbum(dono) {
  figurinha.dono = (dono + DONOS_DO_ALBUM.length) % DONOS_DO_ALBUM.length;
  const { nome, pasta } = DONOS_DO_ALBUM[figurinha.dono];
  $('figurinhas-nome').textContent = nome;
  $('figurinhas').replaceChildren(...ALBUM[pasta].map(([arquivo, legenda], i) => {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.innerHTML = '<img alt="">';
    botao.setAttribute('aria-label', legenda || `Figurinha ${i + 1}`);
    botao.querySelector('img').src = enderecoDe(caminhoDaFigurinha(`${pasta}-${arquivo}`));
    botao.addEventListener('click', () => { tocar('mover'); marcarFigurinha(i); });
    return botao;
  }));
  marcarFigurinha(0);
}

function marcarFigurinha(i) {
  const { nome: dono, pasta } = DONOS_DO_ALBUM[figurinha.dono];
  const [arquivo, legenda] = ALBUM[pasta][i];
  const nome = `${pasta}-${arquivo}`;
  figurinha.nome = nome;
  [...$('figurinhas').children].forEach((botao, k) => botao.setAttribute('aria-pressed', String(k === i)));
  const grande = /** @type {HTMLImageElement} */ ($('figurinha-grande'));
  grande.src = enderecoDe(caminhoDaFigurinha(nome));
  grande.alt = `${dono}${legenda ? `: ${legenda}` : ''}`;
  if (NO_COMPUTADOR) return;
  // Ele já vai sendo preparado: no iPhone, o compartilhar só abre se for logo depois do toque.
  figurinha.arquivo = prepararArquivo(nome);
  figurinha.arquivo.catch(() => {});          // sem internet, quem avisa são os botões
}

async function prepararArquivo(nome) {
  const webp = await (await fetch(enderecoDe(caminhoDaFigurinha(nome)))).blob();
  const [dados, tipo] = noIphone ? [await emPng(webp), 'png'] : [webp, 'webp'];
  return new File([dados], `firma-${nome}.${tipo}`, { type: `image/${tipo}` });
}

// O PNG aparece na galeria de qualquer aparelho sem perder o fundo transparente.
/** @param {Blob} imagem @returns {Promise<Blob>} */
async function emPng(imagem) {
  const desenho = await createImageBitmap(imagem);
  const folha = Object.assign(document.createElement('canvas'), { width: desenho.width, height: desenho.height });
  folha.getContext('2d').drawImage(desenho, 0, 0);
  return new Promise((pronto) => { folha.toBlob(pronto, 'image/png'); });
}

/* ==================== mandar e guardar ==================== */

async function mandarFigurinha() {
  try {
    await navigator.share({ files: [await figurinha.arquivo] });
  } catch (erro) { if (erro.name !== 'AbortError') responder($('figurinha-mandar'), 'Não consegui'); }
}

async function guardarFigurinha() {
  const { arquivo, nome } = figurinha;
  try {
    baixar(URL.createObjectURL(await emPng(await arquivo)), `firma-${nome}.png`);
    responder($('figurinha-guardar'), 'Guardada!');
  } catch { responder($('figurinha-guardar'), 'Não consegui'); }
}

function baixar(endereco, nome) {
  Object.assign(document.createElement('a'), { href: endereco, download: nome }).click();
  if (endereco.startsWith('blob:')) setTimeout(() => URL.revokeObjectURL(endereco), 10000);
}

$('figurinhas-antes').addEventListener('click', () => { tocar('mover'); mostrarAlbum(figurinha.dono - 1); });
$('figurinhas-depois').addEventListener('click', () => { tocar('mover'); mostrarAlbum(figurinha.dono + 1); });
$('figurinha-mandar').addEventListener('click', mandarFigurinha);
$('figurinha-guardar').addEventListener('click', guardarFigurinha);
$('figurinhas-todas').addEventListener('click', () => baixar(enderecoDe('img/figurinhas/figurinhas-da-firma.zip'), 'figurinhas-da-firma.zip'));
