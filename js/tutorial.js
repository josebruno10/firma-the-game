// Tutorial: uma luta sem tempo e sem nocaute contra um boneco de treino.
// Cada passo diz o que apertar e termina quando a pessoa consegue fazer.

/** Onde a pessoa está jogando: teclas do J1, teclas do J2, controle ou tela. @type {'j1' | 'j2' | 'controle' | 'toque'} */
let aparelho = 'j1';

const NOMES_DAS_TECLAS = {
  Space: 'Espaço', Semicolon: 'Ç', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓'
};
const SETAS_DO_CONTROLE = { esquerda: '◄', direita: '►', pular: '▲', abaixar: '▼' };

const acertou = (tipo) => (t) => t.ultimo?.atacante === luta.j1 && t.ultimo.tipo === tipo;

/** @type {PassoDoTutorial[]} */
const PASSOS_DO_TUTORIAL = [
  {
    titulo: 'Andar', texto: 'Vá para a frente e para trás.', usa: ['esquerda', 'direita'],
    feito: (t) => {
      if (luta.j1.vx < 0) t.esquerda = (t.esquerda ?? 0) + 1;
      if (luta.j1.vx > 0) t.direita = (t.direita ?? 0) + 1;
      return t.esquerda > 12 && t.direita > 12;
    }
  },
  { titulo: 'Pular', texto: 'Com uma direção junto, você pula para o lado.', usa: ['pular'], feito: () => !luta.j1.noChao },
  {
    titulo: 'Abaixar', texto: 'Segure. Abaixado, o soco passa por cima de você.', usa: ['abaixar'],
    feito: (t) => { if (luta.j1.acao === 'abaixar') t.conta = (t.conta ?? 0) + 1; return t.conta > 30; }
  },
  { titulo: 'Soco', texto: 'É o golpe mais rápido. Chegue perto e acerte o boneco.', usa: ['soco'], feito: acertou('soco') },
  { titulo: 'Chute', texto: 'Alcança mais longe que o soco. Acerte o boneco.', usa: ['chute'], feito: acertou('chute') },
  { titulo: 'Rasteira', texto: 'Segure para baixo e chute.', usa: ['abaixar', 'chute'], juntos: true, feito: acertou('rasteira') },
  { titulo: 'Golpe próprio', texto: 'Cada lutador tem o seu. Acerte o boneco.', usa: ['atacar'], feito: acertou('atacar') },
  { titulo: 'Golpe forte', texto: 'O boneco está defendendo. O forte é lento, mas quebra a defesa e deixa tonto.', usa: ['forte'], boneco: (b) => { b.comandos.defender = true; }, feito: acertou('forte') },
  { titulo: 'Defender', texto: 'O boneco vai chutar. Segure: a defesa para tudo, menos o golpe forte.', usa: ['defender'], boneco: bonecoAtaca('chute'), feito: (t) => t.ultimo?.atacante === luta.j2 && t.ultimo.defendeu },
  { titulo: 'Contra-ataque', texto: 'Defenda o chute e solte um soco logo em seguida. O seu chega antes.', usa: ['defender', 'soco'], boneco: bonecoAtaca('chute'), feito: (t) => t.ultimo?.atacante === luta.j1 && t.ultimo.resposta === 'defesa' },
  { titulo: 'Esquivar', texto: 'Agora vem um golpe forte. Esquive bem na hora: antes ou depois não desvia.', usa: ['esquivar'], boneco: bonecoAtaca('forte'), feito: (t) => t.ultimo?.desviou && t.ultimo.atacante === luta.j2 },
  { titulo: 'Counter', texto: 'Desviou na hora? Bata em seguida: o golpe sai mais forte.', usa: ['esquivar', 'soco'], boneco: bonecoAtaca('forte'), feito: (t) => t.ultimo?.atacante === luta.j1 && t.ultimo.resposta === 'esquiva' },
  { titulo: 'Combo', texto: 'Quando um golpe acerta, emende outro na hora. Faça 3 seguidos, misturando à vontade.', usa: ['soco', 'chute', 'atacar'], feito: () => luta.j2.apanhou >= 3 },
  { titulo: 'Especial', texto: 'Na luta, a barra verde enche batendo, apanhando e defendendo. Aqui ela já está cheia: acerte o boneco.', usa: ['especial'], energia: true, feito: acertou('especial') }
];

// O boneco chega perto, avisa e ataca, repetindo até a pessoa conseguir.
function bonecoAtaca(tipo) {
  return (boneco, t) => {
    const distancia = luta.j1.x - boneco.x;
    const longe = Math.abs(distancia) > 125;
    boneco.comandos.direita = longe && distancia > 0;
    boneco.comandos.esquerda = longe && distancia < 0;
    if (longe && !boneco.atacando && !t.relogio) return;
    t.relogio = (t.relogio ?? 0) + 1;
    if (t.relogio === 1) $('aviso').textContent = 'Prepare-se';
    if (t.relogio === 60) { boneco.comandos[tipo] = MEMORIA_TECLA; $('aviso').textContent = 'Agora!'; }
    if (t.relogio === 100) $('aviso').textContent = '';
    if (t.relogio === 150) t.relogio = 0;
  };
}

