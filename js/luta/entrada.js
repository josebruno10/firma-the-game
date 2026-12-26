// A arte grande que cruza a tela no especial.

const ENTRADA_ESPECIAL = 54;        // passos; 0,9 s, igual ao tempo das animações .corte no CSS

// Deixa a arte carregada antes da luta. Sem arte, usa o boneco em pixel ampliado.
/** @param {Lutador} lutador @param {Lutador} outro */
function prepararEntrada(numero, lutador, outro) {
  const { ficha, skin } = lutador;
  if (quemE(lutador) === donoDoToque()) mostrarIcone(ficha);
  const entrada = $(`corte${numero}`);
  entrada.style.setProperty('--cor', ficha.cor ?? 'var(--brasa)');
  const { nome, frase } = ficha.golpes.especial;
  const escrito = entrada.querySelector('strong');
  escrito.textContent = frase ?? (nome === SEM_NOME ? nome : `${nome}!`);
  escrito.classList.toggle('frase', escrito.textContent.length > 30);
  // No Mr. Css quem aparece na arte é o outro, assustado.
  const { arte = ficha.arte } = ficha.golpes.especial;
  const dono = ficha.golpes.especial.arte ? outro : lutador;
  entrada.classList.toggle('sem-arte', !arte);
  const { pasta, arte: pintarArte } = dono.ficha.skins[dono.skin];
  // Para quem olha para a esquerda a arte é espelhada: a segunda cópia, com #virada, deixa os códigos legíveis.
  entrada.querySelectorAll('img').forEach((imagem, i) => {
    const arquivo = arte + (i === 1 ? '#virada' : '');
    const padrao = `img/${dono.ficha.pasta}/${arquivo}`;
    imagem.onerror = () => {          // skin sem arte própria usa a padrão
      if (imagem.src.endsWith(encodeURI(padrao))) entrada.classList.add('sem-arte');
      else imagem.src = padrao;
    };
    if (!arte) return;
    const caminho = pasta ? `img/${dono.ficha.pasta}/${pasta}/${arquivo}` : padrao;
    if (!pintarArte) { imagem.src = caminho; return; }
    const pedida = imagem.dataset.pedida = caminho;       // as cores são trocadas antes de aparecer (visual.js)
    pintarArte(caminho).then((endereco) => { if (imagem.dataset.pedida === pedida) imagem.src = endereco; }, () => { imagem.src = padrao; });
  });

  const c = entrada.querySelector('canvas').getContext('2d');
  const k = 2 / ficha.escala;
  const [largura] = ficha.quadro;
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, 128, 72);
  c.drawImage(imagemDa(ficha, 'especial', skin), largura + ficha.centroX - 46 * k, ficha.peY - 98 * k, 128 * k, 72 * k, 0, 0, 128, 72);
}

function esconderEntradas() {
  for (const lugar of [1, 2, 3]) $(`corte${lugar}`).classList.remove('ativo');
}

/** @param {Lutador} lutador */
function anunciarEspecial(lutador) {
  if (!lutador.golpe.surge) cruzarArte(lutador);
  tocar('carregar');
  if (lutador.golpe.formas) tocar('formas');
  falar(quemE(lutador), lutador.ficha, 'especial');
  vibrar(quemE(lutador), 0.5, 300);
  atualizarPlacar();
}

// O mundo para e a arte cruza a tela.
/** @param {Lutador} lutador */
function cruzarArte(lutador) {
  luta.congelar = menosMovimento.matches ? 40 : ENTRADA_ESPECIAL;
  const entrada = $(`corte${lutador.lugar}`);
  entrada.classList.toggle('virado', lutador.lado < 0);
  entrada.classList.add('ativo');
}
