// Fichas dos lutadores. Para criar outro, copie uma ficha, troque os valores
// e coloque as 17 imagens em img/<pasta>/. A tela de seleção se ajusta sozinha.
//
// Medidas em pixels da imagem original:
//   quadro   -> largura e altura de cada quadro      escala -> ampliação na tela
//   centroX  -> meio do corpo                        peY    -> linha dos pés
//   espaco   -> quão perto do meio do corpo o outro pode chegar (opcional, 35 é o normal)
//   forca    -> multiplica o dano de todos os golpes (opcional, 1 é o normal). É por ela que se equilibra a turma:
//               rode node ferramentas/testes/equilibrio.mjs depois de mudar
//   petalas  -> quantas caem no chão a cada golpe que acerta (opcional, regras em petalas.js)
//   despedida -> janela que abre quando a pessoa é nocauteada, da lista JANELAS (opcional)
//   numeros  -> o que sobe na tela a cada soco, um por vez, repetindo a lista (opcional)
//   icone    -> desenho do golpe próprio no botão do celular, da lista ICONES_DO_PROPRIO de toque.js (opcional)
//   setas    -> na comemoração, setas de jogo de ritmo sobem atrás da pessoa (opcional)
//   coracoes -> na comemoração, joga corações para todos os lados (opcional)
//   falas    -> o que a pessoa diz ao ser escolhida, no golpe próprio e ao apanhar. Aparece escrito até existir a
//               gravação. \n quebra a linha (opcional)
//   tom      -> cor da energia dela: 'verde' ou 'go', a lista TONS de professor.js (opcional)
//   trava    -> espera a mais depois de cada golpe, com uma rodinha de carregando na cabeça (opcional)
//   forma    -> só no outro modo: o nome que aparece quando ele começa e, em grito, o que a pessoa diz. Com ela
//               vêm os códigos em volta do corpo e o rastro digital (opcional)
//   desperta -> com esta parte da vida, uma vez por luta, a pessoa muda sozinha para o outro modo (opcional)
//   dura     -> só no outro modo: em quantos passos ela volta para o primeiro (opcional)
//   fraqueza -> quanto do dano dos chutes ela leva. resiste -> quanto leva do resto (opcionais, 1 é o normal)
//   olhaPara -> 1 se o desenho olha para a direita, -1 para a esquerda
//
// arte: ilustração que cruza a tela no especial, em img/<pasta>/. PNG ou SVG de 1024 x 576,
//   fundo transparente, olhando para a direita. É opcional. cor: a da faixa atrás dela.
//
// golpes: atacar = golpe próprio, forte = lento e quebra a defesa, especial = gasta a barra.
//   Soco, chute, rasteira, voadora e agarrão entram sozinhos, iguais para todos. O soco pode virar outro golpe, como o corte do Zé.
//   O tipo de cada golpe e o talento vêm do cardápio em habilidades.js. Para um ajuste
//   só deste lutador, escreva o valor depois: { ...RAPIDOS.soco, nome: 'Soco', dano: 10 }.

// Quadros e ritmo de cada ação. ritmo = quantos passos (1/60 s) cada quadro fica
// na tela: menor = mais rápido. Para mudar em um lutador: acoesPadrao({ atacar: 4 }).
/** @param {Partial<Record<NomeAcao, number>>} ritmos */
function acoesPadrao(ritmos = {}) {
  /** @type {Ficha['acoes']} */
  const acoes = {
    parado: { quadros: 8, ritmo: 6 },
    correr: { quadros: 8, ritmo: 4 },
    pular: { quadros: 2, ritmo: 6 },
    cair: { quadros: 2, ritmo: 6 },
    abaixar: { quadros: 2, ritmo: 14 },
    soco: { quadros: 4, ritmo: 4 },
    chute: { quadros: 5, ritmo: 4 },
    rasteira: { quadros: 5, ritmo: 4 },
    voadora: { quadros: 4, ritmo: 4 },
    agarrar: { quadros: 6, ritmo: 5 },
    provocar: { quadros: 6, ritmo: 9 },
    atacar: { quadros: 6, ritmo: 5 },
    forte: { quadros: 6, ritmo: 7 },
    especial: { quadros: 8, ritmo: 5 },
    defender: { quadros: 2, ritmo: 14 },
    dano: { quadros: 4, ritmo: 6 },
    derrota: { quadros: 6, ritmo: 7 }
  };
  for (const nome in ritmos) acoes[nome].ritmo = ritmos[nome];
  return acoes;
}

