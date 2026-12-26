// Cardápio de habilidades: além de soco e chute, cada integrante escolhe um tipo de cada lista e um talento.
// Os números ficam só aqui, então quem escolhe o mesmo tipo tem a mesma força, e o que
// muda de um para outro é o nome, o desenho e a combinação.
//
//   quadroAcerto = quadro em que encosta (começa em 0)
//   alcance = distância a partir do meio do corpo, topo/base = altura coberta
//   descanso = espera depois, avanco = impulso para a frente, ritmo = passos por quadro
//   dosLados = acerta também quem está atrás
//   vezes = quantos acertos seguidos, um por quadro (no especial, segura o outro no lugar)
//   sangra = passos (1/60 s) em que o outro ainda perde 1 de vida a cada meio segundo
//   voa = o golpe sai voando: quanto a ponta anda por passo, até chegar ao alcance
//   projetil = o que sai voando, da lista PROJETEIS. Sem ele, o golpe que voa é um feixe de luz
//   pegaEsquiva = acerta também quem está esquivando
//   dorme = quem fica paralisado dorme. Só pega em quem não vinha apanhando em um combo
//   acorda = depois do golpe o lutador muda para o outro modo dele ("acordado", na ficha)
//   salto = recua, pula por cima do outro e desce batendo do lado de lá: altura em pixels, passos no ar
//     e de que distância ainda alcança
//   joga = empurrão do último acerto, quando é maior que o normal do golpe
//   quadros = quantos quadros tem o desenho, se forem mais que os de sempre
//   emenda = ritmo até o acerto quando o golpe sai no meio de um combo. É para os lentos: o acerto tem de
//     chegar em até 23 passos, senão o outro já está protegido e o golpe passa direto
//   aCada = de quantos em quantos quadros vem o próximo acerto, quando não é um por quadro
//   fura = a defesa não adianta nada, mas só pega em quem está no chão: escapa quem pula ou esquiva
//   agarra = segura o outro pelos pés e bate ele no chão até este quadro, em que larga
//   suspende = passos em que o outro fica parado no ar, virado em sombra, antes de despencar
//   escurece = a tela fica toda preta durante o golpe
//   atravessa = o que voa não some quando acerta: segue até o fim
//   som = efeito que toca no quadroAcerto, da lista EFEITOS em som.js
//   paralisa = passos em que o outro fica sem se mexer (menos se já vinha apanhando em um combo)
//   alterna = o golpe muda a cada vez que sai: uma lista só com o que cada versão tem de diferente
//   cura = vida que quem bate recupera ao acertar, sem passar da barra de agora
//   troca = passos em que a esquerda e a direita do outro ficam trocadas
//   corta = atravessa correndo até o alcance e para do outro lado de quem estiver no caminho
//   colhe = levanta as pétalas do chão, que somem, e bate até esta parte mais forte (0.35 = 35%)
//   silencio = passos em que tudo para depois do acerto, antes de o corte abrir
//   textao = antes de sair, um texto enche a tela e se resume no projétil (frases em janelas.js)
//   floresce = ao acertar, o projétil explode em pétalas que voltam para quem bateu
//   apaga = depois do golpe o lutador volta do outro modo para o primeiro
//   janela, resposta = janela de terminal que abre em quem bate e, se acertar, no outro (lista JANELAS)
//   certeiro = pega de qualquer lugar, e nem a defesa nem o pulo adiantam: só escapa quem esquiva na hora
//   liga = não bate: liga o display: flex por estes passos. O que o golpe vira depois está em "alterna":
//     a segunda versão enquanto o flex está ligado e a terceira com a força máxima do Mr. Css
//   quica = solta um quadrado que sai quicando pela arena e bate sozinho (regras em vitor-caixas.js)
//   centraliza = puxa o outro de onde ele estiver até bater na div do meio da tela
//   constrange = não tira vida: por estes passos o outro anda e ataca devagar, e quem usou fica com a força máxima
//   surge = quem bate some e, neste quadro, aparece colado nas costas do outro. A arte entra aqui, e não no começo
//   colado = a que distância das costas ele aparece, quando não é a de sempre
//   formas = quadrados e círculos com classes de CSS piscam no cenário
//   arte = a arte que cruza a tela é a do outro lutador, neste arquivo
//   acao = o golpe usa os desenhos desta outra ação da ficha
//   arremate = o último acerto da sequência bate este tanto de vezes mais forte, e só depois dele dá para emendar outro golpe
//   letreiro = palavras que aparecem gigantes no último acerto (professor.js)
//   tonteia = passos em que o outro fica tonto, mesmo sem estar defendendo. Diminui dentro de um combo
//   onda = o que sai andando sozinho quando o golpe bate e só pega em quem o golpe não acertou: longe é até onde vai,
//     passo é quanto anda por passo e codigo é o que está escrito nela. Sem codigo, é uma onda no chão, e se escapa pulando
//   bugs = enquanto ele se prepara, a tela inteira aparece quebrada, como um app do FlutterFlow
//   raio = o que voa é um raio que atravessa a tela
//   lanca = joga o outro para longe pelo ar: longe e sobe são a velocidade para o lado e para cima
//   numero = o que aparece escrito a cada acerto da sequência (lucas.js)
//   sobe = antes de sumir (surge), pula reto para cima esta quantidade de pixels por passo
//   contamina = enquanto sangra, o outro fica verde (lucas.js)
//   chute = o golpe é um chute. Só faz diferença em quem tem fraqueza, na ficha
//   aereo = só sai no ar, e pode acertar a qualquer momento até os pés tocarem o chão
//   pega = agarra em vez de bater (regras em agarrao.js). erra = passos parado quando não pega ninguém

