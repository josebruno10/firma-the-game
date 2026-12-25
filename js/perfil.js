// O perfil de quem joga neste aparelho: os títulos que ganhou, o que está usando e os números das lutas.
// O título aparece embaixo do nome durante a luta. Só contam as lutas de uma pessoa contra o computador:
// com duas no mesmo aparelho, não dá para saber de quem é o perfil.

/* ==================== conquistas ====================
   Para criar uma, acrescente uma linha.
     titulo -> o que a pessoa ganha. Com dois, vale o do jeito que ela escolheu na tela de títulos
     como   -> o que fazer para ganhar
     ganhou -> recebe a conta da luta que acabou e o perfil, e diz se ganhou. Sem ele, quem dá é o arquivo
               daquele modo, com conquistar(id) */

const QUASE_NADA = 14;              // vida: um décimo de uma barra
const RAPIDO = 25;                  // segundos
const COLECAO = 15;                 // títulos
const CHUTES = ['chute', 'rasteira', 'voadora'];

/** @type {Conquista[]} */
const CONQUISTAS = [
  { id: 'calouro', titulo: ['Calouro', 'Caloura'], como: 'Vença a primeira luta', ganhou: ({ venceu }) => venceu },
  { id: 'intocavel', titulo: 'Intocável', como: 'Vença sem perder vida', ganhou: ({ venceu, comum, levou }) => venceu && comum && levou === 0 },
  { id: 'chutes', titulo: 'Pé de Ferro', como: 'Vença só com chutes', ganhou: ({ venceu, comum, golpes }) => venceu && comum && Object.keys(golpes).every((tipo) => CHUTES.includes(tipo)) },
  { id: 'rasteira', titulo: ['Rei da Rasteira', 'Rainha da Rasteira'], como: 'Acerte 5 rasteiras em uma luta', ganhou: ({ golpes }) => golpes.rasteira >= 5 },
  { id: 'voadora', titulo: 'Asa-Delta', como: 'Acerte 3 voadoras em uma luta', ganhou: ({ golpes }) => golpes.voadora >= 3 },
  { id: 'agarrao', titulo: 'Abraço de Urso', como: 'Termine a luta com um agarrão', ganhou: ({ venceu, ultimo }) => venceu && ultimo === 'agarrar' },
  { id: 'combo', titulo: 'Mão Pesada', como: 'Faça um combo de 5 golpes', ganhou: ({ maiorCombo }) => maiorCombo >= 5 },
  { id: 'desvios', titulo: 'Fantasma', como: 'Desvie 5 vezes sem apanhar', ganhou: ({ maisSeguidos }) => maisSeguidos >= 5 },
  { id: 'counter', titulo: 'Na Hora Certa', como: 'Acerte 3 counters em uma luta', ganhou: ({ counters }) => counters >= 3 },
  { id: 'provocar', titulo: ['Debochado', 'Debochada'], como: 'Provoque 3 vezes e vença', ganhou: ({ venceu, provocou }) => venceu && provocou >= 3 },
  { id: 'porumfio', titulo: 'Por um Fio', como: 'Vença com quase nada de vida', ganhou: ({ venceu, comum, vida }) => venceu && comum && vida <= QUASE_NADA },
  { id: 'virada', titulo: 'De Virada', como: 'Fique uma barra atrás e vença', ganhou: ({ venceu, comum, atras }) => venceu && comum && atras },
  { id: 'relampago', titulo: 'Relâmpago', como: `Vença em menos de ${RAPIDO} segundos`, ganhou: ({ venceu, comum, tempo }) => venceu && comum && tempo < RAPIDO * 60 },
  { id: 'amigo', titulo: 'Amigo é pra Isso', como: 'O amigo dá o golpe final', ganhou: ({ venceu, ultimo }) => venceu && ultimo === 'amigo' },
  { id: 'coringa', titulo: 'Coringa', como: 'Vença com todos os larpers', ganhou: (_, { com }) => PERSONAGENS.every(({ pasta }) => com[pasta]?.vitorias > 0) },
  { id: 'insano', titulo: ['Insano', 'Insana'], como: 'Vença o computador no Insano', ganhou: ({ venceu, comum, insano }) => venceu && comum && insano },
  { id: 'nota10', titulo: 'Nota 10', como: 'Vença o Professor no Insano', ganhou: ({ venceu, comum, insano, contra }) => venceu && comum && insano && contra.includes('professor') },
  { id: 'zerador', titulo: ['O Zerador', 'A Zeradora'], como: 'Zere o Arcade' },
  { id: 'sobrevivente', titulo: 'Sobrevivente', como: 'Derrube 8 na Sobrevivência' },
  { id: 'pontual', titulo: 'Pontual', como: 'Vença o desafio 3 dias seguidos' },
  { id: 'campeao', titulo: ['Campeão', 'Campeã'], como: 'Ganhe um torneio' },
  { id: 'chefao', titulo: 'Caça-Chefe', como: 'Vença o Dois contra o chefão' },
  { id: 'parceria', titulo: 'Parceria', como: 'Vença em dupla sem ninguém cair', ganhou: ({ venceu, emDupla, caidos }) => venceu && emDupla && caidos === 0 },
  { id: 'missoes', titulo: ['Mestre dos Combos', 'Mestra dos Combos'], como: 'Complete as missões de um larper' },
  { id: 'estilo', titulo: ['Estiloso', 'Estilosa'], como: 'Monte um visual no Personalizar' },
  { id: 'foto', titulo: 'Paparazzi', como: 'Guarde uma foto da vitória' },
  { id: 'segredo', titulo: 'Caça-Tesouro', como: 'Ache o segredo da tela inicial' },
  { id: 'colecao', titulo: ['Colecionador', 'Colecionadora'], como: `Junte ${COLECAO} títulos` }
];

