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

/* ==================== o que conta como feito ==================== */

const acertou = (tipo, vezes = 1) => (t) => {
  if (t.ultimo?.atacante === luta.j1 && t.ultimo.tipo === tipo) t.conta = (t.conta ?? 0) + 1;
  return t.conta >= vezes;
};
// Todos os acertos de um golpe que bate várias vezes.
const acertouTudo = (t) => t.ultimo?.atacante === luta.j1 && !t.ultimo.solto && luta.j1.acertos >= (t.ultimo.golpe.vezes ?? 1);
// Só com o que o golpe soltou, sem encostar.
const acertouDeLonge = (t) => t.ultimo?.atacante === luta.j1 && t.ultimo.solto && !t.ultimo.defendeu;

/* ==================== o que o boneco faz ==================== */

const bonecoDefende = (boneco) => { boneco.comandos.defender = true; };

// Foge até esta distância, para a pessoa treinar de longe. Na beirada, fica parado: quem se afasta é a pessoa.
const bonecoLonge = (distancia) => (boneco) => {
  const espaco = boneco.x - luta.j1.x;
  const lado = Math.sign(espaco);
  const foge = Math.abs(espaco) < distancia && limitarX(boneco.x + lado) !== boneco.x;
  boneco.comandos.direita = foge && lado > 0;
  boneco.comandos.esquerda = foge && lado < 0;
};

