// Treino livre: sem tempo e sem nocaute, com o combo e o dano na tela. Na pausa a pessoa escolhe o que o
// boneco faz, se a barra do especial fica sempre cheia e se quer ver a área de cada golpe.

MODOS.treinolivre = {
  treino: true,
  guiar: () => guiarTreinoLivre(),
  titulo: () => (vezDe('j1') === 'j2' ? 'Quem vai ser o boneco?' : 'Escolha seu larper'),
  voltar: () => abrirMenu('treino'),
  regras: () => [],
  amigo: (time) => time === 1,
  rotulo: (lutador) => (lutador.time === 1 ? 'J1' : 'Boneco'),
  comecou() {
    luta.treino = { ultimo: null, acertos: [], combo: 0, dano: 0, melhor: 0, guarda: 0 };
    palco.classList.add('medindo');
    medir();
  }
};

// Tudo o que os treinos precisam saber da luta passa por aqui.
/** @param {{ atacante: Lutador, tipo?: string, [resto: string]: any }} oQue */
function anotarNoTreino(oQue) {
  if (!luta.treino) return;
  luta.treino.ultimo = oQue;
  luta.treino.acertos.push(oQue);
}

/** Volta quando o boneco sai do combo. A vida nunca chega perto do fim de uma barra, que interromperia tudo. */
/** @param {Lutador} lutador */
function encherVida(lutador) {
  const { vida, vidaCheia, vidaPorBarra, apanhou } = lutador;
  lutador.vida = Math.min(vidaCheia, Math.max(vidaCheia - vidaPorBarra / 2, vida + (apanhou === 0 ? 5 : 0)));
}

/* ==================== o boneco ==================== */

/** @type {{ nome: string, faz: (boneco: Lutador, treino: any) => void }[]} */
const BONECOS = [
  { nome: 'parado', faz() {} },
  { nome: 'abaixado', faz: ({ comandos }) => { comandos.abaixar = true; } },
  { nome: 'pulando', faz: ({ comandos }) => { comandos.pular = 2; } },
  { nome: 'defendendo', faz: ({ comandos }) => { comandos.defender = true; } },
  // Se o combo tiver um buraco, ele defende: o que entrou até o fim é combo de verdade.
  { nome: 'defende se puder', faz(boneco, treino) { treino.guarda = boneco.apanhou > 0 ? 60 : Math.max(0, treino.guarda - 1); boneco.comandos.defender = treino.guarda > 0; } },
  { nome: 'esquivando', faz(boneco) { const { golpe, quadro, jaAcertou } = luta.j1; if (golpe && !jaAcertou && quadro >= golpe.quadroAcerto - 1) boneco.comandos.esquivar = 2; } },
  { nome: 'atacando', faz(boneco, treino) { const tipos = ['soco', 'chute', 'forte']; bonecoAtaca(tipos[Math.floor(luta.passos / 150) % 3])(boneco, treino); } },
  { nome: 'lutando', faz(boneco, treino) { (treino.pc ??= new Computador(boneco)).pensar(luta.j1); } }
];

// O que a pessoa deixou ligado na pausa vale até ela sair do jogo.
const treinoLivre = { boneco: 0, barra: true, areas: false };

function guiarTreinoLivre() {
  const { treino, j1, j2 } = luta;
  for (const lutador of [j1, j2]) encherVida(lutador);
  if (treinoLivre.barra && !j1.atacando) j1.energia = ENERGIA_CHEIA;
  for (const nome of SEGURADOS) j2.comandos[nome] = false;
  BONECOS[treinoLivre.boneco].faz(j2, treino);
  if (luta.todos.length === 2 && luta.amigos[1].usado) { sortearAmigo(1); mostrarAjuda(j1); }      // aqui o amigo vem quantas vezes quiser

  for (const { dano, defendeu, combo } of treino.acertos) {
    if (defendeu || !dano) continue;
    treino.dano = combo <= 1 ? dano : treino.dano + dano;
    treino.combo = combo;
    treino.golpe = dano;
    treino.melhor = Math.max(treino.melhor, treino.dano);
  }
  if (treino.acertos.length) medir();
  treino.acertos = [];
  atualizarPlacar();
}

function medir() {
  const { golpe = 0, combo, dano, melhor } = luta.treino;
  for (const [nome, valor] of Object.entries({ golpe, combo, dano, melhor })) $(`medidor-${nome}`).textContent = String(valor);
}

/* ==================== na pausa ==================== */

function mostrarAjustesDoTreino() {
  $('pausa-treino').hidden = modo !== 'treinolivre';
  $('treino-boneco').textContent = `Boneco: ${BONECOS[treinoLivre.boneco].nome}`;
  $('treino-barra').textContent = `Barra sempre cheia: ${treinoLivre.barra ? 'sim' : 'não'}`;
  $('treino-areas').textContent = `Ver a área dos golpes: ${treinoLivre.areas ? 'sim' : 'não'}`;
}

function mudarBoneco() {
  treinoLivre.boneco = (treinoLivre.boneco + 1) % BONECOS.length;
  soltarBoneco();
  mostrarAjustesDoTreino();
}

/** @param {'barra' | 'areas'} nome */
function ligarNoTreino(nome) {
  treinoLivre[nome] = !treinoLivre[nome];
  mostrarAjustesDoTreino();
}

// Em verde, onde cada um pode ser atingido; em vermelho, onde o golpe está pegando agora.
/** @param {Lutador} lutador */
function desenharAreas(lutador) {
  const pintar = ({ esquerda, direita, topo, base }, cor) => {
    ctx.fillStyle = `rgb(${cor} / 0.35)`;
    ctx.fillRect(esquerda, topo, direita - esquerda, base - topo);
    ctx.strokeStyle = `rgb(${cor})`;
    ctx.lineWidth = 2;
    ctx.strokeRect(esquerda, topo, direita - esquerda, base - topo);
  };
  if (!lutador.intocavel) pintar(lutador.corpo, '155 227 106');
  const { golpe, quadro } = lutador;
  if (!golpe || golpe.liga || golpe.quica || golpe.certeiro) return;
  const dura = golpe.voa || golpe.aereo ? Infinity : ((golpe.vezes ?? 1) - 1) * (golpe.aCada ?? 1);
  if (quadro >= golpe.quadroAcerto && quadro <= golpe.quadroAcerto + dura && !(golpe.voa && lutador.flecha === 0)) pintar(lutador.areaDoGolpe, '224 58 90');
}
