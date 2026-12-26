// Descreve o formato dos dados do jogo. O navegador não usa este arquivo:
// ele serve para o VS Code completar nomes e sublinhar erros em vermelho.
// "?" depois do nome quer dizer que o campo é opcional.

// Ficam no index.html, que é quem abre os outros arquivos.
declare const NO_COMPUTADOR: boolean;
declare const enderecoDe: (arquivo: string) => string;
declare function insistir<T>(arquivo: string, pedir: (endereco: string) => Promise<T>): Promise<T>;
declare let convite: Convite | undefined;

/** O navegador se oferecendo para instalar o jogo. */
interface Convite extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface Navigator {
  standalone?: boolean;         // só no iPhone e no iPad: o jogo foi aberto pelo ícone
}

interface Golpe {
  nome: string;
  dano: number;
  quadroAcerto: number;
  alcance: number;
  topo: number;
  base: number;
  descanso: number;
  avanco?: number;
  ritmo?: number;
  emenda?: number;
  dosLados?: boolean;
  vezes?: number;
  sangra?: number;
  voa?: number;
  paralisa?: number;
  salto?: { altura: number; passos: number; longe: number };
  joga?: number;
  quadros?: number;
  projetil?: 'acaraje' | 'sono' | 'rede' | 'sombra' | 'push' | 'bug' | 'rosa';
  aCada?: number;
  agarra?: number;
  suspende?: number;
  fura?: boolean;
  escurece?: boolean;
  atravessa?: boolean;
  som?: 'fogo' | 'rugido' | 'corte' | 'lamina' | 'flex' | 'aura' | 'machado' | 'raio';
  pegaEsquiva?: boolean;
  dorme?: boolean;
  acorda?: boolean;
  alterna?: Partial<Golpe>[];
  versoes?: Golpe[];            // feitas a partir de "alterna", em personagens.js
  cura?: number;
  troca?: number;
  corta?: boolean;
  colhe?: number;
  silencio?: number;
  apaga?: boolean;
  textao?: boolean;
  floresce?: boolean;
  janela?: NomeJanela;
  resposta?: NomeJanela;
  certeiro?: boolean;
  liga?: number;
  quica?: boolean;
  centraliza?: boolean;
  constrange?: number;
  surge?: number;
  colado?: number;
  formas?: boolean;
  arremate?: number;
  letreiro?: string[];
  tonteia?: number;
  onda?: { dano: number; longe: number; passo: number; codigo?: string };
  bugs?: boolean;
  raio?: boolean;
  lanca?: { longe: number; sobe: number };
  aereo?: boolean;
  pega?: boolean;
  erra?: number;
  arte?: string;
  numero?: string;
  sobe?: number;
  contamina?: boolean;
  chute?: boolean;
  acao?: NomeAcao;
  frase?: string;               // texto que aparece com a arte, se for diferente do nome
}

type NomeJanela = 'claude' | 'resumo' | 'desfazer' | 'trocado' | 'erro';

interface Projetil {
  arquivo: string;
  quadros: number;
  rastro?: number;
  reto?: boolean;
  solta?: boolean;
  ritmo?: number;
  imagem?: HTMLImageElement;    // preenchida quando a imagem carrega
}

type NomeTalento = 'vida' | 'velocidade' | 'defesa' | 'energia' | 'performance' | 'vampiro' | 'desfaz' | 'furia';

type NomeTom = 'verde' | 'go';

interface Talento {
  nome: string;
  dica: string;
  vida?: number;
  velocidade?: number;
  pulo?: number;
  defesa?: number;
  energia?: number;
  roubo?: number;
  desfaz?: number;
  furia?: { cada: number; soma: number };
}

interface Acao {
  quadros: number;
  ritmo: number;
  arquivo?: string;             // nome da imagem, se for diferente do nome da ação
  achatar?: number;             // altura do desenho, de 0 a 1
  repete?: number;              // na derrota, quantos dos últimos quadros continuam se repetindo
  vagar?: number;               // quantas vezes mais devagar os que se repetem passam (4 é o normal)
  sentado?: boolean;            // na comemoração, a pessoa está sentada: o balão da foto desce
  imagem?: HTMLImageElement;    // preenchida quando a imagem carrega
}

type NomeAtaque = 'soco' | 'chute' | 'rasteira' | 'voadora' | 'agarrar' | 'atacar' | 'forte' | 'especial';
type NomeAcao = 'parado' | 'correr' | 'pular' | 'cair' | 'dano' | 'derrota' | 'defender' | 'abaixar' | 'esquivar' | 'vitoria' | 'provocar' | 'quadrado' | 'centralizar' | 'transformar' | NomeAtaque;

