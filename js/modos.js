// Os modos de jogo. Cada um fica no arquivo dele e diz aqui, com MODOS.nome = { ... }, só o que faz de
// diferente. O que ele não disser vale o da luta comum, que é o modo "livre", aqui embaixo.
//
//   escolheUm    -> true se a pessoa escolhe só o lutador dela
//   titulo()     -> o que aparece em cima da escolha do lutador
//   escolheu()   -> o que vem depois de escolher
//   nivel()      -> a dificuldade do computador nesta luta
//   abertura()   -> o que aparece na tela antes do "Lutem!"
//   comecou()    -> muda a luta que acabou de ser criada
//   resultado()  -> a frase grande da tela final; recebe quem venceu e quem perdeu
//   acabou()     -> anota o resultado e devolve o que fica escrito no primeiro botão da tela final
//   seguir()     -> o que esse botão faz
//   botoes       -> os outros botões da tela final, além do Início
//   sair, aoSair -> o botão de sair da pausa: o que está escrito nele e o que ele faz

/** @type {Record<string, Modo>} */
const MODOS = {
  livre: {
    escolheUm: false,
    titulo: () => (vezDe('j1') === 'j2' ? 'Escolha o adversário' : 'Escolha seu larper'),
    escolheu: () => abrirCenarios(),
    nivel: () => DIFICULDADES[dificuldade],
    abertura: () => 'Preparar',
    comecou() {},
    resultado: (vencedor) => `${vencedor.ficha.nome} (${controladoPeloPC(vencedor) ? 'computador' : quemE(vencedor).toUpperCase()}) venceu`,
    acabou: () => 'Revanche',
    seguir() { comecarLuta(); acabarConversa(); },      // já se falaram
    botoes: ['trocar', 'trocar-lugar', 'outro-nivel'],
    sair: 'Trocar larper',
    aoSair: () => abrirSelecao()
  }
};

let modo = 'livre';                 // o de agora: um nome de MODOS

/**
 * O que o modo de agora diz sobre isto ou, se ele não diz nada, o que vale na luta comum.
 * @template {keyof Modo} T
 * @param {T} nome
 * @returns {Required<Modo>[T]}
 */
const noModo = (nome) => /** @type {any} */ (MODOS[modo][nome] ?? MODOS.livre[nome]);

function entrarNoModo(nome, contraPC = true) {
  modo = nome;
  contraComputador = contraPC;
}
