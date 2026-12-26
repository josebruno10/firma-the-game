// Regras malucas. Cada uma muda uma coisa da luta, e dá para ligar várias ao mesmo tempo.
// Quem diz quais valem é o modo de jogo (modos.js); na luta comum, são as da tela Modos malucos.

/** @type {{ id: NomeRegra, nome: string, dica: string }[]} */
const REGRAS = [
  { id: 'lua', nome: 'Gravidade de lua', dica: 'Pulos altos e quedas lentas' },
  { id: 'dobro', nome: 'Dobro de velocidade', dica: 'Tudo duas vezes mais rápido' },
  { id: 'especial', nome: 'Só especial', dica: 'A barra enche sozinha e só ele tira vida' },
  { id: 'umgolpe', nome: 'Um golpe e acabou', dica: 'Quem acertar primeiro ganha' },
  { id: 'cabecao', nome: 'Cabeção', dica: 'Todo mundo com a cabeça enorme' }
];

const LUA = { gravidade: 0.3, impulso: 0.78 };      // impulso multiplica a força do pulo
const ENCHE_SOZINHA = 0.7;          // energia por passo, no "Só especial"

/** As que a pessoa ligou na tela Modos malucos. @type {Set<NomeRegra>} */
const regrasLigadas = new Set();

/** @param {NomeRegra} id */
const valeRegra = (id) => luta?.regras.has(id) === true;

// Uma regra só aparece com o nome dela antes da luta.
const nomeDasRegras = () => (luta.regras.size > 1 ? 'Tudo maluco!' : REGRAS.find(({ id }) => valeRegra(id))?.nome);

// Chamada quando a luta é criada.
function aplicarRegras() {
  Object.assign(mundo, valeRegra('lua') ? LUA : { gravidade: GRAVIDADE, impulso: 1 });
  for (const lutador of [...luta.todos, ...luta.reservas]) {
    if (valeRegra('umgolpe')) lutador.totalDeBarras = lutador.vidaCheia = lutador.vida = 1;
    if (valeRegra('cabecao')) prepararCabeca(lutador.ficha, lutador.skin).catch(() => {});      // sem a imagem, a cabeça fica normal
  }
}

const passosPorVez = () => (valeRegra('dobro') ? 2 : 1);

// Até onde um pulo leva, na horizontal.
/** @param {Lutador} lutador */
const alcanceDoPulo = ({ velocidade, pulo }) => velocidade * pulo * mundo.impulso * 2 / mundo.gravidade;
