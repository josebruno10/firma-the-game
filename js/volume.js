// A tela Volume: música, efeitos e vozes, cada um com o seu. Abre em Opções e na pausa.
// Serve o dedo, o mouse, as setas do teclado e o direcional do controle.

/** @typedef {keyof typeof VOLUME} TipoDeSom */
/** padrao = de 0 a 10. A música começa no meio para dar para aumentar. @type {Record<TipoDeSom, { nome: string, dica: string, padrao: number }>} */
const VOLUMES = {
  musica: { nome: 'Música', dica: 'a de 8 bits, em cada lugar', padrao: 5 },
  efeitos: { nome: 'Efeitos', dica: 'golpes, chuva e toques de entrada', padrao: 10 },
  vozes: { nome: 'Vozes', dica: 'as gravações da turma', padrao: 10 }
};
const TIPOS_DE_SOM = /** @type {TipoDeSom[]} */ (Object.keys(VOLUMES));
const VOLUME_CHEIO = { ...VOLUME };                                      // quanto cada um vale no 10
const VOLUMES_PADRAO = { musica: VOLUMES.musica.padrao, efeitos: VOLUMES.efeitos.padrao, vozes: VOLUMES.vozes.padrao };
const volumes = lerVolumes();

function lerVolumes() {
  const guardados = lerGuardado('firma-volumes', /** @type {Partial<Record<TipoDeSom, number>>} */ ({}));
  const lidos = { ...VOLUMES_PADRAO };
  for (const tipo of TIPOS_DE_SOM) {
    const nivel = guardados[tipo];
    if (Number.isInteger(nivel) && nivel >= 0 && nivel <= 10) lidos[tipo] = nivel;
  }
  return lidos;
}

// No iPhone o site não muda o volume de uma gravação: ela só toca ou fica muda.
const vozSoLigaEDesliga = (() => { const audio = new Audio(); audio.volume = 0.5; return audio.volume !== 0.5; })();

function aplicarVolumes() {
  for (const tipo of TIPOS_DE_SOM) VOLUME[tipo] = VOLUME_CHEIO[tipo] * volumes[tipo] / 10;
  for (const audio of gravacoes.values()) ajustarVoz(audio);
}
aplicarVolumes();

/** @param {TipoDeSom} tipo @param {number} nivel de 0 a 10 */
function mudarVolume(tipo, nivel) {
  const antes = volumes[tipo];
  if (nivel === antes) return;
  volumes[tipo] = nivel;
  guardar('firma-volumes', volumes);
  aplicarVolumes();
  if (nivel > antes) {              // aumentou: a pessoa quer ouvir, então liga o que estava desligado
    if (!som.ligado) trocarSom();
    if (tipo === 'musica' && !musica.ligada) trocarMusica();
  }
  mostrarVolumes();
  if (tipo === 'efeitos') tocar('soco');
  if (tipo === 'vozes') tocarAmostra();
}

// Uma fala qualquer, para ouvir como ficou: de quem está na luta ou, sem gravação dela, de quem já gravou.
function tocarAmostra() {
  const pasta = [luta?.j1.ficha.pasta, luta?.j2.ficha.pasta, ...Object.keys(VOZES)].find((nome) => VOZES[nome]?.length);
  if (!pasta) return;
  const escolha = gravadasDe(pasta, 'escolha');
  tocarVoz('narrador', { pasta }, 'narrador', escolha.length ? escolha : VOZES[pasta]);
}

/* ==================== a tela ==================== */

let telaDoVolume = 'menu';          // de onde ela foi aberta

function abrirVolume() {
  telaDoVolume = telaAtual();
  mostrarVolumes();
  mostrarTela('volume');
  $('volume-musica').focus();
}

function fecharVolume() {
  if (telaDoVolume === 'menu') { abrirMenu('opcoes'); return; }
  calar();                          // a amostra não continua na luta
  mostrarTela(telaDoVolume);
  $('volume-pausa').focus();
}

function criarVolumes() {
  for (const tipo of TIPOS_DE_SOM) {
    const linha = document.createElement('label');
    linha.className = 'volume';
    linha.innerHTML = `<span>${VOLUMES[tipo].nome}<small>${VOLUMES[tipo].dica}</small></span><input type="range" id="volume-${tipo}" min="0" max="10" step="1"><b></b>`;
    const barra = linha.querySelector('input');
    barra.addEventListener('input', () => mudarVolume(tipo, Number(barra.value)));
    $('volumes').append(linha);
  }
}

function mostrarVolumes() {
  for (const tipo of TIPOS_DE_SOM) {
    const barra = /** @type {HTMLInputElement} */ ($(`volume-${tipo}`));
    const escrito = volumes[tipo] ? `${volumes[tipo] * 10}%` : 'Mudo';
    barra.value = String(volumes[tipo]);
    barra.style.setProperty('--cheio', `${volumes[tipo] * 10}%`);
    barra.setAttribute('aria-valuetext', escrito);
    barra.nextElementSibling.textContent = escrito;
  }
  $('volume-dica').textContent = !som.ligado ? 'O som está desligado. Aumente qualquer um para ligar.'
    : !musica.ligada ? 'A música está desligada. Aumente a dela para ligar.'
    : vozSoLigaEDesliga ? 'Neste aparelho, as vozes só ficam ligadas ou mudas.' : '';
}

function voltarVolumes() {
  Object.assign(volumes, VOLUMES_PADRAO);
  guardar('firma-volumes', volumes);
  aplicarVolumes();
  mostrarVolumes();
}

