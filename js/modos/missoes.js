// Missões de combo: uma lista de sequências para cada larper. A pessoa precisa acertar todos os golpes na
// ordem, um emendado no outro, sem o boneco escapar no meio. Usa o mesmo painel do tutorial.
//
//   golpes   -> a sequência: soco, chute, rasteira, voadora, atacar (o golpe próprio), forte e especial
//   acordado -> true quando a missão é no segundo modo do lutador
//   dica     -> uma ajuda, se a sequência tiver algum segredo

MODOS.missoes = {
  escolheUm: true,
  treino: true,
  guiar: () => guiarTreino(),
  titulo: () => 'Missões de quem?',
  escolheu: () => comecarMissoes(),
  voltar: () => abrirMenu('treino'),
  regras: () => [],
  cena: () => [],
  amigo: () => false
};

/** @typedef {{ golpes: NomeAtaque[], acordado?: boolean, dica?: string }} Missao */

/** As de todo mundo, da mais fácil para a mais difícil. @type {Missao[]} */
const MISSOES_COMUNS = [
  { golpes: ['soco', 'chute'] },
  { golpes: ['soco', 'soco', 'chute'] },
  { golpes: ['rasteira', 'soco', 'forte'] },
  { golpes: ['voadora', 'soco', 'chute'], dica: 'A voadora precisa pegar já descendo, perto do chão.' }
];

/** As de cada um, depois das comuns. @type {Record<string, Missao[]>} */
const MISSOES = {
  ze: [
    { golpes: ['chute', 'atacar', 'forte'] },
    { golpes: ['atacar', 'chute', 'atacar', 'forte'] },
    { golpes: ['atacar', 'atacar', 'especial'], acordado: true },
    { golpes: ['atacar', 'atacar', 'atacar', 'forte', 'especial'], acordado: true }
  ],
  vitor: [
    { golpes: ['chute', 'rasteira', 'forte'] },
    { golpes: ['atacar', 'soco', 'chute'], dica: 'O flex já está ligado: solte o quadrado de perto e vá atrás dele.' },
    { golpes: ['chute', 'soco', 'rasteira', 'forte'] },
    { golpes: ['voadora', 'chute', 'chute', 'forte'] }
  ],
  carol: [
    { golpes: ['soco', 'atacar', 'chute'] },
    { golpes: ['chute', 'atacar', 'especial'] },
    { golpes: ['chute', 'rasteira', 'chute', 'especial'] },
    { golpes: ['voadora', 'chute', 'atacar', 'especial'] }
  ],
  baiano: [
    { golpes: ['atacar', 'soco', 'atacar'] },
    { golpes: ['atacar', 'chute', 'especial'] },
    { golpes: ['chute', 'forte', 'especial'], acordado: true },
    { golpes: ['voadora', 'chute', 'rasteira', 'forte', 'especial'], acordado: true }
  ],
  lucas: [
    { golpes: ['soco', 'atacar'] },
    { golpes: ['chute', 'soco', 'forte'], dica: 'Ele some e aparece do outro lado: não precisa ir atrás.' },
    { golpes: ['atacar', 'forte', 'especial'] },
    { golpes: ['voadora', 'chute', 'forte', 'especial'], acordado: true }
  ],
  ana: [
    { golpes: ['atacar', 'soco', 'forte'] },
    { golpes: ['atacar', 'rasteira', 'especial'] },
    { golpes: ['atacar', 'chute', 'forte', 'especial'] },
    { golpes: ['chute', 'atacar', 'atacar', 'forte', 'especial'] }
  ],
  gabz: [
    { golpes: ['atacar', 'atacar', 'forte'] },
    { golpes: ['chute', 'atacar', 'especial'] },
    { golpes: ['atacar', 'chute', 'forte', 'especial'] },
    { golpes: ['atacar', 'rasteira', 'atacar', 'forte', 'especial'] }
  ],
  kevyn: [
    { golpes: ['atacar', 'atacar', 'forte'] },
    { golpes: ['atacar', 'atacar', 'especial'] },
    { golpes: ['soco', 'atacar', 'forte', 'especial'] },
    { golpes: ['atacar', 'chute', 'atacar', 'forte', 'especial'] }
  ],
  professor: [
    { golpes: ['chute', 'forte', 'especial'] },
    { golpes: ['chute', 'atacar', 'atacar', 'forte', 'especial'] },
    { golpes: ['voadora', 'atacar', 'especial'], acordado: true },
    { golpes: ['atacar', 'soco', 'atacar', 'forte', 'especial'], acordado: true }
  ]
};

/** @param {Ficha} ficha @returns {Missao[]} */
const missoesDe = ({ pasta }) => [...MISSOES_COMUNS, ...(MISSOES[pasta] ?? [])];