// Golpes que todo mundo tem. A rasteira é o chute de quem está abaixado, e a voadora é o soco ou o chute
// de quem está no ar. O soco passa por cima de quem abaixa; o chute pega.
const COMUNS = {
  soco: { nome: 'Soco', dano: 6, quadroAcerto: 1, alcance: 66, topo: 74, base: 96, descanso: 9, ritmo: 4 },
  chute: { nome: 'Chute', dano: 8, quadroAcerto: 2, alcance: 72, topo: 84, base: 128, descanso: 13, ritmo: 4, chute: true },
  rasteira: { nome: 'Rasteira', dano: 7, quadroAcerto: 2, alcance: 68, topo: 118, base: 150, descanso: 14, ritmo: 4, chute: true },
  voadora: { nome: 'Voadora', dano: 7, quadroAcerto: 1, alcance: 66, topo: 92, base: 142, descanso: 8, ritmo: 4, aereo: true, chute: true },
  agarrar: { nome: 'Agarrão', dano: 12, quadroAcerto: 1, alcance: 43, topo: 60, base: 130, descanso: 14, ritmo: 5, pega: true, erra: 20, lanca: { longe: 9, sobe: 3 } }
};

// Para quem não larga a arma: entra no lugar do soco. Alcança mais longe, mas demora mais para sair.
/** @type {Golpe} */
const CORTE_RAPIDO = { nome: 'Corte rápido', dano: 6, quadroAcerto: 1, alcance: 80, topo: 70, base: 96, descanso: 19, ritmo: 5, som: 'lamina' };

