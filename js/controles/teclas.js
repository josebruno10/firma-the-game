// As teclas de cada jogador, a tela de comandos e a troca de teclas e botões. A tabela da tela sai daqui,
// e não do index.html, porque mostra o que a pessoa escolheu. As trocas ficam guardadas no navegador.

// Usa a posição da tecla (event.code), então funciona com Caps Lock ligado.
/** @type {Record<string, [dono: 'j1' | 'j2', comando: NomeComando]>} */
const TECLAS_PADRAO = {
  KeyA: ['j1', 'esquerda'], KeyD: ['j1', 'direita'], KeyW: ['j1', 'pular'], KeyS: ['j1', 'abaixar'],
  KeyF: ['j1', 'soco'], KeyG: ['j1', 'chute'], KeyH: ['j1', 'atacar'],
  KeyR: ['j1', 'forte'], KeyT: ['j1', 'especial'], KeyY: ['j1', 'esquivar'], Space: ['j1', 'defender'],
  KeyV: ['j1', 'agarrar'], KeyB: ['j1', 'provocar'], KeyC: ['j1', 'chamar'],
  ArrowLeft: ['j2', 'esquerda'], ArrowRight: ['j2', 'direita'], ArrowUp: ['j2', 'pular'], ArrowDown: ['j2', 'abaixar'],
  KeyK: ['j2', 'soco'], KeyL: ['j2', 'chute'], Semicolon: ['j2', 'atacar'],      // Semicolon é o Ç
  KeyI: ['j2', 'forte'], KeyO: ['j2', 'especial'], KeyP: ['j2', 'esquivar'], Enter: ['j2', 'defender'], NumpadEnter: ['j2', 'defender'],
  KeyJ: ['j2', 'agarrar'], KeyU: ['j2', 'provocar'], Comma: ['j2', 'chamar']
};

/** nomes = o que está escrito nas teclas que a pessoa trocou. @type {{ mapa: typeof TECLAS_PADRAO, nomes: Record<string, string> }} */
const teclado = lerGuardado('firma-teclas', { mapa: { ...TECLAS_PADRAO }, nomes: {} });

const NOMES_DAS_TECLAS = {
  Space: 'Espaço', Semicolon: 'Ç', Comma: ',', Period: '.', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓',
  Backspace: 'Apagar', ShiftLeft: 'Shift', ShiftRight: 'Shift dir.', Quote: '~', BracketLeft: '´', Delete: 'Del', PageUp: 'Pg ↑', PageDown: 'Pg ↓'
};
// Estas já fazem outra coisa no jogo ou no navegador.
const NAO_PODE = /^(Escape|Tab|CapsLock|Meta|Alt|Control|ContextMenu|F\d|KeyM$|PrintScreen|ScrollLock|Pause|NumLock)/;

const nomeDaTecla = (codigo) => teclado.nomes[codigo] ?? NOMES_DAS_TECLAS[codigo] ?? codigo.replace(/^(Key|Digit)/, '').replace('Numpad', 'Num ');
const teclaDe = (dono, comando) => Object.keys(teclado.mapa).find((codigo) => teclado.mapa[codigo][0] === dono && teclado.mapa[codigo][1] === comando);
const botaoDe = (comando) => Object.keys(BOTOES).find((i) => BOTOES[i] === comando);
const escritoNaTecla = (dono, comando) => nomeDaTecla(teclaDe(dono, comando));

/* ==================== tabela ==================== */

/** @type {{ nome: string, dica?: string, comandos: NomeComando[] }[]} */
const LINHAS_DOS_COMANDOS = [
  { nome: 'Andar', comandos: ['esquerda', 'direita'] },
  { nome: 'Pular e abaixar', comandos: ['pular', 'abaixar'] },
  { nome: 'Soco', dica: 'o mais rápido', comandos: ['soco'] },
  { nome: 'Chute', dica: 'abaixado, rasteira; no ar, voadora', comandos: ['chute'] },
  { nome: 'Golpe próprio', dica: 'um para cada lutador', comandos: ['atacar'] },
  { nome: 'Golpe forte', dica: 'lento, quebra a defesa e deixa tonto', comandos: ['forte'] },
  { nome: 'Especial', dica: 'com a barra verde cheia', comandos: ['especial'] },
  { nome: 'Defender', dica: 'segure; depois bata: contra-ataque', comandos: ['defender'] },
  { nome: 'Esquivar', dica: 'na hora certa, abre o counter', comandos: ['esquivar'] },
  { nome: 'Agarrar', dica: 'de perto; passa pela defesa', comandos: ['agarrar'] },
  { nome: 'Provocar', dica: 'enche um pouco a barra verde', comandos: ['provocar'] },
  { nome: 'Chamar o amigo', dica: 'uma vez por luta; em dupla, troca', comandos: ['chamar'] }
];

let trocandoTeclas = false;
/** O que está esperando a tecla ou o botão novo. @typedef {{ onde: 'j1' | 'j2' | 'controle', comando: NomeComando }} Espera */
/** @type {Espera | null} */
let esperando = null;