// O que acontece quando um golpe encosta.
interface Acerto {
  tipo: NomeAtaque;
  golpe: Golpe;
  forca?: number;               // o counter bate mais forte
  desviou?: boolean;            // o outro esquivou na hora certa
  ultimo: boolean;              // falso enquanto ainda vem outro acerto do mesmo golpe
  solto?: boolean;              // quem bateu foi uma caixa, e não o corpo de quem ataca
  junto?: boolean;              // o mesmo golpe já pegou outra pessoa neste passo
  direcao?: 1 | -1;             // para que lado empurra, quando não é o contrário de quem ataca
  area: { esquerda: number; direita: number; topo: number; base: number };
}

// Tudo sobre um golpe que acabou de encostar, para os avisos, as faíscas e os sons (acerto.js).
interface Pancada {
  atacante: Lutador;
  alvo: Lutador;
  acerto: Acerto;
  direcao: number;
  defendeu: boolean;
  quebrou?: boolean;            // a defesa do outro
  solto: boolean;               // não foi o corpo de quem ataca, ou já contou neste passo
  absorveu: boolean;            // roubou vida
  parcial: boolean;             // ainda vem outro acerto do mesmo golpe
  counter: boolean;
  decisivo: boolean;            // tirou a última vida ou uma barra inteira
  peso: { congelar: number; tremor: number; faiscas: number; vibra: number };
}

type NomeComando = 'esquerda' | 'direita' | 'pular' | 'abaixar' | 'soco' | 'chute' | 'atacar' | 'forte' | 'especial' | 'defender' | 'esquivar' | 'agarrar' | 'provocar' | 'chamar';

// O que se liga na tela do lugar (preparo.js).
type NomeDaCena = 'noite' | 'chuva' | 'raios' | 'neblina' | 'vento' | 'perigos' | 'tres';

// Os campos estão explicados em perigos.js.
interface Perigo {
  nome: string;
  jeito: 'cai' | 'rola' | 'quica' | 'voa' | 'choque';
  dano: number;
  veloz?: number;
  quantos?: number;
  zoom: number;
  som: 'baque' | 'rodas' | 'apito' | 'latido' | 'vento' | 'choque' | 'agua';
  antes?: 'buzina';             // o som do aviso, se for outro
  letras: string[][];
}

// Um perigo que está na tela.
interface PerigoSolto {
  x: number;
  y: number;
  vx: number;
  vy: number;
  quadro: number;
  passos: number;               // negativo enquanto só avisa
  pegou: any[];                 // cada um só leva uma vez
  fim: number;                  // passos até sumir; 0 = ainda vale
}

type NomeDoFinal = 'estrela' | 'bola' | 'carimbo' | 'balao' | 'galinha';

// A finalização que está acontecendo (finalizacao.js).
interface Final {
  tipo: NomeDoFinal;
  alvo: any;
  passos: number;
  para: number;                 // para que lado vai: 1 ou -1
  x: number;
  y: number;
  vx: number;
  vy: number;
}

// Um passo guardado para o replay (replay.js).
interface CopiaDaLuta {
  luta: any;
  camera: number;
}

type NomeRegra = 'lua' | 'dobro' | 'especial' | 'umgolpe' | 'cabecao';

// Um botão das telas de lista. Os campos estão explicados em menus.js.
interface Opcao {
  nome: string;
  dica?: string;
  abrir: () => void;
  valor?: () => string;
  ligada?: () => boolean;
  some?: () => boolean;
}

interface Menu {
  titulo: string;
  volta?: string;
  opcoes: Opcao[];
  rodape?: Opcao[];             // aparecem embaixo, do lado do Voltar
}

// O que um modo de jogo muda. Os campos estão explicados em modos.js.
interface Modo {
  voltar?: () => void;
  regras?: () => NomeRegra[];
  cena?: () => NomeDaCena[];
  fecho?: () => boolean;
  semente?: () => number | undefined;
  contagem?: () => string;
  terminou?: () => void;
  detalhe?: () => string;
  rotulo?: (lutador: Lutador) => string;
  amigo?: (time: number) => boolean;
  deNovo?: () => void;
  escolheUm?: boolean;
  treino?: boolean;
  guiar?: () => void;
  titulo?: () => string;
  escolheu?: () => void;
  nivel?: () => Dificuldade;
  abertura?: () => string;
  comecou?: () => void;
  resultado?: (vencedor: any, perdedor: any) => string;
  acabou?: () => string;
  seguir?: () => void;
  botoes?: string[];
  sair?: string;
  aoSair?: () => void;
  foto?: () => Partial<CenaDaFoto> | null;
}