function comecarTutorial() {
  contraComputador = true;            // todas as teclas e qualquer controle movem o J1
  // O boneco não pode ser alguém com golpe forte que pega quem esquiva: um dos passos é esquivar dele.
  escolhas.j2.indice = escolhas.j1.indice;
  do escolhas.j2.indice = (escolhas.j2.indice + 1) % PERSONAGENS.length;
  while (PERSONAGENS[escolhas.j2.indice].golpes.forte.pegaEsquiva);
  cenario = CENARIOS[0];
  comecarLuta();
  acabarConversa();
  luta.computador = null;
  luta.fase = 'lutando';
  luta.passos = 200;                  // sem a contagem do começo
  luta.treino = { indice: 0, ultimo: null, pronto: 0 };
  $('aviso').textContent = '';
  $('rotulo2').textContent = 'Boneco';
  palco.classList.add('treino');
  aparelho = noToque() ? 'toque' : temControle() ? 'controle' : 'j1';
  mostrarPasso();
}

// Chamada a cada passo da luta, no lugar do computador e do relógio.
function guiarTreino() {
  const { treino, j1, j2 } = luta;
  const passo = PASSOS_DO_TUTORIAL[treino.indice];
  const antes = j1.vida + j2.vida + j1.energia + j2.energia;
  for (const lutador of [j1, j2]) {   // ninguém perde aqui
    lutador.vida = Math.min(lutador.vidaCheia, Math.max(lutador.vidaCheia * 0.6, lutador.vida + (lutador.apanhou === 0 ? 2 : 0)));
  }
  j2.energia = 0;
  if (!j1.atacando) j1.energia = passo.energia ? ENERGIA_CHEIA : 0;
  if (j1.vida + j2.vida + j1.energia + j2.energia !== antes) atualizarPlacar();

  if (treino.pronto > 0) {
    if (--treino.pronto === 0) irParaPasso(treino.indice + 1);
  } else {
    j2.comandos.defender = false;
    passo.boneco?.(j2, treino);
    if (passo.feito(treino)) {
      treino.pronto = 60;
      soltarBoneco();
      tocar('confirmar');
      mostrarPasso();
    }
  }
  treino.ultimo = null;
  if (telaAtual() === 'luta') acenderTeclas();
}

function soltarBoneco() {
  for (const nome in luta.j2.comandos) luta.j2.comandos[nome] = SEGURADOS.includes(nome) ? false : 0;
  $('aviso').textContent = '';
}

function irParaPasso(indice) {
  soltarBoneco();
  if (indice >= PASSOS_DO_TUTORIAL.length) {
    luta.treino.pronto = -1;
    tocar('lutem');
    mostrarTela('formado');
    $('formado-lutar').focus();
    return;
  }
  luta.treino = { indice, ultimo: null, pronto: 0 };
  mostrarPasso();
}

/* ==================== painel ==================== */

function nomeDoComando(comando) {
  if (aparelho === 'controle') {
    return SETAS_DO_CONTROLE[comando] ?? nomeDoBotao(Object.keys(BOTOES).find((i) => BOTOES[i] === comando));
  }
  if (aparelho === 'toque') return SETAS_DO_CONTROLE[comando] ?? NOMES_DO_TOQUE[comando];
  const codigo = Object.keys(TECLAS).find((c) => TECLAS[c][0] === aparelho && TECLAS[c][1] === comando);
  return NOMES_DAS_TECLAS[codigo] ?? codigo.replace('Key', '');
}

function mostrarPasso() {
  const { indice, pronto } = luta.treino;
  const passo = PASSOS_DO_TUTORIAL[indice];
  const { nome } = luta.j1.ficha.golpes.atacar;
  const proprio = passo.usa[0] === 'atacar' && nome !== SEM_NOME ? ` (${nome})` : '';
  $('passo-numero').textContent = `${indice + 1} de ${PASSOS_DO_TUTORIAL.length}`;
  $('passo-titulo').textContent = pronto ? 'Muito bem!' : passo.titulo + proprio;
  $('passo-texto').textContent = (passo.usa[0] === 'atacar' && luta.j1.ficha.golpes.atacar.ajuda) || passo.texto;
  $('passo-teclas').innerHTML = passo.usa
    .map((comando) => `<kbd data-comando="${comando}">${nomeDoComando(comando)}</kbd>`)
    .join(passo.juntos ? ' + ' : ' ');
  $('painel').classList.toggle('feito', pronto > 0);
  $('painel').dataset.aparelho = aparelho;
  for (const botao of $('toque').querySelectorAll('[data-comando]')) {
    const { comando } = /** @type {HTMLElement} */ (botao).dataset;
    botao.classList.toggle('acesa', passo.usa.includes(/** @type {NomeComando} */ (NA_LUTA[comando] ?? comando)));
  }
  for (const peca of $('desenho-controle').querySelectorAll('[data-usa]')) {
    const comandos = /** @type {SVGElement} */ (peca).dataset.usa.split(' ');
    peca.classList.toggle('acesa', comandos.some((comando) => passo.usa.includes(/** @type {NomeComando} */ (comando))));
  }
}

// A tecla na tela muda de cor enquanto a pessoa aperta a tecla de verdade.
function acenderTeclas() {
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