// Medidas e movimento iguais para todos. O talento é que muda a velocidade.
/** @type {Pick<Ficha, 'quadro' | 'escala' | 'centroX' | 'peY' | 'olhaPara' | 'velocidade' | 'pulo'>} */
const CORPO = { quadro: [256, 160], escala: 2, centroX: 100, peY: 150, olhaPara: 1, velocidade: 5.3, pulo: 16.5 };

// Roupas que dá para trocar na seleção: os três modelos de uniforme do IF e as camisas.
// As imagens ficam em img/<lutador>/<pasta>/, com os mesmos nomes de arquivo. Imagem que
// faltar aparece com a roupa padrão.
/** @type {Skin[]} */
const SKINS = [
  { nome: 'Branca', pasta: 'branca', cor: '#e9edf5' },
  { nome: 'Manga verde', pasta: 'mangaverde', cor: '#b9e05a' },
  { nome: 'Barra verde', pasta: 'barraverde', cor: '#8cc030' },
  { nome: 'Preta', pasta: 'preta', cor: '#454254' },
  { nome: 'Azul', pasta: 'azul', cor: '#2f3290' },
  { nome: 'Turquesa', pasta: 'turquesa', cor: '#17a3a2' },
  { nome: 'Vinho', pasta: 'vinho', cor: '#8a2747' },
  { nome: 'Salmão', pasta: 'salmao', cor: '#ec625d' },
  { nome: 'Interclasse', pasta: 'interclasse', cor: '#8f6be0' }
];

// Todos têm as mesmas skins, na ordem acima. Muda só com qual cada um começa: a padrão,
// que usa as imagens soltas em img/<lutador>/ e por isso fica sem pasta.
/** @returns {Skin[]} */
const skinsCom = (padrao) => SKINS.map((skin) => (skin.pasta === padrao ? { nome: skin.nome, cor: skin.cor } : skin));

/** @param {Ficha} ficha */
const skinPadrao = (ficha) => Math.max(0, ficha.skins.findIndex((skin) => !skin.pasta));

// O nome inteiro, para onde há espaço: a escolha, a conversa antes da luta e o arcade.
/** @param {Ficha} ficha */
const nomeInteiro = ({ nome, nomeCompleto }) => nomeCompleto ?? nome;

// Uma roupa qualquer para o computador. A que a pessoa montou (visual.js) é sempre a última, e fica de fora.
/** @param {Ficha} ficha */
const sortearRoupa = ({ skins }) => Math.floor(Math.random() * skins.filter((skin) => !skin.visual).length);

// Quem ainda não preencheu o formulário aparece com ??? no especial e no talento.
// Quando a ficha chegar, troque SEM_NOME pelo nome do golpe, entre aspas: nome: 'Beixus'.
const SEM_NOME = '???';