// O que aparece na foto da vitória (foto.js).
interface CenaDaFoto {
  titulo: string;               // a frase grande
  texto: string;                // a linha embaixo dela
  frase: string;                // o que quem venceu diz no balão
  cor: string;                  // da frase grande
  emPe: { ficha: Ficha; skin: number }[];
  caidos: { ficha: Ficha; skin: number }[];      // com mais de dois, viram uma pilha
}

// Um título e como ganhar. Os campos estão explicados em perfil.js.
interface Conquista {
  id: string;
  titulo: string | [string, string];
  como: string;
  ganhou?: (resumo: Resumo, perfil: Perfil) => boolean;
}

interface Perfil {
  titulo: string;               // o id da conquista em uso
  jeito: number;                // 0 ou 1: qual dos dois títulos aparece
  ganhas: Record<string, string>;      // id e o dia em que ganhou
  com: Record<string, { lutas: number, vitorias?: number }>;       // com cada larper
  contra: Record<string, { lutas: number, derrotas?: number }>;    // contra cada larper
  golpes: Record<string, number>;
  desvios: number;
  counters: number;
  provocou: number;
  maiorCombo: number;
  sequencia: number;            // vitórias seguidas até agora
  maiorSequencia: number;
  tempo: number;                // passos lutando
}

// O que a pessoa fez em uma luta.
interface Conta {
  golpes: Partial<Record<NomeAtaque, number>>;
  desvios: number;
  seguidos: number;             // desvios sem apanhar no meio
  maisSeguidos: number;
  counters: number;
  provocou: number;
  maiorCombo: number;
  levou: number;                // vida que perdeu
  atras: boolean;               // chegou a ficar com menos barras que o outro
  ultimo: '' | 'amigo' | NomeAtaque;
}

interface Resumo extends Conta {
  venceu: boolean;
  tempo: number;
  vida: number;
  contra: string[];             // as pastas de quem estava do outro lado
  comum: boolean;               // sem regra maluca e com a vida inteira dos dois lados
  insano: boolean;
  emDupla: boolean;
  caidos: number;
}

interface PassoDoTutorial {
  golpe?: 'atacar' | 'forte' | 'especial';      // com ele, só o texto é obrigatório
  titulo?: string;
  texto: string;
  usa?: NomeComando[];
  juntos?: boolean;             // as teclas são apertadas ao mesmo tempo
  acordado?: boolean;           // o passo é no segundo modo do lutador
  energia?: boolean;            // deixa a barra do especial cheia
  enche?: boolean;              // a barra enche como na luta, só que mais depressa
  amigo?: boolean;              // dá para chamar o amigo
  golpes?: NomeAtaque[];        // nas missões, a sequência inteira
  boneco?: (boneco: any, treino: any) => void;
  feito?: (treino: any) => boolean;
}

interface Treino {
  passos: PassoDoTutorial[];
  dica?: string;                // aparece no fim
}

// Uma folha de quadros: a imagem do arquivo ou a pintada na hora.
type Desenho = HTMLImageElement | HTMLCanvasElement;

interface Skin {
  nome: string;
  pasta?: string;               // sem pasta = imagens padrão do lutador
  cor?: string;                 // cor do quadradinho na tela de seleção
  // Muda a imagem depois de carregar (segredos.js e visual.js). Sem arquivo, é a folha de recortes do Cabeção.
  pintar?: (imagem: HTMLImageElement, ficha: Ficha, arquivo: string) => Desenho | Promise<Desenho>;
  arte?: (caminho: string) => Promise<string>;      // a arte do especial, com as cores trocadas
  visual?: Visual;              // só na que a pessoa montou
}

type NomeAcessorio = 'mochila' | 'corrente' | 'oculos' | 'bone';

// O que a pessoa montou no Personalizar.
interface Visual {
  roupa: string;                // o nome de uma skin, ou "livre" para usar as cores daqui
  camisa: string;
  calca: string;
  acessorios: NomeAcessorio[];
}

