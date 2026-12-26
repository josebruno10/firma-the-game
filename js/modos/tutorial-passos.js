// Os passos do tutorial: os comandos básicos e os golpes de cada lutador. Quem conduz é o tutorial.js.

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
