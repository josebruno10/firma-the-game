// O visual que a pessoa monta em Perfil > Personalizar: uma roupa pronta ou com as cores que ela quiser, e os
// acessórios por cima. Ele vira mais uma skin do lutador, a "Sua", e fica guardado no aparelho.

// Na ordem em que são pintados. Os desenhos vêm de ferramentas/gerar_acessorios.py, que também cria o encaixes.js.
/** @type {{ id: NomeAcessorio, nome: string }[]} */
const ACESSORIOS = [
  { id: 'mochila', nome: 'Mochila' },
  { id: 'corrente', nome: 'Corrente' },
  { id: 'oculos', nome: 'Óculos escuros' },
  { id: 'bone', nome: 'Boné' }
];

/** As cores prontas para a camisa e a calça. @type {[nome: string, cor: string][]} */
const PALETA = [
  ['Branco', '#e9edf5'], ['Cinza', '#8b90a1'], ['Preto', '#2b2935'], ['Marrom', '#8a5a3a'], ['Vermelho', '#d8404a'],
  ['Laranja', '#e07a30'], ['Amarelo', '#f0c02c'], ['Limão', '#8cc030'], ['Verde', '#2f9e4f'], ['Turquesa', '#17a3a2'],
  ['Azul-claro', '#4fa6ea'], ['Azul', '#3557a5'], ['Roxo', '#5b38b0'], ['Rosa', '#f07ab0']
];

// Tons que só existem nas imagens da pasta "livre": sombra, base e luz. São os LIVRE_ de ferramentas/gerar_alunos.py.
const LIVRE = 'livre';
const TONS_LIVRES = { camisa: ['#a53f1f', '#e2662d', '#ff9d5c'], calca: ['#1b3b3d', '#2a5a5c', '#45827f'] };
const MAIS_ESCUROS = [1, 0.72, 0.94, 0.74];   // o braço e a perna de trás usam os mesmos tons, escurecidos (0.74: o gigante do Baiano)
const CONTORNO = '#1d1626';

/** @type {Record<string, Visual>} */
const visuais = lerGuardado('firma-visual', {});

/* ==================== cores ==================== */

/** @param {string} cor #rrggbb */
const emNumeros = (cor) => [1, 3, 5].map((i) => parseInt(cor.slice(i, i + 2), 16));
const emCor = (numeros) => `#${numeros.map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')}`;
const misturarCores = (a, b, quanto) => a.map((n, i) => n + (b[i] - n) * quanto);

// Da cor escolhida saem os três tons do desenho: sombra, base e luz.
const tonsDaCor = (cor) => {
  const base = emNumeros(cor);
  return [misturarCores(base, emNumeros(CONTORNO), 0.3), base, misturarCores(base, [255, 255, 255], 0.32)];
};

/** Cada tom da pasta "livre" e a cor que entra no lugar. @param {Visual} visual */
function tabelaDeCores(visual) {
  return ['camisa', 'calca'].flatMap((peca) => tonsDaCor(visual[peca]).flatMap((novo, tom) =>
    MAIS_ESCUROS.map((k) => ({ de: emNumeros(TONS_LIVRES[peca][tom]).map((n) => Math.floor(n * k)), para: novo.map((n) => Math.floor(n * k)) }))));
}

/** @param {HTMLCanvasElement} folha @param {Visual} visual */
function trocarCores(folha, visual) {
  const c = folha.getContext('2d');
  const imagem = c.getImageData(0, 0, folha.width, folha.height);
  const { data } = imagem;
  const tabela = tabelaDeCores(visual);
  const porNumero = new Map(tabela.map(({ de: [r, g, b], para }) => [r << 16 | g << 8 | b, para]));
  for (let i = 0; i < data.length; i += 4) {
    if (!data[i + 3]) continue;
    // Nas partes transparentes o navegador arredonda a cor: vale a mais parecida.
    const para = data[i + 3] === 255 ? porNumero.get(data[i] << 16 | data[i + 1] << 8 | data[i + 2])
      : tabela.find(({ de }) => de.every((n, j) => Math.abs(n - data[i + j]) <= 3))?.para;
    if (para) [data[i], data[i + 1], data[i + 2]] = para;
  }
  c.putImageData(imagem, 0, 0);
}

/* ==================== acessórios ==================== */

/** As folhas de recortes, com os acessórios e as cabeças de cada um. @type {Map<string, Promise<HTMLImageElement>>} */
const folhasDeRecortes = new Map();
/** @param {Ficha} ficha */
function recortesDe({ pasta }) {
  if (!folhasDeRecortes.has(pasta)) folhasDeRecortes.set(pasta, carregarImagem(`img/${pasta}/acessorios.png`));
  return folhasDeRecortes.get(pasta);
}

