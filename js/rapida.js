// Luta rápida: um botão no início que repete a última luta comum, com os mesmos larpers, as mesmas roupas, o
// mesmo amigo, o mesmo lugar e o que estava ligado nele (preparo.js). Sem nenhuma guardada, sorteia uma.

/** @typedef {{ j1: string, j2: string, roupa1: string, roupa2: string, lugar: string, pc: boolean }} UltimaLuta */

/** @returns {UltimaLuta | null} null se não há nenhuma, ou se alguém dela saiu do jogo */
function ultimaLuta() {
  const ultima = lerGuardado('firma-ultima', /** @type {any} */ ({}));
  const existe = [ultima.j1, ultima.j2].every((pasta) => PERSONAGENS.some((ficha) => ficha.pasta === pasta)) && CENARIOS.some(({ pasta }) => pasta === ultima.lugar);
  return existe ? ultima : null;
}

// Chamada no começo de cada luta comum. As regras malucas não entram: elas são escolhidas a cada vez.
function guardarUltima() {
  if (modo !== 'livre') return;
  const de = (/** @type {'j1' | 'j2'} */ quem) => PERSONAGENS[escolhas[quem].indice];
  const roupa = (/** @type {'j1' | 'j2'} */ quem) => de(quem).skins[roupas[quem][escolhas[quem].indice]].nome;
  guardar('firma-ultima', { j1: de('j1').pasta, j2: de('j2').pasta, roupa1: roupa('j1'), roupa2: roupa('j2'), lugar: cenario.pasta, pc: contraComputador });
}

// No celular sem controle só cabe uma pessoa: a luta de dois vira contra o computador.
/** @param {UltimaLuta | null} ultima */
const rapidaContraPC = (ultima) => !ultima || ultima.pc || cabeQuantos() === 1;

function mostrarRapida() {
  const ultima = ultimaLuta();
  const nome = (/** @type {string} */ pasta) => PERSONAGENS.find((ficha) => ficha.pasta === pasta).nome;
  $('rapida-quem').textContent = ultima ? `${nome(ultima.j1)} x ${nome(ultima.j2)}` : 'Sorteada';
}

function lutarRapido() {
  const ultima = ultimaLuta();
  entrarNoModo('livre', rapidaContraPC(ultima));
  regrasLigadas.clear();
  if (ultima) {
    for (const [quem, roupa] of /** @type {['j1' | 'j2', string][]} */ ([['j1', ultima.roupa1], ['j2', ultima.roupa2]])) {
      const indice = PERSONAGENS.findIndex(({ pasta }) => pasta === ultima[quem]);
      const skin = PERSONAGENS[indice].skins.findIndex(({ nome }) => nome === roupa);
      escolhas[quem].indice = indice;
      roupas[quem][indice] = skin < 0 ? skinPadrao(PERSONAGENS[indice]) : skin;
    }
    lugarEscolhido = CENARIOS.findIndex(({ pasta }) => pasta === ultima.lugar);
  } else {
    escolhas.j1.indice = Math.floor(Math.random() * PERSONAGENS.length);
    sortearAdversario();
    lugarEscolhido = Math.floor(Math.random() * CENARIOS.length);
  }
  cenario = CENARIOS[lugarEscolhido];
  comecarLuta();
  acabarConversa();                 // rápida: sem a conversa do começo
}