/** @returns {Perfil} */
const lerPerfil = () => ({
  titulo: '', jeito: 0, ganhas: {}, com: {}, contra: {}, golpes: {},
  desvios: 0, counters: 0, provocou: 0, maiorCombo: 0, sequencia: 0, maiorSequencia: 0, tempo: 0,
  ...lerGuardado('firma-perfil', {})
});
const guardarPerfil = (perfil) => guardar('firma-perfil', perfil);

/** @param {Conquista} conquista */
const escreverTitulo = ({ titulo }, jeito = lerPerfil().jeito) => (typeof titulo === 'string' ? titulo : titulo[jeito]);

// O título que aparece embaixo do nome. No torneio não tem, porque cada luta é de uma pessoa.
function tituloEmUso() {
  const { titulo, ganhas, jeito } = lerPerfil();
  const conquista = CONQUISTAS.find(({ id }) => id === titulo && ganhas[id]);
  return conquista && modo !== 'torneio' ? escreverTitulo(conquista, jeito) : '';
}

/** @param {string} id */
function conquistar(id) {
  const perfil = lerPerfil();
  if (perfil.ganhas[id]) return;
  perfil.ganhas[id] = hoje();
  if (Object.keys(perfil.ganhas).length === 1) perfil.titulo = id;      // o primeiro já vai para baixo do nome
  guardarPerfil(perfil);
  const conquista = CONQUISTAS.find((uma) => uma.id === id);
  premiar({ selo: 'Título novo!', titulo: escreverTitulo(conquista), como: conquista.como });
  if (Object.keys(perfil.ganhas).length >= COLECAO) conquistar('colecao');
}

/** @typedef {{ selo: string, titulo: string, como: string }} Premio */
/** Os prêmios que acabaram de ser ganhos e ainda vão aparecer na tela. @type {Premio[]} */
const medalhas = [];

/** @param {Premio} premio */
function premiar(premio) {
  medalhas.push(premio);
  if (medalhas.length === 1) mostrarMedalha();
}

const TEMPO_DA_MEDALHA = 2800;      // milissegundos

function mostrarMedalha() {
  $('medalha').hidden = medalhas.length === 0;
  if (medalhas.length === 0) return;
  const { selo, titulo, como } = medalhas[0];
  $('medalha-selo').textContent = selo;
  $('medalha-titulo').textContent = titulo;
  $('medalha-como').textContent = como;
  tocar('medalha');
  setTimeout(() => { medalhas.shift(); mostrarMedalha(); }, TEMPO_DA_MEDALHA);
}

/* ==================== a conta da luta ==================== */

// O que a pessoa fez nesta luta. É null quando a luta não conta: com duas pessoas ou no treino.
/** @returns {Conta | null} */
const abrirConta = () => (!contraComputador || noModo('treino') ? null : {
  golpes: {}, desvios: 0, seguidos: 0, maisSeguidos: 0, counters: 0, provocou: 0, maiorCombo: 0, levou: 0, atras: false, ultimo: ''
});

/** @param {Lutador} lutador */
const ehDaPessoa = (lutador) => lutador.time === 1 && !lutador.visita && !controladoPeloPC(lutador);