// Como cada golpe da sequência é feito. O que não está aqui é um botão só.
/** @type {Partial<Record<NomeAtaque, NomeComando[]>>} */
const COMO_FAZ = { rasteira: ['abaixar', 'chute'], voadora: ['pular', 'chute'] };
const NOMES_DA_SEQUENCIA = { ...NOMES_DOS_TIPOS, agarrar: 'agarrão' };

const escreverSequencia = (golpes) => golpes.map((golpe, i) =>
  `<span class="peca${i < (luta.treino.feitos ?? 0) ? ' peca--feita' : ''}">${(COMO_FAZ[golpe] ?? [golpe]).map(desenharTecla).join('')}</span>`).join('');

// Conta os golpes que entraram na ordem. Errou, defendeu ou o boneco escapou: volta para o começo.
/** @param {NomeAtaque[]} golpes */
const emSequencia = (golpes) => (treino) => {
  const antes = treino.feitos ?? 0;
  let feitos = luta.j2.apanhou === 0 ? 0 : antes;
  for (const { atacante, tipo, defendeu, primeiro } of treino.acertos) {
    if (atacante !== luta.j1 || !primeiro) continue;
    if (!defendeu && tipo === golpes[feitos]) feitos++;
    else feitos = !defendeu && tipo === golpes[0] ? 1 : 0;
  }
  treino.feitos = feitos;
  if (feitos !== antes) mostrarPasso();
  return feitos === golpes.length;
};

/** @param {Missao} missao @returns {PassoDoTutorial} */
function passoDaMissao({ golpes, acordado, dica }) {
  const nomes = golpes.map((golpe) => NOMES_DA_SEQUENCIA[golpe]);
  const texto = `${nomes.slice(0, -1).join(', ')} e ${nomes.at(-1)}, sem parar.`;
  return {
    titulo: `${golpes.length} golpes`, texto: `${texto[0].toUpperCase()}${texto.slice(1)}${dica ? ` ${dica}` : ''}`,
    golpes, acordado, usa: /** @type {NomeComando[]} */ ([...new Set(golpes.flatMap((golpe) => COMO_FAZ[golpe] ?? [golpe]))]),
    energia: golpes.includes('especial'), feito: emSequencia(golpes),
    boneco() { if (luta.j1.livre && luta.j1.ficha.golpes.atacar.versoes?.[0].liga) luta.j1.flex = luta.j1.ficha.golpes.atacar.versoes[0].liga; }      // o flex do Vitor já vem ligado
  };
}

/* ==================== o que já foi feito ==================== */

/** Por larper, as posições das missões completas. @returns {Record<string, number[]>} */
const missoesFeitas = () => lerGuardado('firma-missoes', {});
/** @param {Ficha} ficha */
const feitasDe = ({ pasta }) => missoesFeitas()[pasta] ?? [];
const comMissoesFeitas = () => PERSONAGENS.filter((ficha) => missoesDe(ficha).every((_, i) => feitasDe(ficha).includes(i))).map(({ pasta }) => pasta);

function quantasMissoes() {
  const feitas = Object.values(missoesFeitas()).reduce((total, lista) => total + lista.length, 0);
  return feitas ? `${feitas} de ${PERSONAGENS.reduce((total, ficha) => total + missoesDe(ficha).length, 0)}` : '';
}

function guardarMissao() {
  const ficha = luta.j1.fichaDoComeco;
  guardar('firma-missoes', { ...missoesFeitas(), [ficha.pasta]: [...new Set([...feitasDe(ficha), luta.treino.indice])] });
  if (missoesDe(ficha).every((_, i) => feitasDe(ficha).includes(i))) conquistar('missoes');
}

/* ==================== a luta ==================== */

function abrirMissoes() {
  entrarNoModo('missoes');
  abrirSelecao();
}

// Começa na primeira que falta. Se já fez todas, na primeira.
function comecarMissoes(de = -1) {
  const ficha = PERSONAGENS[escolhas.j1.indice];
  const missoes = missoesDe(ficha);
  const falta = missoes.findIndex((_, i) => !feitasDe(ficha).includes(i));
  chamarBoneco();
  comecarPassos(missoes.map(passoDaMissao), de >= 0 ? de : Math.max(0, falta));
}

function acabarMissoes() {
  const { fichaDoComeco: ficha } = luta.j1;
  const total = missoesDe(ficha).length;
  const feitas = feitasDe(ficha).length;
  luta.treino.pronto = -1;
  $('formado-titulo').textContent = feitas === total ? `${ficha.nome}: todas as missões!` : `${ficha.nome}: ${feitas} de ${total} missões`;
  $('formado-talento').textContent = feitas === total ? 'Agora é usar na luta: o computador no Insano quase não deixa espaço.' : 'As que faltam continuam guardadas. É só voltar aqui.';
  $('formado-dica').textContent = '';
  $('formado-basico').hidden = true;
  $('formado-repetir').textContent = feitas === total ? 'Repetir' : 'Fazer as que faltam';
  tocar('lutem');
  mostrarTela('formado');
}