type EncaixesPorFolha = Record<string, number[]>;
// Feito por ferramentas/gerar_acessorios.py. Está explicado no começo do encaixes.js.
interface Encaixes {
  recortes: number[];
  cabeca: EncaixesPorFolha;
  mochila: EncaixesPorFolha;
  corrente: EncaixesPorFolha;
  oculos: EncaixesPorFolha;
  bone: EncaixesPorFolha;
  oculosSolto?: EncaixesPorFolha;       // para o Cabeção, só das folhas em que algo passa na frente da cabeça
  boneSolto?: EncaixesPorFolha;
}

// Um quadro na hora de desenhar. No Cabeção ele vem pronto, em uma folha maior (cabecao.js).
interface QuadroPronto {
  imagem: Desenho;
  quadro: number;
  largura: number;
  altura: number;
  centroX: number;
  peY: number;
}

interface Ficha {
  nome: string;
  nomeCompleto?: string;        // aparece onde há espaço; sem ele, vale o nome
  bom?: string;                 // o ponto forte e o ponto fraco, escritos na escolha
  ruim?: string;
  pasta: string;
  talento?: NomeTalento;
  arte?: string;                // imagem grande que cruza a tela no especial
  cor?: string;                 // cor da faixa atrás da arte
  skins?: Skin[];
  imagensDaSkin?: Record<string, Desenho>[];    // preenchido quando a skin carrega
  carregando?: Set<Skin>;
  quadro: [largura: number, altura: number];
  escala: number;
  centroX: number;
  peY: number;
  espaco?: number;
  forca?: number;               // multiplica o dano de todos os golpes
  numeros?: string[];           // sobem na tela, um a cada soco, repetindo a lista
  setas?: boolean;              // na comemoração, setas sobem atrás da pessoa
  coracoes?: boolean;           // na comemoração, joga corações para os dois lados
  tom?: NomeTom;                // cor da energia
  trava?: number;               // espera a mais depois de cada golpe
  forma?: { nome: string; grito: string };      // no outro modo: o que aparece quando ele começa
  falas?: Partial<Record<'escolha' | 'proprio' | 'especial' | 'apanhar' | 'provocar', string>>;      // aparecem escritas até existir a gravação
  icone?: 'rosa' | 'chaves' | 'acaraje' | 'espada' | 'meiameia' | 'garrafa' | 'livro' | 'seissete' | 'aura' | 'fogo';      // desenho do golpe próprio no celular
  subpasta?: string;            // onde ficam as imagens do outro modo, dentro da pasta da skin
  acordado?: Partial<Ficha>;    // o que muda depois de um golpe com "acorda"
  desperta?: number;            // com esta parte da vida muda sozinho para o outro modo
  dura?: number;                // no outro modo: passos até voltar
  fraqueza?: number;            // quanto leva do dano dos chutes
  resiste?: number;             // quanto leva do resto
  petalas?: number;             // quantas caem no chão a cada golpe que acerta
  despedida?: NomeJanela;       // janela que abre quando é nocauteado
  olhaPara: 1 | -1;
  velocidade: number;
  pulo: number;
  golpes: { atacar: Golpe } & Partial<Record<NomeAtaque, Golpe>>;
  acoes: Partial<Record<NomeAcao, Acao>>;
}

// Conversa entre dois lutadores. As pastas dizem quem é quem.
interface Confronto {
  entre: [string, string];
  entradas?: [quem: string, texto: string][][];
  vitoria?: Record<string, string>;
  derrota?: Record<string, string>;
}

// Como o computador luta. As chances vão de 0 a 1.
interface Dificuldade {
  nome: string;
  dica: string;
  reacao: number;
  hesita: number;
  agressao: number;
  reflexo: number;
  combo: number;
  especial: number;
  quebra: number;
  previne: number;
  aprende: number;
  escapa: number;
  ajuda: number;                // chance, a cada decisão, de chamar o amigo
}

interface Camada {
  arquivo: string;
  fundura: number;
  vento?: number;
  passa?: { cada: number; leva: number };      // em segundos
  quadros?: number;
  ritmo?: number;
  festa?: number;
  x?: number;
  y?: number;
  turma?: { tamanho: 'perto' | 'longe'; atras?: [number, number][]; frente?: [number, number][] };      // onde os amigos assistem
  imagem?: HTMLImageElement;    // preenchida quando a imagem carrega
}

interface Cenario {
  nome: string;
  pasta: string;
  tempo?: { ate?: string; janelas?: [number, number, number, number][]; goteiras?: number[]; escuro?: number; acendem?: boolean; luzes?: [number, number, number, number][] };      // explicado em clima.js
  camadas: Camada[];
}