// Onde um recorte entra no quadro de uma folha, ou undefined quando ele não aparece ali.
/** @param {Ficha} ficha @param {Exclude<keyof Encaixes, 'recortes'>} qual */
function encaixe(ficha, qual, arquivo, quadro) {
  const { recortes, [qual]: folhasDele } = ENCAIXES[ficha.pasta];
  const lista = folhasDele?.[[ficha.subpasta, arquivo].filter(Boolean).join('/')];
  const numero = lista?.[quadro * 3] ?? -1;
  if (numero < 0) return undefined;
  const [deX, deY, largura, altura] = recortes.slice(numero * 4, numero * 4 + 4);
  return { deX, deY, largura, altura, x: lista[quadro * 3 + 1], y: lista[quadro * 3 + 2] };
}

/** @param {CanvasRenderingContext2D} c @param {Ficha} ficha @param {NomeAcessorio[]} usados @param {HTMLImageElement} recortes */
function vestir(c, ficha, arquivo, usados, recortes) {
  const [largura] = ficha.quadro;
  for (const { id } of ACESSORIOS) {
    if (!usados.includes(id)) continue;
    for (let quadro = 0; quadro * largura < c.canvas.width; quadro++) {
      const e = encaixe(ficha, id, arquivo, quadro);
      if (e) c.drawImage(recortes, e.deX, e.deY, e.largura, e.altura, quadro * largura + e.x, e.y, e.largura, e.altura);
    }
  }
}

/* ==================== a skin "Sua" ==================== */

const SUA = 'Sua';
/** @param {Ficha} ficha @returns {Visual} */
const visualDe = (ficha) => visuais[ficha.pasta] ?? { roupa: ficha.skins[skinPadrao(ficha)].nome, camisa: '#e9edf5', calca: '#2b2935', acessorios: [] };

/** @param {Ficha} ficha @param {Visual} visual @returns {Skin} */
function skinDoVisual(ficha, visual) {
  const livre = visual.roupa === LIVRE && !NO_COMPUTADOR;
  const base = livre ? { pasta: LIVRE, cor: visual.camisa } : ficha.skins.find(({ nome }) => nome === visual.roupa) ?? ficha.skins[skinPadrao(ficha)];
  return {
    nome: SUA, pasta: base.pasta, cor: base.cor, visual,
    async pintar(imagem, dono, arquivo) {
      const folha = document.createElement('canvas');
      Object.assign(folha, { width: imagem.width, height: imagem.height });
      const c = folha.getContext('2d');
      c.drawImage('pintar' in base ? await base.pintar(imagem, dono, arquivo) : imagem, 0, 0);
      if (livre) trocarCores(folha, visual);
      if (arquivo && visual.acessorios.length) vestir(c, dono, arquivo, visual.acessorios, await recortesDe(dono));
      return folha;
    },
    arte: livre ? (caminho) => pintarArte(caminho, visual) : undefined
  };
}

// A arte que cruza a tela no especial é um SVG: a cor é trocada no texto dele.
/** @param {string} caminho @param {Visual} visual @returns {Promise<string>} */
async function pintarArte(caminho, visual) {
  const texto = await (await fetch(caminho)).text();
  const [sombra, base] = tonsDaCor(visual.camisa).map(emCor);
  const pintado = texto.replaceAll(TONS_LIVRES.camisa[0], sombra).replaceAll(TONS_LIVRES.camisa[1], base);
  return URL.createObjectURL(new Blob([pintado], { type: 'image/svg+xml' }));
}

// Põe, troca ou tira a skin "Sua" de um lutador, conforme o que está guardado, e já deixa ela escolhida.
/** @param {Ficha} ficha */
function atualizarVisual(ficha) {
  const { skins } = ficha;
  const visual = visuais[ficha.pasta];
  let lugar = skins.findIndex(({ nome }) => nome === SUA);
  if (lugar >= 0) {
    for (const forma of [ficha, ficha.acordado]) if (forma) delete /** @type {Ficha} */ (forma).imagensDaSkin[lugar];
    esquecerRetrato(ficha, SUA);
  }
  if (visual) skins[lugar >= 0 ? lugar : lugar = skins.length] = skinDoVisual(ficha, visual);
  else if (lugar >= 0) skins.splice(lugar, 1);
  return visual ? lugar : skinPadrao(ficha);
}