/** @type {Ficha[]} */
const PERSONAGENS = [
  {
    nome: 'Zé',
    pasta: 'ze',
    icone: 'rosa',
    talento: 'desfaz',
    ...CORPO,
    forca: 0.83,                       // com a espada apagada bate mais fraco
    petalas: 7,
    despedida: 'erro',
    arte: 'arte.svg',
    cor: '#d8404a',
    bom: 'as pétalas no chão deixam o outro lento', ruim: 'com a espada apagada, bate mais fraco',
    golpes: {
      soco: { ...CORTE_RAPIDO },
      atacar: { ...RAPIDOS.malmequer, nome: 'Bem me quer, mal me quer' },
      forte: { ...FORTES.push, nome: 'git push --force' },
      especial: { ...ESPECIAIS.resuma, nome: 'Claude, resuma!', frase: 'Claude, resuma!' }
    },
    skins: skinsCom('mangaverde'),
    acoes: { ...acoesPadrao(), vitoria: { quadros: 8, ritmo: 7 } },
    // A chama de rosas: acende no primeiro especial e apaga no segundo.
    acordado: {
      subpasta: 'chama',
      icone: 'fogo',
      forca: 0.94,
      arte: 'arte-acordado.svg',
      cor: '#e23a6e',
      golpes: {
        soco: { ...CORTE_RAPIDO },
        atacar: { ...RAPIDOS.chama, nome: 'Chama de Rosas' },
        forte: { ...FORTES.bug, nome: 'Bug' },
        especial: { ...ESPECIAIS.declaracao, nome: 'Declaração' }
      },
      acoes: { ...acoesPadrao(), vitoria: { quadros: 8, ritmo: 7 } }
    }
  },
  {
    nome: 'Vitor', pasta: 'vitor', icone: 'chaves', talento: 'velocidade', ...CORPO,
    arte: 'arte.svg', cor: '#7a3fd6',
    setas: true,
    falas: { escolha: 'Vai sobrar nada', apanhar: 'aaiii' },
    bom: 'corre muito e puxa o outro para a div do meio', ruim: 'o quadrado que quica dá para defender',
    golpes: {
      atacar: { ...RAPIDOS.flex, nome: 'Display flex' },
      forte: { ...FORTES.giratorio, nome: 'Spinning back kick' },
      especial: { ...ESPECIAIS.mrcss, nome: 'Mr. Css' }
    },
    skins: skinsCom('barraverde'),
    acoes: { ...acoesPadrao(), quadrado: { quadros: 6, ritmo: 5 }, centralizar: { quadros: 9, ritmo: 4 }, vitoria: { quadros: 8, ritmo: 7, sentado: true } }
  },
  {
    nome: 'Carol', pasta: 'carol', icone: 'espada', talento: 'velocidade', ...CORPO, forca: 1.04,
    arte: 'arte.svg', cor: '#d9961c',
    bom: 'é rápida e salta por cima para bater nas costas', ruim: 'a flecha passa por cima de quem abaixa',
    golpes: {
      atacar: { ...RAPIDOS.estocadas, nome: 'Staccato' },
      forte: { ...FORTES.salto, nome: 'Ricochete' },
      especial: { ...ESPECIAIS.flecha, nome: 'Glissando' }
    },
    skins: skinsCom('mangaverde'),
    acoes: acoesPadrao({ parado: 9 })      // respira mais devagar
  },
  {
    nome: 'O Baiano', pasta: 'baiano', icone: 'acaraje', talento: 'defesa', ...CORPO, espaco: 56,      // a rede é mais larga
    arte: 'arte.svg', cor: '#7a4fd0',
    velocidade: 4.5, forca: 0.9,       // dormindo é mais lento e bate mais fraco
    bom: 'acorda no especial: rápido e furioso', ruim: 'dormindo, anda devagar e bate fraco',
    golpes: {
      atacar: { ...RAPIDOS.acaraje, nome: 'Iguaria da Bahia' },
      forte: { ...FORTES.sono, nome: 'Zzzzz' },
      especial: { ...ESPECIAIS.rede, nome: 'Hora de Acordar', acorda: true }
    },
    skins: skinsCom('branca'),
    acoes: acoesPadrao(),
    acordado: {                        // jogou a rede: de pé, rápido e vermelho de raiva até o fim da luta
      subpasta: 'acordado', icone: 'fogo', velocidade: 6.3, forca: 1.12, espaco: 35,
      arte: 'arte-acordado.svg', cor: '#e0a51c',
      golpes: {
        atacar: { ...RAPIDOS.fogo, nome: 'Pimenta Baiana' },
        forte: { ...FORTES.quiabo, nome: SEM_NOME },
        especial: { ...ESPECIAIS.gigante, nome: 'HURR EU SOU O BAIANO' }       // o gigante amarelo
      },
      acoes: acoesPadrao()
    }
  },
  {
    nome: 'Lucas', pasta: 'lucas', icone: 'meiameia', talento: 'furia', ...CORPO, forca: 0.67,
    arte: 'arte.svg', cor: '#1c7a2c',
    fraqueza: 1.5,                     // levar chute dói mais nele
    falas: { escolha: 'Boa escolha rsrs', especial: 'Eu vou lhe usar' },
    bom: 'quanto menos vida, mais forte ele bate', ruim: 'cada chute que leva dói 50% mais',
    golpes: {
      atacar: { ...RAPIDOS.rajada, nome: 'Rajada de binlada' },
      forte: { ...FORTES.sumico, nome: 'Te peguei!!' },
      especial: { ...ESPECIAIS.seringa, nome: 'Seringa césio 137', frase: 'Já era!' }
    },
    skins: skinsCom('preta'),        // o moletom da caveira
    acoes: { ...acoesPadrao(), transformar: { quadros: 10, ritmo: 7 }, derrota: { quadros: 17, ritmo: 7, repete: 8, vagar: 1.3 }, vitoria: { quadros: 8, ritmo: 11 } },
    desperta: 0.25,                    // com 25% da vida, uma vez por luta, tira os óculos
    acordado: {                        // gigachad: por 20 segundos quase nada machuca, só o chute
      subpasta: 'chad', dura: 1200, resiste: 0.05, fraqueza: 1,
      cor: '#c98a1e', arte: 'arte-acordado.svg',
      golpes: {
        atacar: { ...RAPIDOS.rajada, nome: 'Rajada de binlada' },
        forte: { ...FORTES.sumico, nome: 'Te peguei!!' },
        especial: { ...ESPECIAIS.seringa, nome: 'Seringa césio 137', frase: 'Já era!' }
      },
      acoes: { ...acoesPadrao(), derrota: { quadros: 17, ritmo: 7, repete: 8, vagar: 1.3 }, vitoria: { quadros: 8, ritmo: 11 } }
    }
  },
  {
    nome: 'Aninha', pasta: 'ana', icone: 'garrafa', talento: 'energia', ...CORPO, forca: 1.07,
    arte: 'arte.svg', cor: '#2f86d8',
    bom: SEM_NOME, ruim: SEM_NOME,
    golpes: {
      atacar: { ...RAPIDOS.objeto, nome: SEM_NOME },
      forte: { ...FORTES.pancada, nome: SEM_NOME },
      especial: { ...ESPECIAIS.onda, nome: SEM_NOME }
    },
    skins: skinsCom('preta'),        // o moletom do desenho dela
    acoes: acoesPadrao()
  },
  {
    nome: 'Gabz', pasta: 'gabz', icone: 'livro', talento: 'vampiro', ...CORPO, forca: 1.07,
    arte: 'arte.svg', cor: '#a3183f',
    bom: 'cada golpe devolve um pouco de vida', ruim: 'o especial só pega bem de perto',
    golpes: {
      atacar: { ...RAPIDOS.objeto, nome: 'Bagagem de Leitura' },
      forte: { ...FORTES.quadrilada, nome: 'Ops, sentei!' },
      especial: { ...ESPECIAIS.mordidas, nome: 'Beixus', frase: 'Beixuss' }
    },
    skins: skinsCom('preta'),        // a dele é toda preta, com calça e tênis
    acoes: { ...acoesPadrao(), vitoria: { quadros: 6, ritmo: 6 } }
  },
  {
    nome: 'Kevyn', pasta: 'kevyn', icone: 'seissete', talento: 'velocidade', ...CORPO, forca: 1.04,
    arte: 'arte.svg', cor: '#0b0a11',
    numeros: ['6', '7'],               // no soco comum e no Soco 67
    bom: 'é rápido, e o especial atravessa a tela', ruim: 'fora o especial, só acerta de perto',
    golpes: {
      atacar: { ...RAPIDOS.direto, nome: 'Soco 67' },
      forte: { ...FORTES.punho, nome: SEM_NOME },
      especial: { ...ESPECIAIS.apagao, nome: 'Apagão Absoluto' }
    },
    skins: skinsCom('barraverde'),
    acoes: acoesPadrao()
  },
  {
    nome: 'The Professor', nomeCompleto: 'Rafael “The Professor” Moreira', pasta: 'professor', icone: 'aura', talento: 'performance', ...CORPO, forca: 0.97,
    arte: 'arte.svg', cor: '#14803f',
    velocidade: 4.6, trava: 10,        // preso ao FlutterFlow: anda devagar e trava depois de cada golpe
    tom: 'verde', coracoes: true,
    falas: { escolha: 'Pessoal, bora programar em Go!!', proprio: 'Hora de farmar!!!\nSiiiiiiix seeeeeeeven!', apanhar: 'Sacanagem, hein?' },
    bom: 'o especial enche rápido e leva à Forma Suprema', ruim: 'anda devagar e trava depois de cada golpe',
    golpes: {
      atacar: { ...RAPIDOS.sixseven, nome: 'Farma Aura Six Seven' },
      forte: { ...FORTES.machado, nome: 'Chute Machado' },
      especial: { ...ESPECIAIS.desbugador, nome: 'Raio Desbugador', frase: 'Agora vou mostrar a verdadeira face da performance…', acorda: true }
    },
    skins: [{ nome: 'Social', cor: '#1c7c47' }, ...SKINS],       // a camisa verde é só dele
    acoes: { ...acoesPadrao(), derrota: { quadros: 11, ritmo: 7, repete: 2 }, vitoria: { quadros: 8, ritmo: 8 } },
    acordado: {                        // o raio tira os bugs dele também: em Go até o fim da luta
      subpasta: 'go', velocidade: 6.2, trava: 0, tom: 'go',
      forma: { nome: 'Forma Suprema!', grito: 'Menos bugs, mais performance.\nBora programar em Go!' },
      arte: 'arte-acordado.svg', cor: '#1262b8',
      golpes: {
        atacar: { ...RAPIDOS.sixseven, nome: 'Farma Aura Six Seven', ritmo: 3, onda: { dano: 4, longe: 330, passo: 11, codigo: '67' } },
        forte: { ...FORTES.machado, nome: 'Chute Machado', ritmo: 5, onda: { dano: 4, longe: 280, passo: 8 } },
        especial: { ...ESPECIAIS.desbugador, nome: 'Raio Desbugador', frase: 'Agora vou mostrar a verdadeira face da performance…', ritmo: 4 }
      },
      acoes: { ...acoesPadrao(), derrota: { quadros: 11, ritmo: 7, repete: 2 }, vitoria: { quadros: 8, ritmo: 8 } }
    }
  }
];

