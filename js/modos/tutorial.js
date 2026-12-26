// Tutorial: uma luta sem tempo e sem nocaute contra um boneco de treino. A pessoa escolhe com quem treinar.
// Na primeira vez vêm os comandos básicos e depois os golpes de quem ela escolheu. Nas outras, só os golpes.
// Cada passo diz o que apertar e termina quando a pessoa consegue fazer.

MODOS.tutorial = {
  escolheUm: true,
  treino: true,
  guiar: () => guiarTreino(),
  titulo: () => 'Com quem quer treinar?',
  escolheu: () => comecarTutorial(),
  voltar: () => abrirMenu('treino'),
  regras: () => [],
  cena: () => [],
  amigo: () => false                  // só aparece no passo dele
};

/** Onde a pessoa está jogando: teclas do J1, teclas do J2, controle ou tela. @type {'j1' | 'j2' | 'controle' | 'toque'} */
let aparelho = 'j1';

const SETAS_DO_CONTROLE = { esquerda: '◄', direita: '►', pular: '▲', abaixar: '▼' };

/* ==================== o treino ==================== */

// O que a pessoa já fez fica guardado no navegador: 'basico' e a pasta de cada lutador.
/** @returns {string[]} */
const treinados = () => lerGuardado('firma-treino', []);
const guardarTreino = (nome) => guardar('firma-treino', [...new Set([...treinados(), nome])]);

function escolherTreino() {
  entrarNoModo('tutorial');         // contra o computador, todas as teclas e qualquer controle movem o J1
  abrirSelecao();
}

// Começa a luta contra o boneco. Ele é o próximo da lista com um golpe forte simples: um dos passos do
// tutorial é esquivar dele.
/** @param {Ficha} ficha */
const serveDeBoneco = ({ golpes: { forte } }) => !forte.voa && !forte.salto && !forte.surge && !forte.onda && !forte.pegaEsquiva;

function chamarBoneco() {
  escolhas.j2.indice = escolhas.j1.indice;
  do escolhas.j2.indice = (escolhas.j2.indice + 1) % PERSONAGENS.length;
  while (!serveDeBoneco(PERSONAGENS[escolhas.j2.indice]));
  cenario = CENARIOS[0];
  comecarLuta();
  acabarConversa();
  luta.computadores = [];
  luta.fase = 'lutando';
  luta.passos = 200;                  // sem a contagem do começo
}

function comecarTutorial(basico = !treinados().includes('basico')) {
  chamarBoneco();
  comecarPassos([...(basico ? BASICO : []), ...passosDe(luta.j1.ficha)], 0);
}

/** @param {PassoDoTutorial[]} passos */
function comecarPassos(passos, indice) {
  luta.treino = { passos, indice, ultimo: null, acertos: [], pronto: 0 };
  $('aviso').textContent = '';
  $('rotulo2').textContent = 'Boneco';
  palco.classList.add('treino');
  aparelho = noToque() ? 'toque' : temControle() ? 'controle' : 'j1';
  mostrarPasso();
}

// Chamada a cada passo da luta, no lugar do computador e do relógio.
function guiarTreino() {
  const { treino, j1, j2 } = luta;
  const passo = treino.passos[treino.indice];
  const antes = j1.vida + j2.vida + j1.energia + j2.energia;
  for (const lutador of [j1, j2]) encherVida(lutador);      // ninguém perde aqui
  j2.energia = 0;
  if (passo.amigo && luta.todos.length === 2 && luta.amigos[1]?.usado !== false) {      // se ele errar, dá para chamar de novo
    sortearAmigo(1);
    mostrarAjuda(j1);
  }
  if (passo.enche) {
    if (treino.ultimo?.atacante === j1) j1.ganharEnergia(12);      // mais depressa que na luta
  } else if (!j1.atacando) j1.energia = passo.energia ? ENERGIA_CHEIA : 0;
  if (j1.vida + j2.vida + j1.energia + j2.energia !== antes) atualizarPlacar();

  if (treino.pronto > 0) {
    if (--treino.pronto === 0) irParaPasso(treino.indice + 1);
  } else {
    if (j1.livre && Boolean(passo.acordado) !== (j1.ficha !== j1.fichaDoComeco)) {       // cada passo no modo certo
      j1.trocarDeModo();
      prepararEntrada(1, j1, j2);
    }
    j2.comandos.defender = false;
    passo.boneco?.(j2, treino);
    if (passo.feito(treino)) {
      treino.pronto = 60;
      if (modo === 'missoes') guardarMissao();
      soltarBoneco();
      tocar('confirmar');
      mostrarPasso();
    }
  }
  treino.ultimo = null;
  treino.acertos = [];
  if (telaAtual() === 'luta') acenderTeclas();
}