// Golpe próprio de cada um.
/** @satisfies {Record<string, Omit<Golpe, 'nome'>>} */
const RAPIDOS = {
  soco: { dano: 9, quadroAcerto: 2, alcance: 76, topo: 66, base: 116, descanso: 11 },
  direto: { dano: 9, quadroAcerto: 2, alcance: 78, topo: 66, base: 116, descanso: 12, avanco: 8 },
  chute: { dano: 10, quadroAcerto: 2, alcance: 74, topo: 66, base: 120, descanso: 14, ritmo: 4, chute: true },
  objeto: { dano: 9, quadroAcerto: 2, alcance: 76, topo: 66, base: 116, descanso: 13 },
  pesado: { dano: 11, quadroAcerto: 3, alcance: 78, topo: 50, base: 130, descanso: 17 },
  estocadas: { dano: 3, quadroAcerto: 2, alcance: 78, topo: 62, base: 112, descanso: 13, ritmo: 4, quadros: 8, avanco: 6, vezes: 5, joga: 11 },
  acaraje: { dano: 11, quadroAcerto: 3, alcance: 270, topo: 56, base: 92, descanso: 16, ritmo: 5, quadros: 7, voa: 13, projetil: 'acaraje' },     // só escapa quem abaixa
  malmequer: { dano: 9, quadroAcerto: 3, alcance: 88, topo: 40, base: 120, descanso: 20, ritmo: 4, quadros: 7, alterna: [{ nome: 'Bem me quer...', cura: 4 }, { nome: 'Mal me quer!', dano: 12 }] },
  chama: { dano: 12, quadroAcerto: 3, alcance: 94, topo: 34, base: 122, descanso: 20, ritmo: 4, quadros: 7, som: 'fogo' },
  flex: {
    dano: 0, quadroAcerto: 2, alcance: 0, topo: 66, base: 116, descanso: 8, ritmo: 4, quadros: 7,
    alterna: [
      { liga: 600, som: 'flex' },
      { quica: true, acao: 'quadrado', dano: 11, joga: 9 },
      { centraliza: true, certeiro: true, acao: 'centralizar', quadroAcerto: 5, nome: 'div centralizada', dano: 28 }
    ]
  },
  fogo: { dano: 3.5, quadroAcerto: 2, alcance: 88, topo: 66, base: 96, descanso: 15, ritmo: 4, quadros: 7, vezes: 3, joga: 9, som: 'fogo' },     // passa por cima de quem abaixa
  sixseven: { dano: 2.6, quadroAcerto: 2, alcance: 76, topo: 56, base: 124, descanso: 14, ritmo: 4, quadros: 9, avanco: 8, vezes: 5, arremate: 5, joga: 14, letreiro: ['SIX', 'SEVEN'], som: 'aura' },
  rajada: { dano: 2.4, quadroAcerto: 2, alcance: 72, topo: 60, base: 118, descanso: 16, ritmo: 3, quadros: 12, avanco: 8, vezes: 8, joga: 13, numero: '666' }
};

/** @satisfies {Record<string, Omit<Golpe, 'nome'>>} */
const FORTES = {
  pancada: { dano: 18, quadroAcerto: 3, alcance: 76, topo: 56, base: 150, descanso: 22 },
  voadora: { dano: 19, quadroAcerto: 3, alcance: 66, topo: 76, base: 124, descanso: 20, avanco: 12, chute: true },
  gancho: { dano: 19, quadroAcerto: 3, alcance: 58, topo: 40, base: 124, descanso: 20, avanco: 8 },
  punho: { dano: 18, quadroAcerto: 4, alcance: 84, topo: 56, base: 150, descanso: 17, ritmo: 5, quadros: 7 },
  quiabo: { dano: 17, quadroAcerto: 3, alcance: 86, topo: 56, base: 150, descanso: 22, avanco: 14 },
  giratorio: { dano: 18, quadroAcerto: 3, alcance: 68, topo: 74, base: 124, descanso: 20, ritmo: 6, quadros: 7, avanco: 10, joga: 19, chute: true },
  quadrilada: { dano: 19, quadroAcerto: 3, alcance: 58, topo: 62, base: 122, descanso: 20, avanco: 8 },
  machado: { dano: 12, quadroAcerto: 3, alcance: 66, topo: 26, base: 150, descanso: 20, ritmo: 6, quadros: 7, avanco: 9, tonteia: 18, onda: { dano: 4, longe: 210, passo: 5 }, som: 'machado', chute: true },
  salto: { dano: 9, quadroAcerto: 5, alcance: 72, topo: 40, base: 160, descanso: 26, ritmo: 5, emenda: 4, quadros: 8, vezes: 2, dosLados: true, salto: { altura: 125, passos: 23, longe: 285 } },
  sumico: { dano: 16, quadroAcerto: 6, alcance: 62, topo: 84, base: 126, descanso: 26, ritmo: 6, emenda: 3, quadros: 9, surge: 5, sobe: 15, colado: 88 },
  push: { dano: 15, quadroAcerto: 3, alcance: 175, topo: 50, base: 126, descanso: 20, ritmo: 6, quadros: 7, voa: 11, projetil: 'push', joga: 30 },
  bug: { dano: 10, quadroAcerto: 3, alcance: 235, topo: 118, base: 150, descanso: 18, ritmo: 7, emenda: 5, quadros: 7, voa: 9, projetil: 'bug', troca: 120 },
  sono: { dano: 5, quadroAcerto: 3, alcance: 260, topo: 118, base: 150, descanso: 16, ritmo: 6, quadros: 8, voa: 9, projetil: 'sono', paralisa: 75, dorme: true, pegaEsquiva: true }     // só escapa quem pula
};