// Lugares guardados na tela de seleção, para quem ainda vai entrar: aparecem como "Vaga"
// e não podem ser escolhidos. Ao colocar a ficha da pessoa na lista, diminua este número.
const VAGAS = 0;

// Sprites antigos, só com 7 ou 10 imagens, também servem: o que falta usa outra imagem.
/** @param {Ficha} ficha */
function completarFicha(ficha) {
  const { acoes, golpes } = ficha;
  ficha.skins ??= [{ nome: 'Padrão' }];
  ficha.imagensDaSkin = [];
  acoes.abaixar ??= { quadros: 1, ritmo: 10, arquivo: 'parado', achatar: 0.68 };
  for (const nome of ['soco', 'chute', 'rasteira']) {
    if (!acoes[nome]) {               // sem desenho: mostra o golpe próprio, no tempo dele
      acoes[nome] = { ...acoes.atacar, arquivo: 'atacar' };
      golpes[nome] ??= { ...COMUNS[nome], quadroAcerto: golpes.atacar.quadroAcerto };
    }
    golpes[nome] ??= { ...COMUNS[nome] };
  }
  acoes.voadora ??= { quadros: 4, ritmo: 4, arquivo: 'chute' };
  acoes.agarrar ??= { quadros: 6, ritmo: 5, arquivo: 'atacar' };
  acoes.provocar ??= { ...acoes.parado, arquivo: 'parado' };
  for (const nome of ['voadora', 'agarrar']) golpes[nome] ??= { ...COMUNS[nome] };
  acoes.defender ??= { quadros: 1, ritmo: 10, arquivo: 'parado' };
  acoes.esquivar ??= { ...acoes.correr, ritmo: 2, arquivo: 'correr' };
  acoes.forte ??= { ...acoes.atacar, ritmo: acoes.atacar.ritmo + 2, arquivo: 'atacar' };
  acoes.especial ??= { ...acoes.atacar, arquivo: 'atacar' };
  golpes.forte ??= { ...golpes.atacar, nome: 'Golpe forte', dano: 18, descanso: 22 };
  golpes.especial ??= { ...golpes.atacar, nome: 'Especial', dano: 25, descanso: 20 };
  for (const nome in golpes) {
    acoes[nome].ritmo = golpes[nome].ritmo ?? acoes[nome].ritmo;
    acoes[nome].quadros = golpes[nome].quadros ?? acoes[nome].quadros;
    golpes[nome].dano *= ficha.forca ?? 1;
    golpes[nome].versoes = golpes[nome].alterna?.map((muda) =>
      ({ ...golpes[nome], ...muda, dano: muda.dano ? muda.dano * (ficha.forca ?? 1) : golpes[nome].dano }));
  }
  if (ficha.acordado) {                // o outro modo é uma ficha igual, só com o que muda
    const { acordado, ...resto } = ficha;
    ficha.acordado = { ...resto, ...acordado };
    completarFicha(/** @type {Ficha} */ (ficha.acordado));
  }
}
PERSONAGENS.forEach(completarFicha);

