// Desafio do dia: o mesmo lutador, o mesmo adversário, o mesmo lugar e a mesma regra para todo mundo.
// Tudo sai da data, então ninguém precisa de internet para combinar. Ganha quem vencer mais rápido, e
// cada um manda o tempo no grupo.

// Sem "Um golpe e acabou", que seria só sorte. O vazio é uma luta comum.
/** @type {(NomeRegra | '')[]} */
const REGRAS_DO_DIA = ['', '', ...REGRAS.map(({ id }) => id).filter((id) => id !== 'umgolpe')];

MODOS.desafio = {
  escolheUm: true,
  nivel: () => DIFICULDADES[desafio.nivel],
  regras: () => (desafio.regra ? [desafio.regra] : []),
  cena: () => [],
  semente: () => desafio.semente,
  abertura: () => 'Desafio do dia',
  resultado: (vencedor) => (luta.venceu === 1 ? `Venceu em ${emSegundos(tempoDaLuta())}` : luta.venceu ? `${vencedor.ficha.nome} venceu` : 'Empate'),
  detalhe: () => anotarNoDesafio(),
  acabou: () => 'Tentar de novo',
  seguir() { lutarNoDesafio(); },
  botoes: ['mandar'],
  sair: 'Sair do desafio',
  aoSair: () => abrirDesafio(),
  foto: () => ({ texto: `Desafio do dia · contra ${nomesDe(doTime(3 - luta.venceu))} · ${emSegundos(tempoDaLuta())}` })
};

/** @type {{ dia: string, quem: number, outro: number, lugar: number, nivel: number, regra: NomeRegra | '', semente: number }} */
let desafio;

const doisDigitos = (n) => String(n).padStart(2, '0');
const hoje = (data = new Date()) => `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`;
const emSegundos = (passos) => `${(passos / 60).toFixed(1).replace('.', ',')} s`;
const tempoDaLuta = () => TEMPO_DE_LUTA * 60 - luta.tempo + luta.antes;      // antes: o tempo dos outros rounds

function sortearDesafio(dia) {
  semear(Number(dia.replaceAll('-', '')) * 7919);
  const quem = Math.floor(acaso() * PERSONAGENS.length);
  const outro = (quem + 1 + Math.floor(acaso() * (PERSONAGENS.length - 1))) % PERSONAGENS.length;
  return {
    dia, quem, outro, lugar: Math.floor(acaso() * CENARIOS.length), nivel: sortear([1, 2, 2, 3]),
    regra: sortear(REGRAS_DO_DIA), semente: Math.floor(acaso() * 2 ** 31)
  };
}

// O que ficou guardado de hoje. De um dia para o outro, só as vitórias seguidas continuam.
/** @typedef {{ dia: string, melhor?: number, tentativas: number, seguidos: number, venceuEm?: string }} Guardado */
/** @returns {Guardado} */
function guardadoDeHoje() {
  const guardado = lerGuardado('firma-desafio', /** @type {Guardado} */ ({ dia: '', tentativas: 0, seguidos: 0 }));
  if (guardado.dia === hoje()) return guardado;
  const ontem = hoje(new Date(Date.now() - 24 * 60 * 60 * 1000));
  return { dia: hoje(), tentativas: 0, seguidos: guardado.venceuEm === ontem ? guardado.seguidos : 0, venceuEm: guardado.venceuEm };
}

function melhorDeHoje() {
  const { melhor } = guardadoDeHoje();
  return melhor ? `Hoje: ${emSegundos(melhor)}` : '';
}

function descreverDesafio() {
  const regra = REGRAS.find(({ id }) => id === desafio.regra)?.nome;
  return [CENARIOS[desafio.lugar].nome, `PC no ${DIFICULDADES[desafio.nivel].nome}`, regra].filter(Boolean).join(' · ');
}

function abrirDesafio() {
  entrarNoModo('desafio');
  luta = null;
  calar();
  desafio = sortearDesafio(hoje());
  cenario = CENARIOS[desafio.lugar];
  const [voce, ele] = [PERSONAGENS[desafio.quem], PERSONAGENS[desafio.outro]];
  $('desafio-dupla').replaceChildren(criarRetrato(voce, roupas.j1[desafio.quem], 'Você'), Object.assign(document.createElement('b'), { textContent: 'x' }), criarRetrato(ele, skinPadrao(ele), 'PC'));
  $('desafio-texto').textContent = descreverDesafio();
  const { melhor, tentativas, seguidos } = guardadoDeHoje();
  $('desafio-tempo').textContent = !tentativas ? 'Vença o mais rápido que der e mande o tempo no grupo.'
    : `${melhor ? `Seu melhor tempo: ${emSegundos(melhor)}` : 'Ainda não venceu hoje'} · Tentativas: ${tentativas}${seguidos > 1 ? ` · ${seguidos} dias seguidos` : ''}`;
  $('desafio-mandar').hidden = !melhor;
  mostrarTela('desafio');
  $('desafio-lutar').focus();
}

function lutarNoDesafio() {
  if (desafio.dia !== hoje()) { abrirDesafio(); return; }       // virou o dia com o jogo aberto
  escolhas.j1.indice = desafio.quem;
  escolhas.j2.indice = desafio.outro;
  roupas.j2[desafio.outro] = skinPadrao(PERSONAGENS[desafio.outro]);
  cenario = CENARIOS[desafio.lugar];
  comecarLuta();
  acabarConversa();
}

// Conta a tentativa e, se foi a mais rápida, guarda o tempo. Devolve o que aparece embaixo do resultado.
function anotarNoDesafio() {
  const guardado = guardadoDeHoje();
  const tempo = tempoDaLuta();
  const antes = guardado.melhor;
  guardado.tentativas++;
  if (luta.venceu === 1) {
    if (guardado.venceuEm !== guardado.dia) { guardado.seguidos++; guardado.venceuEm = guardado.dia; }
    if (!(antes <= tempo)) guardado.melhor = tempo;
  }
  guardar('firma-desafio', guardado);
  if (guardado.seguidos >= 3) conquistar('pontual');
  $('mandar').hidden = !guardado.melhor;
  if (luta.venceu !== 1) return antes ? `Seu melhor tempo hoje: ${emSegundos(antes)}` : 'Hoje ainda dá: tente de novo';
  return antes === undefined ? 'Primeira vitória do dia!' : antes <= tempo ? `Seu melhor hoje: ${emSegundos(antes)}` : `Novo recorde! Antes era ${emSegundos(antes)}`;
}

function mandarDesafio(botao) {
  const { dia, melhor, tentativas } = guardadoDeHoje();
  const [, mes, numero] = dia.split('-');
  mandar(botao, [
    `FIRMA, THE GAME: desafio de ${numero}/${mes}`,
    `${PERSONAGENS[desafio.quem].nome} x ${PERSONAGENS[desafio.outro].nome} · ${descreverDesafio()}`,
    `Venci em ${emSegundos(melhor)} (${tentativas} ${tentativas === 1 ? 'tentativa' : 'tentativas'}). Quem faz melhor?`,
    ENDERECO_DO_JOGO
  ].join('\n'));
}
