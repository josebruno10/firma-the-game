// Luta em dupla: cada lado leva dois larpers e troca quando quiser. Cada um tem uma barra de vida. Quem
// está fora recupera um pouco, e quando um cai o outro entra. Perde quem ficar sem ninguém.

const ESPERA_DA_TROCA = 150;        // passos entre uma troca e outra
const DESCANSA_A_CADA = 40;         // quem está fora ganha 1 de vida a cada tantos passos...
const DESCANSO_MAXIMO = 40;         // ...até isto a mais do que tinha quando saiu
const CAIDO = 70;                   // passos no chão antes de o parceiro entrar

/** Quem cada lado escolheu, na ordem de entrar. @typedef {{ indice: number, skin: number }} Escolhido */
/** @type {{ j1: Escolhido[], j2: Escolhido[] }} */
let duplas = { j1: [], j2: [] };

MODOS.dupla = {
  get escolheUm() { return contraComputador; },
  titulo: () => (duplas.j1.length === 1 ? 'E quem espera a vez?' : 'Quem começa a luta?'),
  escolheu: escolherDupla,
  voltar() {
    if (duplas.j1.length === 1) { duplas = { j1: [], j2: [] }; abrirSelecao(); }
    else sairDoModoDeDois('dupla');
  },
  regras: () => [],
  amigo: () => false,
  comecou: montarDuplas,
  resultado: (vencedor) => (!vencedor ? 'Empate' : `${doTime(luta.venceu).map(({ ficha }) => ficha.nome).join(' e ')} venceram`),
  aoSair() { duplas = { j1: [], j2: [] }; abrirSelecao(); }
};

// Os modos de duas pessoas perguntam primeiro contra quem ou com quem. No celular sem controle, só há um jeito.
function abrirModoDeDois(nome) {
  if (cabeQuantos() === 1) entrarNoModoDeDois(nome, true);
  else abrirMenu(nome);
}
function entrarNoModoDeDois(nome, contraPC) {
  duplas = { j1: [], j2: [] };
  entrarNoModo(nome, contraPC);
  abrirSelecao();
}
const sairDoModoDeDois = (nome) => abrirMenu(cabeQuantos() === 1 ? 'modos' : nome);

function escolherDupla() {
  if (duplas.j1.length !== 1) duplas = { j1: [], j2: [] };
  for (const quem of /** @type {const} */ (['j1', 'j2'])) {
    if (quem === 'j2' && contraComputador) continue;
    const { indice } = escolhas[quem];
    let skin = roupas[quem][indice];
    const { skins } = PERSONAGENS[indice];
    if (duplas[quem].some((outro) => outro.indice === indice && outro.skin === skin)) skin = (skin + 1) % skins.length;      // dois iguais, com roupas diferentes
    duplas[quem].push({ indice, skin });
  }
  if (duplas.j1.length === 1) { abrirSelecao(); return; }
  if (contraComputador) {
    const outros = PERSONAGENS.map((_, i) => i).filter((i) => !duplas.j1.some(({ indice }) => indice === i));
    duplas.j2 = embaralhar(outros).slice(0, 2).map((indice) => ({ indice, skin: Math.floor(Math.random() * PERSONAGENS[indice].skins.length) }));
  }
  for (const quem of /** @type {const} */ (['j1', 'j2'])) {
    const [{ indice, skin }] = duplas[quem];
    escolhas[quem].indice = indice;
    roupas[quem][indice] = skin;
    for (const um of duplas[quem]) carregarSkin(PERSONAGENS[um.indice], um.skin);
  }
  abrirCenarios();
}

function montarDuplas() {
  for (const quem of /** @type {const} */ (['j1', 'j2'])) {
    const titular = luta[quem];
    const { indice, skin } = duplas[quem][1];
    const reserva = new Lutador(PERSONAGENS[indice], titular.x, titular.lado, skin);
    reserva.comandos = titular.comandos;      // a mesma pessoa controla os dois
    titular.darBarras(1);
    reserva.darBarras(1);
    luta.reservas.push(reserva);
    prepararVozes(quem, reserva.ficha);
  }
}

/* ==================== troca ==================== */

// Quem está esperando a vez no time dele. Com tambemCaido, vale até quem já caiu.
/** @param {Lutador} lutador @returns {Lutador | undefined} */
const reservaDe = (lutador, tambemCaido = false) => luta.reservas.find((outro) => outro.time === lutador.time && (outro.vivo || tambemCaido));

/** @param {Lutador} lutador */
const podeTrocar = (lutador) => lutador.livre && lutador.noChao && luta.trocas[lutador.time] === 0 && !luta.agarrao && !luta.centraliza;

/** @param {Lutador} sai @param {Lutador} entra */
function trocarDeLutador(sai, entra) {
  const { x, lado, time, quem } = sai;
  luta.reservas = luta.reservas.map((outro) => (outro === entra ? sai : outro));
  luta.todos = luta.todos.map((outro) => (outro === sai ? entra : outro));
  luta[quem] = entra;
  for (const computador of luta.computadores) if (computador.lutador === sai) computador.lutador = entra;
  luta.trocas[time] = ESPERA_DA_TROCA;
  luta.janelas = luta.janelas.filter(({ lutador }) => lutador !== sai);
  if (sai.vivo) {                   // quem sai pula fora: é só um desenho, porque o de verdade já está descansando
    const desenho = new Lutador(sai.fichaDoComeco, x, lado, sai.skin);
    Object.assign(desenho, { ficha: sai.ficha, visita: true, cena: 'saindo', time, cor: sai.cor, lugar: sai.lugar });
    luta.todos = [...luta.todos, desenho];
  } else baque(x);
  for (const rival of rivaisDe(entra)) rival.lento = false;       // as pétalas de quem saiu param de atrapalhar
  sai.descansar();
  Object.assign(entra, { x, lado, y: CHAO - DO_ALTO, cena: 'chegando' });
  tocar('trocar');
  apresentar(entra);
  mostrarAjuda(entra);
  atualizarPlacar();
}

// A cada passo: a espera entre as trocas, a vida de quem descansa e a entrada de quem sobrou.
function cuidarDasDuplas() {
  if (luta.reservas.length === 0) return;
  for (const time of [1, 2]) if (luta.trocas[time] > 0) luta.trocas[time]--;
  if (luta.passos % DESCANSA_A_CADA === 0) {
    for (const lutador of luta.reservas) if (lutador.vivo && lutador.vida < lutador.teto) lutador.vida++;
    luta.todos.forEach((lutador) => { if (!lutador.visita) mostrarAjuda(lutador); });
  }
  for (const lutador of luta.todos) {
    if (lutador.vivo || lutador.visita || ++lutador.caido < CAIDO) continue;
    const parceiro = reservaDe(lutador);
    if (parceiro) trocarDeLutador(lutador, parceiro);
  }
}