/** @satisfies {Record<string, Omit<Golpe, 'nome'>>} */
const ESPECIAIS = {
  onda: { dano: 25, quadroAcerto: 4, alcance: 112, topo: 45, base: 135, descanso: 20 },
  arremesso: { dano: 26, quadroAcerto: 4, alcance: 116, topo: 66, base: 118, descanso: 20 },
  chuva: { dano: 25, quadroAcerto: 4, alcance: 118, topo: 30, base: 150, descanso: 20 },
  sequencia: { dano: 28, quadroAcerto: 4, alcance: 74, topo: 60, base: 130, descanso: 18, avanco: 9 },
  giro: { dano: 26, quadroAcerto: 4, alcance: 94, topo: 60, base: 140, descanso: 20, dosLados: true },
  mordidas: { dano: 8, quadroAcerto: 4, alcance: 62, topo: 45, base: 140, descanso: 20, avanco: 8, vezes: 3, sangra: 180 },
  flecha: { dano: 20, quadroAcerto: 4, alcance: 450, topo: 76, base: 92, descanso: 14, voa: 24, paralisa: 50 },     // passa por cima de quem abaixa
  rede: { dano: 25, quadroAcerto: 4, alcance: 420, topo: 62, base: 122, descanso: 14, ritmo: 5, quadros: 10, voa: 16, projetil: 'rede', joga: 18 },
  apagao: { dano: 22, quadroAcerto: 5, alcance: 450, topo: 48, base: 148, descanso: 14, ritmo: 5, emenda: 4, quadros: 11, voa: 20, projetil: 'sombra', atravessa: true, suspende: 38, escurece: true },
  resuma: { dano: 19, quadroAcerto: 10, alcance: 430, topo: 48, base: 120, descanso: 12, ritmo: 5, quadros: 20, voa: 18, projetil: 'rosa', acorda: true, textao: true, floresce: true, janela: 'claude', resposta: 'resumo' },
  declaracao: { dano: 24, quadroAcerto: 6, alcance: 240, topo: 30, base: 150, descanso: 12, ritmo: 5, emenda: 3, quadros: 15, corta: true, colhe: 0.35, silencio: 42, apaga: true, som: 'corte' },
  mrcss: { dano: 0, quadroAcerto: 14, alcance: 0, topo: 0, base: 150, descanso: 10, ritmo: 5, quadros: 20, certeiro: true, surge: 10, formas: true, constrange: 300, arte: 'arte-medo.svg' },
  gigante: { dano: 6.5, quadroAcerto: 4, alcance: 66, topo: 40, base: 150, descanso: 16, ritmo: 5, quadros: 16, avanco: 22, vezes: 5, aCada: 2, agarra: 13, fura: true, som: 'rugido' },
  seringa: { dano: 19, quadroAcerto: 7, alcance: 84, topo: 60, base: 126, descanso: 18, ritmo: 5, emenda: 3, quadros: 15, avanco: 22, sangra: 300, contamina: true, escurece: true },
  desbugador: { dano: 18, quadroAcerto: 10, alcance: 520, topo: 44, base: 132, descanso: 14, ritmo: 5, quadros: 18, emenda: 2, voa: 45, atravessa: true, bugs: true, raio: true, lanca: { longe: 17, sobe: 11 }, som: 'raio' }
};

