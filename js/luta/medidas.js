// Os números gerais da luta: tamanho da tela, vida, defesa, esquiva, counter e combo.
// Os de cada golpe ficam em lutadores/habilidades.js.

const LARGURA = 1024;
const ALTURA = 576;
const CHAO = 520;
const GRAVIDADE = 0.8;
const BARRAS = 2;           // barras de vida, tudo no mesmo round
const VIDA_CHEIA = 140 * BARRAS;
const MARGEM = 45;          // distância mínima até a borda da tela
const MEIO_CORPO = 36;      // metade da largura que pode ser atingida
const ALTURA_CORPO = 150;
const ALTURA_ABAIXADO = 104;   // o soco passa por cima
const DISTANCIA_MAXIMA = 900;  // para os dois caberem sempre na tela
const MEMORIA_TECLA = 8;    // um aperto adiantado ainda vale por 8 passos

// A defesa segura tudo, menos o golpe forte, que quebra ela e deixa tonto. Do especial passa um pouco.
const CORTE_DEFESA = 0.2;     // parte do dano do especial que passa
const TONTO = 45;             // passos parado depois de ter a defesa quebrada
const ENERGIA_CHEIA = 100;    // barra do especial
// Só o começo da esquiva desvia (janela). Desviar na hora do golpe abre o counter.
const ESQUIVA = { passos: 16, janela: 10, velocidade: 13, descanso: 40 };
// Passos para responder depois de defender ou de desviar. O golpe sai na hora e ninguém interrompe.
const CONTRA = { defesa: 22, esquiva: 45 };
const FORCA_DO_COUNTER = 1.5;
const ATRITO = 0.82;          // atacando ou ferido, desliza até parar
const EMPURRAO = { soco: 4, chute: 6, rasteira: 5, voadora: 3, atacar: 5.5, agarrar: 9, forte: 13, especial: 16 };
const PROVOCACAO = 20;         // quanto a barra do especial enche se ninguém interromper

// Combo: quem acerta pode emendar o próximo golpe sem esperar o anterior acabar.
// A ordem é até 3 golpes leves (soco, chute ou golpe próprio, em qualquer ordem),
// depois o forte, depois o especial.
const LEVES = ['soco', 'chute', 'rasteira', 'voadora', 'atacar'];
const MAX_LEVES = 3;
const REDUCAO_COMBO = [1, 0.8, 0.65, 0.5, 0.4];   // cada golpe seguido tira menos vida

/** @type {NomeAtaque[]} */
const ATAQUES = ['especial', 'agarrar', 'forte', 'atacar', 'chute', 'soco'];

// Tamanho do mundo: muda com o cenário, porque a câmera anda para os lados.
const mundo = { sobra: 0, gravidade: GRAVIDADE, impulso: 1 };      // as duas últimas mudam na gravidade de lua (regras.js)
const limitarX = (x) => Math.max(MARGEM - mundo.sobra, Math.min(LARGURA - MARGEM + mundo.sobra, x));

const COLADO = 50;            // distância de quem aparece nas costas do outro

// Ctrl + Z: o lutador guarda onde esteve e volta por esse caminho.
const LEMBRANCA = 120;        // passos guardados (2 segundos)
const REBOBINA = 4;           // passos desfeitos a cada passo do jogo
