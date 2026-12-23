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
//   aCada = de quantos em quantos quadros vem o próximo acerto, quando não é um por quadro
//   agarra = segura o outro pelos pés e bate ele no chão até este quadro, em que larga
//   suspende = passos em que o outro fica parado no ar, virado em sombra, antes de despencar
//   escurece = a tela fica toda preta durante o golpe
//   atravessa = o que voa não some quando acerta: segue até o fim
//   som = efeito que toca no quadroAcerto, da lista EFEITOS em som.js
//   paralisa = passos em que o outro fica sem se mexer (menos se já vinha apanhando em um combo)

// Golpes que todo mundo tem. A rasteira é o chute de quem está abaixado.
// O soco passa por cima de quem abaixa; o chute pega.
const COMUNS = {
  soco: { nome: 'Soco', dano: 6, quadroAcerto: 1, alcance: 66, topo: 74, base: 96, descanso: 9, ritmo: 4 },
  chute: { nome: 'Chute', dano: 8, quadroAcerto: 2, alcance: 72, topo: 84, base: 128, descanso: 13, ritmo: 4 },
  rasteira: { nome: 'Rasteira', dano: 7, quadroAcerto: 2, alcance: 68, topo: 118, base: 150, descanso: 14, ritmo: 4 }
};

// Golpe próprio de cada um.
/** @satisfies {Record<string, Omit<Golpe, 'nome'>>} */
const RAPIDOS = {
  soco: { dano: 9, quadroAcerto: 2, alcance: 76, topo: 66, base: 116, descanso: 11 },
  direto: { dano: 9, quadroAcerto: 2, alcance: 78, topo: 66, base: 116, descanso: 12, avanco: 8 },
  chute: { dano: 10, quadroAcerto: 2, alcance: 74, topo: 66, base: 120, descanso: 14, ritmo: 4 },
  objeto: { dano: 9, quadroAcerto: 2, alcance: 76, topo: 66, base: 116, descanso: 13 },
  pesado: { dano: 11, quadroAcerto: 3, alcance: 78, topo: 50, base: 130, descanso: 17 },
  estocadas: { dano: 3, quadroAcerto: 2, alcance: 78, topo: 62, base: 112, descanso: 13, ritmo: 4, quadros: 8, avanco: 6, vezes: 5, joga: 11 },
  acaraje: { dano: 11, quadroAcerto: 3, alcance: 270, topo: 56, base: 92, descanso: 16, ritmo: 5, quadros: 7, voa: 13, projetil: 'acaraje' },     // só escapa quem abaixa
  fogo: { dano: 3.5, quadroAcerto: 2, alcance: 88, topo: 66, base: 96, descanso: 15, ritmo: 4, quadros: 7, vezes: 3, joga: 9, som: 'fogo' }     // passa por cima de quem abaixa
};

/** @satisfies {Record<string, Omit<Golpe, 'nome'>>} */
const FORTES = {
  pancada: { dano: 18, quadroAcerto: 3, alcance: 76, topo: 56, base: 150, descanso: 22 },
  voadora: { dano: 19, quadroAcerto: 3, alcance: 66, topo: 76, base: 124, descanso: 20, avanco: 12 },
  gancho: { dano: 19, quadroAcerto: 3, alcance: 58, topo: 40, base: 124, descanso: 20, avanco: 8 },
  punho: { dano: 19, quadroAcerto: 4, alcance: 84, topo: 56, base: 150, descanso: 17, ritmo: 5, quadros: 7 },
  quiabo: { dano: 17, quadroAcerto: 3, alcance: 86, topo: 56, base: 150, descanso: 22, avanco: 14 },
  quadrilada: { dano: 19, quadroAcerto: 3, alcance: 58, topo: 62, base: 122, descanso: 20, avanco: 8 },
  salto: { dano: 11, quadroAcerto: 5, alcance: 72, topo: 40, base: 160, descanso: 16, ritmo: 5, quadros: 8, vezes: 2, dosLados: true, salto: { altura: 125, passos: 23, longe: 285 } },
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
  apagao: { dano: 26, quadroAcerto: 5, alcance: 450, topo: 48, base: 148, descanso: 14, ritmo: 5, quadros: 11, voa: 20, projetil: 'sombra', atravessa: true, suspende: 38, escurece: true },
  gigante: { dano: 6.5, quadroAcerto: 4, alcance: 66, topo: 40, base: 150, descanso: 16, ritmo: 5, quadros: 16, avanco: 22, vezes: 5, aCada: 2, agarra: 13, som: 'rugido' }
};

// Desenhos do que sai voando: quadros lado a lado, trocando enquanto voam. rastro = cópias menores que vêm atrás.
/** @type {Record<string, Projetil>} */
const PROJETEIS = {
  acaraje: { arquivo: 'img/baiano/acaraje.png', quadros: 4 },
  sono: { arquivo: 'img/baiano/sono.png', quadros: 4 },
  rede: { arquivo: 'img/baiano/rede.png', quadros: 8 },
  sombra: { arquivo: 'img/kevyn/sombra.png', quadros: 4, rastro: 5 }
};

// Cada número multiplica o valor normal.
/** @type {Record<NomeTalento, Talento>} */
const TALENTOS = {
  vida: { nome: 'Mais vida', vida: 1.05 },
  velocidade: { nome: 'Mais velocidade', velocidade: 1.28, pulo: 1.05 },
  defesa: { nome: 'Defesa firme', defesa: 0.25 },         // dano que passa enquanto defende
  energia: { nome: 'Especial rápido', energia: 1.3 },     // a barra enche mais depressa
  vampiro: { nome: 'Rouba vida', roubo: 0.09 }            // parte do dano que volta como vida
};