function mostrarComandos(aviso = '') {
  $('ajuda-titulo').textContent = trocandoTeclas ? 'Trocar as teclas' : 'Comandos';
  $('ajuda-combo').hidden = trocandoTeclas;
  $('ajuda-aviso').hidden = !trocandoTeclas;
  $('ajuda-aviso').textContent = aviso || (esperando ? `Aperte ${esperando.onde === 'controle' ? 'o botão novo no controle' : 'a tecla nova'}. Esc desiste.` : 'Escolha o que quer trocar. Se a tecla já tiver dono, os dois trocam de lugar.');
  $('teclas-padrao').hidden = !trocandoTeclas;
  $('comandos-tabela').classList.toggle('comandos--trocar', trocandoTeclas);
  const marcada = /** @type {HTMLElement} */ (document.activeElement).dataset.tecla;
  $('comandos-linhas').replaceChildren(...LINHAS_DOS_COMANDOS.map(({ nome, dica, comandos }) => {
    const linha = document.createElement('tr');
    linha.innerHTML = `<th scope="row">${nome}${dica ? ` <small>${dica}</small>` : ''}</th>`;
    for (const onde of /** @type {const} */ (['j1', 'j2', 'controle', 'toque'])) {
      const casa = document.createElement('td');
      casa.append(...comandos.map((comando) => criarTecla(onde, comando)));
      linha.append(casa);
    }
    return linha;
  }));
  if (marcada) marcarTecla(marcada);
}

// As linhas são refeitas a cada mudança: o foco volta para a casa em que estava.
/** @param {string} qual como "j1 soco" */
function marcarTecla(qual) {
  /** @type {HTMLElement} */ ($('comandos-linhas').querySelector(`[data-tecla="${qual}"]`))?.focus();
}

/** @param {'j1' | 'j2' | 'controle' | 'toque'} onde @param {NomeComando} comando */
function criarTecla(onde, comando) {
  const seta = SETAS_DO_CONTROLE[comando];
  const escrito = onde === 'toque' ? seta ?? NOMES_DO_TOQUE[comando] ?? 'Rosto' : onde === 'controle' ? seta ?? nomeDoBotao(botaoDe(comando)) : escritoNaTecla(onde, comando);
  const troca = trocandoTeclas && onde !== 'toque' && (onde !== 'controle' || (temControle() && !seta));      // os direcionais do controle não mudam
  const tecla = document.createElement(troca ? 'button' : 'kbd');
  tecla.textContent = escrito;
  if (onde === 'toque' && NOMES_DO_TOQUE[comando]) { tecla.className = 'no-toque'; tecla.dataset.comando = comando; }
  if (!troca) return tecla;
  const esta = esperando?.onde === onde && esperando.comando === comando;
  tecla.className = esta ? 'tecla tecla--esperando' : 'tecla';
  tecla.dataset.tecla = `${onde} ${comando}`;
  if (esta) tecla.textContent = '…';
  tecla.addEventListener('click', () => { esperando = { onde, comando }; tirarFoco(); mostrarComandos(); });
  return tecla;
}

/* ==================== troca ==================== */

function abrirTrocaDeTeclas() {
  telaDaAjuda = 'menu';
  trocandoTeclas = true;
  esperando = null;
  mostrarComandos();
  mostrarTela('ajuda');
  /** @type {HTMLElement} */ ($('comandos-linhas').querySelector('button')).focus();
}

// Terminou de esperar: a mesma casa da tabela fica marcada, com o que está valendo agora.
function pararDeEsperar(aviso = '') {
  const { onde, comando } = esperando;
  esperando = null;
  mostrarComandos(aviso);
  marcarTecla(`${onde} ${comando}`);
}

// A tecla passa para o comando novo. Se ela já era de outro, ele fica com a antiga: ninguém fica sem tecla.
/** @param {Record<string, any>} mapa @param {string} nova @param {string} antiga */
function trocarNoMapa(mapa, nova, antiga) {
  const outro = mapa[nova];
  mapa[nova] = mapa[antiga];
  if (nova === antiga) return;
  if (outro) mapa[antiga] = outro;
  else delete mapa[antiga];
}

/** @param {KeyboardEvent} evento */
function receberTecla({ code, key }) {
  const { onde, comando } = esperando;
  if (code === 'Escape') { pararDeEsperar(); return; }
  if (onde === 'controle') return;
  if (NAO_PODE.test(code)) { mostrarComandos('Essa já tem outra função. Aperte outra tecla ou Esc.'); return; }
  trocarNoMapa(teclado.mapa, code, teclaDe(onde, comando));
  if (key.length === 1 && key !== ' ') teclado.nomes[code] = key.toUpperCase();      // o que está escrito no teclado desta pessoa
  guardar('firma-teclas', teclado);
  tocar('confirmar');
  pararDeEsperar();
}

/** @param {number} botao posição no controle */
function receberBotao(botao) {
  const { onde, comando } = esperando;
  if (onde !== 'controle' || botao === 9) { pararDeEsperar(); return; }      // Start desiste
  if (botao > 11) return;                                                    // os direcionais não mudam
  trocarNoMapa(BOTOES, String(botao), botaoDe(comando));
  guardar('firma-controle', BOTOES);
  tocar('confirmar');
  pararDeEsperar();
}

function voltarAoPadrao() {
  teclado.mapa = { ...TECLAS_PADRAO };
  teclado.nomes = {};
  for (const i in BOTOES) delete BOTOES[i];
  Object.assign(BOTOES, BOTOES_PADRAO);
  guardar('firma-teclas', teclado);
  guardar('firma-controle', BOTOES);
  esperando = null;
  mostrarComandos('Tudo voltou a ser como era.');
}