/** @param {Lutador} atacante @param {Lutador} alvo @param {NomeAtaque} tipo */
function contarGolpe(atacante, alvo, tipo, dano, defendeu, counter) {
  const { conta } = luta;
  if (!conta) return;
  if (alvo.time === 1) {
    if (dano === 0 || !ehDaPessoa(alvo)) return;
    conta.levou += dano;
    conta.seguidos = 0;
    if (alvo.barras < rivalDe(alvo).barras) conta.atras = true;
    return;
  }
  if (defendeu) return;
  conta.ultimo = atacante.visita ? 'amigo' : tipo;
  if (atacante.visita) tipo = /** @type {any} */ ('amigo');
  else if (!ehDaPessoa(atacante)) return;
  conta.golpes[tipo] = (conta.golpes[tipo] ?? 0) + 1;
  if (counter) conta.counters++;
}

/** @param {Lutador} lutador quem desviou */
function contarDesvio(lutador) {
  const { conta } = luta;
  if (!conta || !ehDaPessoa(lutador)) return;
  conta.desvios++;
  conta.maisSeguidos = Math.max(conta.maisSeguidos, ++conta.seguidos);
}

/** @param {Lutador} lutador */
function contarProvocacao(lutador) {
  if (luta.conta && ehDaPessoa(lutador)) luta.conta.provocou++;
}

// A luta acabou: soma tudo no perfil e vê se veio algum título.
function fecharConta() {
  const { conta } = luta;
  if (!conta) return;
  const perfil = lerPerfil();
  const venceu = luta.venceu === 1;
  const meus = doTime(1).filter((lutador) => !controladoPeloPC(lutador));
  const deles = doTime(2);
  const somar = (onde, lutadores, nome, valeu) => {
    for (const { fichaDoComeco: { pasta } } of lutadores) {
      const antes = onde[pasta] ?? { lutas: 0 };
      onde[pasta] = { ...antes, lutas: antes.lutas + 1, [nome]: (antes[nome] ?? 0) + Number(valeu) };
    }
  };
  somar(perfil.com, meus, 'vitorias', venceu);
  somar(perfil.contra, deles, 'derrotas', luta.venceu === 2);
  for (const tipo in conta.golpes) perfil.golpes[tipo] = (perfil.golpes[tipo] ?? 0) + conta.golpes[tipo];
  for (const nome of ['desvios', 'counters', 'provocou']) perfil[nome] += conta[nome];
  perfil.maiorCombo = Math.max(perfil.maiorCombo, conta.maiorCombo);
  perfil.sequencia = venceu ? perfil.sequencia + 1 : 0;
  perfil.maiorSequencia = Math.max(perfil.maiorSequencia, perfil.sequencia);
  perfil.tempo += tempoDaLuta();
  guardarPerfil(perfil);

  /** @type {Resumo} */
  const resumo = {
    ...conta, venceu, tempo: tempoDaLuta(), vida: luta.j1.vida, contra: deles.map(({ fichaDoComeco }) => fichaDoComeco.pasta),
    comum: luta.regras.size === 0 && !luta.pc && deles.reduce((total, { totalDeBarras }) => total + totalDeBarras, 0) >= BARRAS,
    insano: luta.computadores.some(({ lutador, nivel }) => lutador.time === 2 && nivel === DIFICULDADES.at(-1)),
    emDupla: meus.length > 1, caidos: meus.filter(({ vivo }) => !vivo).length
  };
  for (const { id, ganhou } of CONQUISTAS) if (ganhou?.(resumo, perfil)) conquistar(id);
}

/* ==================== tela dos títulos ==================== */

const quantosTitulos = () => `${Object.keys(lerPerfil().ganhas).length} de ${CONQUISTAS.length}`;

function abrirTitulos() {
  mostrarTitulos();
  mostrarTela('titulos');
  const [usado] = $('titulos').querySelectorAll('[aria-pressed="true"]');
  /** @type {HTMLElement} */ (usado ?? $('titulos').firstElementChild).focus();
}

function mostrarTitulos() {
  const { titulo, ganhas, jeito } = lerPerfil();
  $('titulos').replaceChildren(...CONQUISTAS.map((conquista) => {
    const ganha = Boolean(ganhas[conquista.id]);
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = ganha ? 'titulo titulo--ganho' : 'titulo';
    botao.innerHTML = '<b></b><small></small>';
    botao.querySelector('b').textContent = escreverTitulo(conquista, jeito);
    botao.querySelector('small').textContent = conquista.como;
    if (ganha) botao.setAttribute('aria-pressed', String(conquista.id === titulo));
    botao.addEventListener('click', () => { if (ganha) usarTitulo(conquista.id); });
    return botao;
  }));
  $('titulos-dica').textContent = Object.keys(ganhas).length ? 'Escolha um dos seus para aparecer embaixo do nome.' : 'Ganhe lutas contra o computador para liberar.';
  $('titulos-jeito').textContent = ['No masculino', 'No feminino'][jeito];
}

