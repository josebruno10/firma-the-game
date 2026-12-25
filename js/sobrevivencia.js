// Sobrevivência: uma vida só e uma fila de larpers, um atrás do outro. A vida que sobrou vai para a
// próxima luta, com um pouco de volta a cada um que cai. Vale quantos a pessoa derrubou.

const CURA_DA_FILA = 45;            // vida que volta depois de cada vitória; uma barra tem 140
const SOBE_A_CADA = 2;              // de quantos em quantos o computador fica um nível mais difícil

MODOS.sobrevivencia = {
  escolheUm: true,
  titulo: () => 'Quem vai encarar a fila?',
  escolheu: comecarFila,
  voltar: () => abrirMenu('modos'),
  regras: () => [],
  cena: () => [],
  nivel: () => DIFICULDADES[Math.min(DIFICULDADES.length - 1, Math.floor(fila.derrubados / SOBE_A_CADA))],
  abertura: () => `Larper nº ${fila.derrubados + 1}`,
  contagem: () => (fila.derrubados ? `${fila.derrubados} no chão` : ''),
  comecou() {
    luta.j2.darBarras(1);
    if (fila.derrubados) Object.assign(luta.j1, { vida: Math.min(luta.j1.vidaCheia, fila.vida + CURA_DA_FILA), energia: fila.energia, desfaz: fila.desfaz });
  },
  fecho: () => luta.venceu !== 1,
  terminou() {
    if (luta.venceu !== 1) { mostrarResultado(); return; }
    const { vida, energia, desfaz } = luta.j1;
    Object.assign(fila, { vida, energia, desfaz, derrubados: fila.derrubados + 1 });
    fila.caidos.push({ ficha: luta.j2.ficha, skin: luta.j2.skin });
    if (fila.derrubados >= 8) conquistar('sobrevivente');
    chamarProximo();
  },
  resultado: () => (fila.derrubados === 0 ? 'Não derrubou ninguém' : `Derrubou ${fila.derrubados} ${fila.derrubados === 1 ? 'larper' : 'larpers'}`),
  detalhe: () => {
    const antes = guardarNaFila();
    const { nome } = PERSONAGENS[fila.quem];
    return fila.derrubados > antes ? `Novo recorde com ${nome}!${antes ? ` Antes era ${antes}` : ''}` : `Recorde com ${nome}: ${antes}`;
  },
  acabou: () => 'De novo',
  seguir: comecarFila,
  botoes: ['trocar'],
  sair: 'Desistir',
  aoSair: () => abrirMenu('modos'),
  foto: () => (fila.derrubados === 0 ? null : {        // a pessoa do lado de quem ela derrubou
    titulo: `${luta.j1.ficha.nome} derrubou ${fila.derrubados}!`, texto: `Sobrevivência · ${cenario.nome}`,
    cor: luta.j1.cor, emPe: [luta.j1], caidos: fila.caidos, frase: ''
  })
};

/** @type {{ quem: number, derrubados: number, vida: number, energia: number, desfaz: number, ordem: { indice: number, skin: number }[], caidos: { ficha: Ficha, skin: number }[] }} */
let fila;

function abrirFila() {
  entrarNoModo('sobrevivencia');
  abrirSelecao();
}

function comecarFila() {
  fila = { quem: escolhas.j1.indice, derrubados: 0, vida: 0, energia: 0, desfaz: 0, ordem: [], caidos: [] };
  chamarProximo();
}

// A turma entra em ordem sorteada. Quando todos já passaram, a fila recomeça.
function chamarProximo() {
  if (fila.ordem.length < 2) {
    const outros = PERSONAGENS.map((_, i) => i).filter((i) => i !== fila.quem && i !== fila.ordem[0]?.indice);
    fila.ordem.push(...embaralhar(outros).map((indice) => ({ indice, skin: sortearRoupa(PERSONAGENS[indice]) })));
  }
  const { indice, skin } = fila.ordem.shift();
  carregarSkin(PERSONAGENS[fila.ordem[0].indice], fila.ordem[0].skin);      // a roupa do seguinte já fica pronta
  escolhas.j1.indice = fila.quem;
  escolhas.j2.indice = indice;
  roupas.j2[indice] = skin;
  if (fila.derrubados % SOBE_A_CADA === 0) cenario = embaralhar(CENARIOS.filter((lugar) => lugar !== cenario))[0];
  comecarLuta();
  acabarConversa();
}

const recordesDaFila = () => lerGuardado('firma-sobrevivencia', {});

// Guarda se for o melhor com este larper, e devolve o que havia antes.
function guardarNaFila() {
  const recordes = recordesDaFila();
  const { pasta } = PERSONAGENS[fila.quem];
  const antes = recordes[pasta] ?? 0;
  if (fila.derrubados > antes) guardar('firma-sobrevivencia', { ...recordes, [pasta]: fila.derrubados });
  return antes;
}

function melhorDaFila() {
  const melhor = Math.max(0, .../** @type {number[]} */ (Object.values(recordesDaFila())));
  return melhor ? `Recorde: ${melhor}` : '';
}