// O boneco chega perto, avisa e ataca, repetindo até a pessoa conseguir.
function bonecoAtaca(tipo, perto = 125) {
  return (boneco, t) => {
    const distancia = luta.j1.x - boneco.x;
    const longe = Math.abs(distancia) > perto;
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

/* ==================== comandos básicos, iguais para todos ==================== */

/** @type {PassoDoTutorial[]} */
const BASICO = [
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
  { titulo: 'Voadora', texto: 'Pule para cima do boneco e, caindo, solte um soco ou um chute.', usa: ['pular', 'chute'], feito: acertou('voadora') },
  { titulo: 'Defender', texto: 'O boneco vai chutar. Segure: a defesa para tudo, menos o golpe forte.', usa: ['defender'], boneco: bonecoAtaca('chute'), feito: (t) => t.ultimo?.atacante === luta.j2 && t.ultimo.defendeu },
  { titulo: 'Contra-ataque', texto: 'Defenda o chute e solte um soco logo em seguida. O seu chega antes.', usa: ['defender', 'soco'], boneco: bonecoAtaca('chute'), feito: (t) => t.ultimo?.atacante === luta.j1 && t.ultimo.resposta === 'defesa' },
  { titulo: 'Esquivar', texto: 'Agora vem um golpe forte. Esquive bem na hora: antes ou depois não desvia.', usa: ['esquivar'], boneco: bonecoAtaca('forte'), feito: (t) => t.ultimo?.desviou && t.ultimo.atacante === luta.j2 },
  { titulo: 'Counter', texto: 'Desviou na hora? Bata em seguida: o golpe sai mais forte.', usa: ['esquivar', 'soco'], boneco: bonecoAtaca('forte'), feito: (t) => t.ultimo?.atacante === luta.j1 && t.ultimo.resposta === 'esquiva' },
  { titulo: 'Agarrar', texto: 'O boneco só defende. Chegue bem perto e agarre: a defesa não segura. Com a direção para trás, você joga ele para trás.', usa: ['agarrar'], boneco: bonecoDefende, feito: acertou('agarrar') },
  { titulo: 'Escapar do agarrão', texto: 'Agora é o boneco que agarra. Quando ele pegar você, aperte agarrar também.', usa: ['agarrar'], boneco: bonecoAtaca('agarrar', 108), feito: (t) => t.ultimo?.escapou },
  { titulo: 'Combo', texto: 'Quando um golpe acerta, emende outro na hora. Faça 3 seguidos, misturando à vontade.', usa: ['soco', 'chute', 'atacar'], feito: () => luta.j2.apanhou >= 3 },
  { titulo: 'Provocar', texto: 'De longe, faça a pose. Se ninguém interromper, a barra do especial enche um pouco.', usa: ['provocar'], feito: acertou('provocar') },
  { titulo: 'Chamar o amigo', texto: 'O rosto embaixo da sua vida é de quem pode ajudar. Ele cai do lado do outro, bate e vai embora. Só uma vez por luta.', usa: ['chamar'], amigo: true, feito: (t) => t.ultimo?.atacante.visita },
  { titulo: 'Barra do especial', texto: 'É a verde, embaixo da vida. Enche quando você bate, apanha ou defende. Bata até encher.', usa: ['soco', 'chute'], enche: true, feito: () => luta.j1.especialPronto }
];

/* ==================== golpes de cada lutador ====================
   Os nomes vêm da ficha. Em um passo de golpe basta o texto: o botão é o dele, e termina quando acerta.
   acordado = o passo é no segundo modo do lutador.   dica = aparece no fim, junto com o talento. */

const NOMES_DOS_GOLPES = { atacar: 'Golpe próprio', forte: 'Golpe forte', especial: 'Especial' };

/** @type {Treino} */
const TREINO_COMUM = {              // para quem ainda não está na lista de baixo
  passos: [
    { golpe: 'atacar', texto: 'Cada lutador tem o seu. Acerte o boneco.' },
    { golpe: 'forte', texto: 'É lento, mas quebra a defesa e deixa tonto. O boneco está defendendo: acerte.', boneco: bonecoDefende },
    { golpe: 'especial', texto: 'Na luta, só sai com a barra cheia. Aqui ela já está cheia: acerte o boneco.' }
  ]
};

/** @type {Record<string, Treino>} */
const TREINOS = {
  ze: {
    passos: [
      { golpe: 'atacar', texto: 'O primeiro é o bem me quer, que devolve vida. O segundo é o mal me quer, que bate mais forte. Acerte os dois.', feito: acertou('atacar', 2) },
      { golpe: 'forte', texto: 'A janela do terminal voa, quebra a defesa e empurra o outro para longe.', boneco: bonecoDefende },
      { titulo: 'Pétalas', texto: 'Cada golpe que acerta solta pétalas. Encha o chão: o outro anda devagar e a sua barra enche mais rápido.', usa: ['soco', 'chute', 'atacar'], feito: () => luta.j1.florido },
      { golpe: 'especial', texto: 'O textão se resume em uma rosa que atravessa a tela. Depois dela a espada pega fogo e os golpes mudam.' },
      { golpe: 'atacar', acordado: true, texto: 'Com a espada acesa, bate mais forte e alcança mais longe.' },
      { golpe: 'forte', acordado: true, texto: 'O inseto corre pelo chão e troca a esquerda e a direita do outro por 2 segundos.' },
      { golpe: 'especial', acordado: true, texto: 'Corta a tela e colhe as pétalas do chão. Quanto mais pétalas, mais forte. Depois a chama apaga.' }
    ]
  },
  vitor: {
    passos: [
      { golpe: 'atacar', texto: 'O primeiro aperto liga o display: flex. Aperte de novo e um quadrado sai quicando até acertar o boneco.' },
      { golpe: 'forte', texto: 'Um chute giratório que quebra a defesa e joga o outro longe.', boneco: bonecoDefende },
      { golpe: 'especial', texto: 'Não tira vida, mas o susto pelas costas deixa o outro lento por 5 segundos. Só escapa quem esquiva na hora.' },
      {
        titulo: 'Força máxima do CSS', texto: 'Enquanto o outro está com vergonha, o golpe próprio joga ele na div do meio da tela.', usa: ['atacar'],
        boneco: (boneco) => { if (luta.j1.maximo === 0 && !luta.centraliza) luta.j1.maximo = boneco.constrangido = luta.j1.ficha.golpes.especial.constrange; },
        feito: (t) => t.ultimo?.golpe?.centraliza === true
      }
    ],
    dica: 'O Mr. Css não machuca sozinho: use a div centralizada logo depois dele.'
  },
  carol: {
    passos: [
      { golpe: 'atacar', texto: 'Cinco estocadas rápidas. Chegue perto e acerte todas.', feito: acertouTudo },
      { golpe: 'forte', texto: 'Recua, pula por cima do outro e bate pelas costas. Pega até de longe.' },
      { golpe: 'especial', texto: 'A flecha atravessa a tela e trava o outro. Aproveite para bater. Quem abaixa escapa dela.' }
    ]
  },
  baiano: {
    passos: [
      { golpe: 'atacar', texto: 'Joga um acarajé de longe. Quem abaixa escapa dele.', boneco: bonecoLonge(180) },
      { golpe: 'forte', texto: 'O sono vai pelo chão e faz o outro dormir. Nem esquivar adianta, só escapa quem pula.' },
      { golpe: 'especial', texto: 'Joga a rede no outro e acorda. De pé, fica mais rápido e mais forte até o fim da luta.' },
      { golpe: 'atacar', acordado: true, texto: 'Cospe fogo, que acerta três vezes seguidas. Quem abaixa escapa.', feito: acertouTudo },
      { golpe: 'forte', acordado: true, texto: 'Uma pancada com o quiabo gigante. Alcança longe, quebra a defesa e deixa tonto.', boneco: bonecoDefende },
      { golpe: 'especial', acordado: true, texto: 'Vira o gigante amarelo, segura o outro pelos pés e bate no chão. Só pega de perto, mas a defesa não segura.' }
    ],
    dica: 'Dormindo na rede tudo sai mais lento e mais fraco: encha a barra e acorde cedo.'
  },
  lucas: {
    passos: [
      { golpe: 'atacar', texto: 'Uma seringa em cada mão: oito picadas sem parar, um 666 em cada. Chegue perto e acerte todos.', feito: acertouTudo },
      { golpe: 'forte', texto: 'Pula, some e aparece com um soco nas costas do outro. Pega de qualquer distância, e só escapa quem esquiva ou pula.', boneco: bonecoDefende },
      { golpe: 'especial', texto: 'Enfia a seringa no outro, que fica verde e perde vida por 5 segundos. Só pega de perto.' },
      { golpe: 'atacar', acordado: true, texto: 'Com 25% da vida ele tira os óculos: por 20 segundos, só chute machuca de verdade. Aproveite para bater.' }
    ],
    dica: 'Quanto menos vida, mais forte ele bate. Só fuja dos chutes, que são o ponto fraco dele.'
  },
  ana: {
    passos: [
      { golpe: 'atacar', texto: 'Bate com a garrafa de água. Alcança mais longe que o soco.' },
      { golpe: 'forte', texto: 'Uma garrafa enorme vem de cima. É lento, mas quebra a defesa e deixa tonto.', boneco: bonecoDefende },
      { golpe: 'especial', texto: 'Abre a garrafa e solta um jato de água. Chegue perto.' }
    ]
  },
  gabz: {
    passos: [
      { golpe: 'atacar', texto: 'Bate com o livro. Alcança mais longe que o soco.' },
      { golpe: 'forte', texto: 'Vira de costas e acerta com o quadril. Quebra a defesa e deixa tonto.', boneco: bonecoDefende },
      { golpe: 'especial', texto: 'Três mordidas seguidas. Depois delas, o outro ainda perde vida por 3 segundos.' }
    ]
  },
  kevyn: {
    passos: [
      { golpe: 'atacar', texto: 'Um direto que avança. O primeiro soco é o 6 e o segundo é o 7. Acerte os dois.', feito: acertou('atacar', 2) },
      { golpe: 'forte', texto: 'Um punho de sombra desaba de cima. Alcança longe, quebra a defesa e deixa tonto.', boneco: bonecoDefende },
      { golpe: 'especial', texto: 'A tela apaga e a sombra segura o outro no ar antes de derrubar.' }
    ]
  },
  professor: {
    passos: [
      { golpe: 'atacar', texto: 'Quatro socos rápidos e uma pancada no fim, que é a mais forte. Chegue perto e acerte os cinco.', feito: acertouTudo },
      { golpe: 'forte', texto: 'Um machado de cima para baixo. Quebra a defesa e deixa tonto até quem não está defendendo.' },
      { titulo: 'Onda do Chute Machado', texto: 'O chute também solta uma onda no chão, que pega de longe. Afaste-se e acerte o boneco só com ela.', usa: ['forte'], boneco: bonecoLonge(230), feito: acertouDeLonge },
      { golpe: 'especial', texto: 'A tela inteira quebra e o raio joga o outro longe. Depois dele começa a Forma Suprema.' },
      { titulo: 'Forma Suprema', acordado: true, texto: 'Em Go você corre mais e não trava. Afaste-se: o golpe próprio joga um 67 que pega de longe.', usa: ['atacar'], boneco: bonecoLonge(270), feito: acertouDeLonge }
    ],
    dica: 'No começo o FlutterFlow trava depois de cada golpe: encha a barra e solte o raio cedo.'
  }
};

// Completa os passos de golpe com o que é igual em quase todos: título, botão e quando termina.
/** @param {Ficha} ficha @returns {PassoDoTutorial[]} */
const passosDe = (ficha) => (TREINOS[ficha.pasta] ?? TREINO_COMUM).passos.map((passo) => {
  const { golpe, texto } = passo;
  if (!golpe) return passo;
  const { nome } = (passo.acordado ? ficha.acordado : ficha).golpes[golpe];
  const tipo = NOMES_DOS_GOLPES[golpe];
  const nomeado = nome === SEM_NOME ? { titulo: tipo } : { titulo: nome, texto: `${tipo}: ${texto[0].toLowerCase()}${texto.slice(1)}` };
  return { usa: [golpe], energia: golpe === 'especial', feito: acertou(golpe), ...passo, ...nomeado };
});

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