function soltarBoneco() {
  for (const nome in luta.j2.comandos) luta.j2.comandos[nome] = SEGURADOS.includes(nome) ? false : 0;
  $('aviso').textContent = '';
}

function irParaPasso(indice) {
  soltarBoneco();
  const { passos } = luta.treino;
  if (passos[indice - 1] === BASICO[BASICO.length - 1]) guardarTreino('basico');
  if (indice >= passos.length) { if (modo === 'missoes') acabarMissoes(); else formar(); return; }
  luta.treino = { passos, indice, ultimo: null, acertos: [], pronto: 0 };
  luta.amigos[1] = null;
  mostrarAjuda(luta.j1);
  mostrarPasso();
}

// Acabou: o talento, que não tem botão, e uma dica de como usar o lutador.
function formar() {
  const { nome, pasta, talento, golpes } = luta.j1.fichaDoComeco;
  guardarTreino(pasta);
  luta.treino.pronto = -1;
  $('formado-titulo').textContent = `${nome}: tutorial completo!`;
  $('formado-talento').textContent = golpes.especial.nome === SEM_NOME ? '' : `Talento ${TALENTOS[talento].nome}: ${TALENTOS[talento].dica}`;
  $('formado-dica').textContent = TREINOS[pasta]?.dica ?? '';
  $('formado-basico').hidden = false;
  $('formado-repetir').textContent = 'Repetir';
  tocar('lutem');
  mostrarTela('formado');
  $('formado-lutar').focus();
}

const noBasico = () => BASICO.includes(luta.treino.passos[luta.treino.indice]);

function pularBasico() {
  guardarTreino('basico');
  irParaPasso(BASICO.length);
}

/* ==================== painel ==================== */

function nomeDoComando(comando) {
  if (aparelho === 'controle') {
    return SETAS_DO_CONTROLE[comando] ?? nomeDoBotao(botaoDe(comando));
  }
  if (aparelho === 'toque') return SETAS_DO_CONTROLE[comando] ?? NOMES_DO_TOQUE[comando] ?? 'Rosto';
  return escritoNaTecla(aparelho, comando);
}

const desenharTecla = (comando) => `<kbd ${aparelho === 'toque' && NOMES_DO_TOQUE[comando] ? 'class="no-toque"' : ''} data-comando="${comando}">${nomeDoComando(comando)}</kbd>`;

function mostrarPasso() {
  const { passos, indice, pronto } = luta.treino;
  const passo = passos[indice];
  const antes = !noBasico() && passos[0] === BASICO[0] ? BASICO.length : 0;       // cada parte tem a sua contagem
  const parte = noBasico() ? 'Básico' : modo === 'missoes' ? `${luta.j1.fichaDoComeco.nome}, missão` : `${luta.j1.ficha.nome}:`;
  $('passo-numero').textContent = `${noBasico() ? `${parte}:` : parte} ${indice - antes + 1} de ${noBasico() ? BASICO.length : passos.length - antes}`;
  $('passo-titulo').textContent = pronto ? 'Muito bem!' : passo.titulo;
  $('passo-texto').textContent = passo.texto;
  $('passo-teclas').innerHTML = passo.golpes ? escreverSequencia(passo.golpes) : passo.usa.map(desenharTecla).join(passo.juntos ? ' + ' : ' ');
  $('painel').classList.toggle('feito', pronto > 0);
  $('painel').dataset.aparelho = aparelho;
  for (const botao of $('toque').querySelectorAll('[data-comando]')) {
    const { comando } = /** @type {HTMLElement} */ (botao).dataset;
    botao.classList.toggle('acesa', passo.usa.includes(/** @type {NomeComando} */ (NA_LUTA[comando] ?? comando)));
  }
  for (const peca of $('desenho-controle').querySelectorAll('g')) {
    const { usa, indice } = peca.dataset;          // os botões fazem o que a pessoa escolheu; os direcionais são sempre os mesmos
    const comandos = indice === undefined ? usa.split(' ') : [BOTOES[indice]];
    peca.classList.toggle('acesa', comandos.some((comando) => passo.usa.includes(/** @type {NomeComando} */ (comando))));
  }
}

// A tecla na tela muda de cor enquanto a pessoa aperta a tecla de verdade.
function acenderTeclas() {
  if (luta.treino.passos[luta.treino.indice].golpes) return;      // na missão, quem acende são os golpes que já entraram
  for (const tecla of $('passo-teclas').querySelectorAll('kbd')) {
    const { comando } = tecla.dataset;
    tecla.classList.toggle('apertada', Boolean(luta.j1.comandos[comando]) || luta.j1.acao === comando);
  }
}

// O painel acompanha a pessoa: mexeu no controle, mostra os botões; no teclado, as teclas.
function usouAparelho(qual) {
  if (aparelho === qual) return;
  aparelho = qual;
  if (luta?.treino && telaAtual() === 'luta') mostrarPasso();
}
