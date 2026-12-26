// Monta uma luta nova. Tudo o que muda durante ela fica no objeto "luta", explicado aqui.

// Tudo o que uma luta guarda. O que está vazio aqui é preenchido pelo arquivo citado do lado.
/** @param {Lutador} j1 @param {Lutador} j2 */
const novaLuta = (j1, j2) => ({
  j1, j2,
  /** O clima do lugar (clima.js). @type {Set<NomeDaCena>} */
  clima: new Set(noModo('cena')()),
  /** @type {{ pasta: string, espera: number, soltos: PerigoSolto[] } | null} só se a pessoa ligou (perigos.js) */
  perigos: null,
  antes: serie.passos,            // quanto durou o que já passou da melhor de três (serie.js)
  decisiva: true,                 // com este resultado a luta acaba mesmo?
  /** @type {Final | null} a finalização de agora (finalizacao.js) */
  final: null,
  saida: 0,                       // em que passo a luta que acabou dá lugar ao resultado
  /** @type {Set<NomeRegra>} */
  regras: new Set(noModo('regras')()),
  todos: [j1, j2],                // quem está em cena (turma.js)
  reservas: [],                   // quem espera a vez, na luta em dupla
  trocas: { 1: 0, 2: 0 },         // passos até o time poder trocar de novo
  /** @type {Record<number, { ficha: Ficha, usado: boolean } | null>} quem cada time pode chamar (amigo.js) */
  amigos: { 1: null, 2: null },
  amigo: null,                    // o último que veio ajudar
  torcida: [],                    // quem assiste, na ordem dos lugares do cenário (torcida.js)
  /** @type {Conta | null} o que a pessoa fez, para o perfil dela */
  conta: null,
  pc: null,                       // o chefão, contra duas pessoas
  computadores: contraComputador ? [new Computador(j2, noModo('nivel')())] : [],
  abertura: '',
  fase: 'preparar',               // (conversa ->) preparar -> lutando -> acabou
  passos: 0,
  tempo: TEMPO_DE_LUTA * 60,
  congelar: 0,                    // pausa curtinha no impacto
  tremor: 0,
  festa: 0,                       // passos que a torcida ainda vai comemorar
  faiscas: [],
  numeros: [],                    // o 6 e o 7 dos socos do Kevyn
  petalas: [],                    // no ar e no chão (petalas.js)
  janelas: [],                    // de terminal (janelas.js)
  caixas: [],                     // quadrados quicando (vitor-caixas.js)
  centraliza: null,               // alguém indo para a div do meio da tela
  agarrao: null,                  // quem agarrou quem, e há quantos passos (agarrao.js)
  ondas: [],                      // no chão ou código voando (professor.js)
  simbolos: [],                   // códigos que sobem em volta do Professor
  coracoes: [],                   // os que ele joga quando vence
  letreiro: null,                 // SIX SEVEN
  clarao: 0,                      // quanto falta da piscada do sumiço (lucas.js)
  corte: null,                    // corte que ainda vai abrir, no silêncio depois do acerto
  escuro: 0,                      // de 0 a 1: quanto a tela já apagou
  combos: [{ golpes: 0, passos: 0 }, { golpes: 0, passos: 0 }],
  nomes: [0, 0],                  // passos que o nome do golpe ainda fica na tela
  venceu: 0                       // o time que ganhou; 0 = empate, ou ainda não acabou
});

function comecarLuta() {
  calar();
  palco.classList.remove('treino', 'medindo');
  mundo.sobra = sobraDo(cenario);
  camera = 0;
  const [fichaJ1, fichaJ2] = [PERSONAGENS[escolhas.j1.indice], PERSONAGENS[escolhas.j2.indice]];
  const skinJ1 = roupas.j1[escolhas.j1.indice];
  let skinJ2 = roupas.j2[escolhas.j2.indice];
  if (fichaJ1 === fichaJ2 && skinJ1 === skinJ2) skinJ2 = (skinJ2 + 1) % fichaJ2.skins.length;    // para não confundir
  carregarSkin(fichaJ1, skinJ1);
  carregarSkin(fichaJ2, skinJ2);
  const j1 = new Lutador(fichaJ1, 300, 1, skinJ1);
  const j2 = new Lutador(fichaJ2, LARGURA - 300, -1, skinJ2);
  semear(noModo('semente')());
  prepararSerie();
  limparReplay();
  luta = novaLuta(j1, j2);
  luta.abertura = noModo('abertura')();
  if (serie.vale && (serie.round > 1 || luta.abertura === 'Preparar')) luta.abertura = nomeDoRound();
  luta.conta = serie.conta ?? abrirConta();
  serie.conta = luta.conta;
  noModo('comecou')();
  aplicarRegras();
  sortearAmigos();
  formarTorcida();
  prepararPerigos();
  mostrarSerie();
  if (serie.round === 1) guardarUltima();
  $('contagem').textContent = noModo('contagem')();
  $('combo1').textContent = $('combo2').textContent = '';
  $('golpe1').textContent = $('golpe2').textContent = '';
  esconderEntradas();
  $('parceiro').hidden = !luta.todos.some(({ lugar }) => lugar === 3);
  luta.todos.forEach(apresentar);
  mostrarAjudas();
  $('aviso').textContent = luta.abertura;
  Object.assign(lente, { zoom: 1, x: LARGURA / 2, y: ALTURA / 2 });
  palco.append($('legenda'));       // o resultado da luta anterior levou a legenda para a tela dele
  legendar();
  comecarConversa(sortearConversa(j1.ficha, rivalDe(j1).ficha));
  atualizarPlacar();
  tirarFoco();
  mostrarTela('luta');
}

// Coloca alguém no placar e deixa prontas a arte do especial e a voz.
/** @param {Lutador} lutador */
function apresentar(lutador) {
  const { lugar, ficha } = lutador;
  if (lutador.visita) return;
  prepararEntrada(lugar, lutador, rivalDe(lutador));
  prepararVozes(quemE(lutador), ficha);
  $(`nome${lugar}`).textContent = ficha.nome;
  $(`rotulo${lugar}`).textContent = noModo('rotulo')(lutador);
  if (lugar === 1) $('titulo1').textContent = tituloEmUso();
}