// Escolher de novo o que já está em uso tira o título.
function usarTitulo(id) {
  const perfil = lerPerfil();
  perfil.titulo = perfil.titulo === id ? '' : id;
  guardarPerfil(perfil);
  tocar('confirmar');
  mostrarTitulos();
  /** @type {HTMLElement} */ ($('titulos').children[CONQUISTAS.findIndex((conquista) => conquista.id === id)]).focus();
}

function trocarJeito() {
  const perfil = lerPerfil();
  perfil.jeito = 1 - perfil.jeito;
  guardarPerfil(perfil);
  mostrarTitulos();
}

/* ==================== tela dos números ==================== */

const NOMES_DOS_TIPOS = { soco: 'soco', chute: 'chute', rasteira: 'rasteira', voadora: 'voadora', agarrar: 'agarrão', atacar: 'golpe próprio', forte: 'golpe forte', especial: 'especial', amigo: 'ajuda do amigo' };

// A chave com o maior número, ou undefined se nenhum passa de zero.
/** @param {Record<string, number>} contagem */
function oMaior(contagem) {
  const [melhor] = Object.entries(contagem).sort(([, a], [, b]) => b - a);
  return melhor?.[1] > 0 ? melhor[0] : undefined;
}

const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

function abrirNumeros() {
  const { com, contra, golpes, desvios, counters, maiorCombo, maiorSequencia, tempo } = lerPerfil();
  const pegar = (onde, nome) => Object.fromEntries(Object.entries(onde).map(([pasta, valores]) => [pasta, valores[nome] ?? 0]));
  const lutas = Object.values(com).reduce((total, um) => total + um.lutas, 0);
  const vitorias = Object.values(com).reduce((total, um) => total + (um.vitorias ?? 0), 0);
  const fichaDe = (pasta) => PERSONAGENS.find((ficha) => ficha.pasta === pasta);
  const usado = oMaior(pegar(com, 'lutas'));
  const carrasco = oMaior(pegar(contra, 'derrotas'));

  $('destaques').replaceChildren(...[
    usado && criarDestaque('Quem você mais usa', fichaDe(usado), plural(com[usado].lutas, 'luta', 'lutas')),
    carrasco && criarDestaque('Quem mais ganha de você', fichaDe(carrasco), plural(contra[carrasco].derrotas, 'vez', 'vezes')),
    lutas > 0 && criarDestaque('Você venceu', null, `${vitorias} de ${plural(lutas, 'luta', 'lutas')}`, `${Math.round(vitorias / lutas * 100)}%`)
  ].filter(Boolean));

  $('numeros').replaceChildren(...PERSONAGENS.map((ficha) => {
    const { lutas: jogou = 0, vitorias: ganhou = 0 } = com[ficha.pasta] ?? {};
    const { derrotas = 0 } = contra[ficha.pasta] ?? {};
    const carta = document.createElement('div');
    carta.className = `degrau${jogou ? '' : ' degrau--vazio'}`;
    carta.innerHTML = `<canvas width="96" height="96"></canvas><strong style="--letras:${ficha.nome.length}">${ficha.nome}</strong>
      <small>${jogou ? `${ganhou} de ${jogou}` : 'sem lutas'}</small><small>${derrotas ? `tirou ${derrotas}` : '&nbsp;'}</small>`;
    desenharRetrato(carta.querySelector('canvas'), ficha, skinPadrao(ficha));
    return carta;
  }));

  const preferido = oMaior(golpes);
  $('numeros-texto').textContent = lutas === 0 ? 'Lute contra o computador para encher esta tela.' : [
    preferido && `Golpe preferido: ${NOMES_DOS_TIPOS[preferido]}`, `Maior combo: ${maiorCombo}`, `Vitórias seguidas: ${maiorSequencia}`,
    `Desvios: ${desvios}`, `Counters: ${counters}`, `Tempo lutando: ${minutos(Math.round(tempo / 60))}`
  ].filter(Boolean).join(' · ');
  mostrarTela('numeros');
  $('numeros-voltar').focus();
}

/** @param {Ficha | null} ficha sem ficha, o número grande fica no lugar do rosto */
function criarDestaque(titulo, ficha, texto, grande = '') {
  const caixa = document.createElement('div');
  caixa.className = 'destaque';
  caixa.innerHTML = `${ficha ? '<canvas width="96" height="96"></canvas>' : '<b></b>'}<p><small></small><strong></strong><span></span></p>`;
  if (ficha) desenharRetrato(caixa.querySelector('canvas'), ficha, skinPadrao(ficha));
  else caixa.querySelector('b').textContent = grande;
  caixa.querySelector('small').textContent = titulo;
  caixa.querySelector('strong').textContent = ficha?.nome ?? '';
  caixa.querySelector('span').textContent = texto;
  return caixa;
}