function carregarImagem(caminho) {
  return insistir(caminho, (endereco) => new Promise((pronto, falhou) => {
    const imagem = new Image();
    imagem.onload = () => pronto(imagem);
    imagem.onerror = falhou;
    imagem.src = endereco;
  }));
}

/** @param {Ficha} ficha */
const caminhoDaImagem = (ficha, pastaDaSkin, arquivo) =>
  ['img', ficha.pasta, pastaDaSkin, ficha.subpasta, `${arquivo}.png`].filter(Boolean).join('/');

// Carrega todas as imagens de todas as fichas antes de o jogo começar.
function carregarPersonagens() {
  const esperas = [...Object.values(PROJETEIS), ...Object.values(JANELAS)]
    .map((projetil) => carregarImagem(projetil.arquivo).then((img) => { projetil.imagem = img; }));
  for (const ficha of /** @type {Ficha[]} */ (PERSONAGENS.flatMap((f) => (f.acordado ? [f, f.acordado] : [f])))) {
    for (const [nome, acao] of Object.entries(ficha.acoes)) {
      esperas.push(
        carregarImagem(caminhoDaImagem(ficha, '', acao.arquivo ?? nome)).then((img) => { acao.imagem = img; })
      );
    }
  }
  return Promise.all(esperas);
}

