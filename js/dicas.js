// Uma dica entre uma luta e outra: na tela do resultado, na escada do arcade e na chave do torneio.
// Quem acabou de perder recebe antes uma sobre o larper que venceu. Elas só se repetem depois que todas passaram.

/** @type {(string | (() => string))[]} */
const DICAS = [
  () => `Defendeu? Responda na hora com ${tecla('soco')} ou ${tecla('chute')}: esse golpe ninguém interrompe.`,
  () => `Esquive com ${tecla('esquivar')} bem na hora do golpe. O tempo para, e o seu próximo bate mais forte.`,
  () => `O golpe forte (${tecla('forte')}) quebra a defesa e deixa o outro tonto.`,
  () => `Quem só defende perde para o agarrão (${tecla('agarrar')}).`,
  () => `Foi agarrado? Aperte ${tecla('agarrar')} na hora para escapar.`,
  () => `Provocar (${tecla('provocar')}) enche um pouco a barra do especial. Faça de longe.`,
  () => `Emende: dois golpes leves, depois o próprio (${tecla('atacar')}) ou o forte (${tecla('forte')}).`,
  () => `Chame o amigo com ${tecla('chamar')} uma vez por luta: chega batendo forte e dá tempo de você emendar.`,
  'Muitos golpes passam por cima de quem está abaixado.',
  'Abaixado, o chute vira rasteira. No ar, ele vira voadora.',
  'A barra do especial enche batendo e apanhando. Quem está perdendo costuma ter ela antes.',
  'Cada barra de vida é um recomeço: ao perder uma, você fica protegido por um instante.',
  'Sair pulando toda hora é previsível. Ande, defenda e só depois pule.',
  () => `Deu nocaute? Aperte um golpe antes do resultado para finalizar. São cinco finais, um por botão.`,
  'Na tela do lugar dá para ligar a chuva, a noite e os perigos, e misturar tudo.',
  'O treino livre mostra o dano e a área de cada golpe.',
  'Cada larper tem uma lista de missões de combo em Treino.',
  () => `Os perigos do lugar também dão para defender (${tecla('defender')}).`
];

// Contra cada um, pela pasta.
/** @type {Record<string, string>} */
const DICAS_CONTRA = {
  ze: 'Contra o Zé: não pise nas pétalas dele, que deixam você mais lento.',
  vitor: 'Contra o Vitor: defenda ou pule o quadrado que quica. Da div do meio, só escapa quem esquiva na hora.',
  carol: 'Contra a Carol: a flecha vem reta e de longe. Abaixe ou esquive, e chegue perto.',
  baiano: 'Contra o Baiano: do sono só se escapa pulando. Se ele acordar, defenda mais.',
  lucas: 'Contra o Lucas: ele tem mais vida que os outros. Guarde o especial para a segunda barra.',
  ana: 'Contra a Aninha: a barra dela enche mais rápido. Espere o especial e desvie.',
  gabz: 'Contra o Gabz: ele rouba vida a cada golpe. Não troque soco com soco.',
  kevyn: 'Contra o Kevyn: ele é rápido e bate em sequência. Defenda e responda.',
  professor: 'Contra o Professor: pule a onda do machado e abaixe do código que voa.'
};

/** O que está escrito na tecla, no botão do controle ou na tela, para quem joga agora. @param {string} comando */
const tecla = (comando) => (controles.j1 !== null ? nomeDoBotao(botaoDe(comando)) : noToque() ? comando === 'chamar' ? 'o rosto dele' : NOMES_DO_TOQUE[comando] : escritoNaTecla('j1', comando));

/** As que ainda não apareceram. @type {number[]} */
let dicasNaFila = [];

/** @param {string} [contra] pasta de quem acabou de ganhar da pessoa */
function proximaDica(contra) {
  if (contra && DICAS_CONTRA[contra] && Math.random() < 0.6) return DICAS_CONTRA[contra];
  if (dicasNaFila.length === 0) dicasNaFila = embaralhar(DICAS.map((_, i) => i));
  const dica = DICAS[dicasNaFila.pop()];
  return typeof dica === 'string' ? dica : dica();
}

/** @param {string} lugar o id do parágrafo @param {string} [contra] */
function mostrarDica(lugar, contra) {
  $(lugar).innerHTML = '<b>Dica</b> <span></span>';
  $(lugar).querySelector('span').textContent = proximaDica(contra);
}