// Desenhos do que sai voando: quadros lado a lado, trocando enquanto voam. rastro = cópias menores que vêm atrás.
// reto = tem coisa escrita: vai no tamanho do arquivo e não espelha. solta = deixa pétalas pelo caminho.
// ritmo, nas janelas = passos entre um quadro e outro.
/** @type {Record<string, Projetil>} */
const PROJETEIS = {
  acaraje: { arquivo: 'img/baiano/acaraje.png', quadros: 4 },
  sono: { arquivo: 'img/baiano/sono.png', quadros: 4 },
  rede: { arquivo: 'img/baiano/rede.png', quadros: 8 },
  sombra: { arquivo: 'img/kevyn/sombra.png', quadros: 4, rastro: 5 },
  push: { arquivo: 'img/ze/janela-push.png', quadros: 2, reto: true },
  bug: { arquivo: 'img/ze/bug.png', quadros: 4, rastro: 2 },
  rosa: { arquivo: 'img/ze/rosa.png', quadros: 6, solta: true },
  petala: { arquivo: 'img/ze/petalas.png', quadros: 10 }
};

// Janelas de terminal. Os quadros aparecem um depois do outro, como se alguém digitasse.
/** @type {Record<NomeJanela, Projetil>} */
const JANELAS = {
  claude: { arquivo: 'img/ze/janela-claude.png', quadros: 5, ritmo: 5 },
  resumo: { arquivo: 'img/ze/janela-resumo.png', quadros: 2 },
  desfazer: { arquivo: 'img/ze/janela-desfazer.png', quadros: 3 },
  trocado: { arquivo: 'img/ze/janela-trocado.png', quadros: 1 },
  erro: { arquivo: 'img/ze/janela-erro.png', quadros: 2 }
};

// Cada número multiplica o valor normal. A dica aparece no fim do tutorial.
/** @type {Record<NomeTalento, Talento>} */
const TALENTOS = {
  vida: { nome: 'Mais vida', vida: 1.12, dica: 'tem mais vida que os outros.' },
  velocidade: { nome: 'Mais velocidade', velocidade: 1.28, pulo: 1.05, dica: 'corre mais e pula um pouco mais alto.' },
  defesa: { nome: 'Defesa firme', defesa: 0.25, dica: 'defendendo, perde bem menos vida.' },         // dano que passa enquanto defende
  energia: { nome: 'Especial rápido', energia: 1.4, dica: 'a barra do especial enche mais rápido.' },
  performance: { nome: 'Performance Go', energia: 1.4, dica: 'a barra do especial enche mais rápido.' },      // a mesma coisa, com o nome que o Professor deu
  vampiro: { nome: 'Rouba vida', roubo: 0.09, dica: 'parte do dano que você dá volta como vida.' },           // parte do dano que volta
  furia: { nome: 'Quanto menos vida, mais dano', furia: { cada: 0.3, soma: 0.5 }, dica: 'a cada 30% de vida que você perde, o seu dano sobe 50%.' },
  desfaz: { nome: 'Ctrl + Z', desfaz: 0.04, dica: 'uma vez por luta, em vez de perder a primeira barra, volta 2 segundos no tempo.' }      // volta com esta parte da vida
};

// Como cada tipo de golpe é chamado nas telas.
const NOMES_DOS_TIPOS = { soco: 'soco', chute: 'chute', rasteira: 'rasteira', voadora: 'voadora', agarrar: 'agarrão', atacar: 'golpe próprio', forte: 'golpe forte', especial: 'especial', amigo: 'ajuda do amigo' };