// As roupas extras só carregam quando alguém escolhe. Elas entram todas de uma vez,
// para o lutador não aparecer com uma roupa em cada movimento.
/** @param {Ficha} ficha */
async function carregarSkin(ficha, skin) {
  const esta = ficha.skins[skin];
  const { pasta, pintar } = esta;
  ficha.carregando ??= new Set();
  if ((!pasta && !pintar) || ficha.imagensDaSkin[skin] || ficha.carregando.has(esta)) return;
  ficha.carregando.add(esta);
  if (ficha.acordado) carregarSkin(/** @type {Ficha} */ (ficha.acordado), skin);
  /** @type {Record<string, Desenho>} */
  const imagens = {};
  const arquivos = new Set(Object.entries(ficha.acoes).map(([nome, acao]) => acao.arquivo ?? nome));
  await Promise.all([...arquivos].map((arquivo) =>
    carregarImagem(caminhoDaImagem(ficha, pasta, arquivo))
      .then(async (img) => { imagens[arquivo] = pintar ? await virarImagem(await pintar(img, ficha, arquivo)) : img; })
      .catch(() => {})                // esta imagem fica com a roupa padrão
  ));
  ficha.carregando.delete(esta);
  if (ficha.skins[skin] === esta) ficha.imagensDaSkin[skin] = imagens;      // a pessoa pode ter mudado o visual enquanto isso
}

// Uma folha pintada na hora ocupa muita memória. Como imagem comum, o navegador guarda ela compactada.
/** @param {Desenho} folha @returns {Promise<Desenho>} */
const virarImagem = (folha) => new Promise((pronto) => {
  if (NO_COMPUTADOR || !(folha instanceof HTMLCanvasElement)) { pronto(folha); return; }      // direto da pasta, o navegador não deixa
  folha.toBlob((dados) => {
    const imagem = new Image();
    imagem.onload = () => { URL.revokeObjectURL(imagem.src); pronto(imagem); };
    imagem.onerror = () => pronto(folha);
    imagem.src = URL.createObjectURL(dados);
  });
});

/** @param {Ficha} ficha */
function imagemDa(ficha, nomeDaAcao, skin = skinPadrao(ficha)) {
  const acao = ficha.acoes[nomeDaAcao];
  return ficha.imagensDaSkin[skin]?.[acao.arquivo ?? nomeDaAcao] ?? acao.imagem;
}
