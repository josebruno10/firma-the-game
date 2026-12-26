// Os modos de jogo. Cada um fica no arquivo dele e diz aqui, com MODOS.nome = { ... }, só o que faz de
// diferente. O que ele não disser vale o da luta comum, que é o modo "livre", aqui embaixo.
//
//   escolheUm    -> true se a pessoa escolhe só o lutador dela
//   treino       -> true se a luta não tem tempo nem nocaute e não conta no perfil
//   guiar()      -> no treino, roda a cada passo no lugar do computador e do relógio
//   titulo()     -> o que aparece em cima da escolha do lutador
//   escolheu()   -> o que vem depois de escolher
//   voltar()     -> para onde o Esc vai na tela de escolher
//   nivel()      -> a dificuldade do computador nesta luta
//   regras()     -> as regras malucas que valem (regras.js)
//   cena()       -> o que a pessoa ligou na tela do lugar: clima, perigos e melhor de três (preparo.js)
//   fecho()      -> true se a luta termina aqui: só então há finalização e replay
//   amigo(time)  -> se este lado pode chamar um amigo (amigo.js)
//   semente()    -> um número para os sorteios da luta se repetirem iguais (sorteio.js)
//   rotulo(l)    -> o que aparece do lado do nome do lutador, no placar
//   abertura()   -> o que aparece na tela antes do "Lutem!"
//   contagem()   -> texto pequeno embaixo do tempo
//   comecou()    -> muda a luta que acabou de ser criada
//   terminou()   -> o que acontece depois do nocaute: em geral, a tela final
//   resultado()  -> a frase grande da tela final; recebe quem venceu e quem perdeu
//   detalhe()    -> a linha embaixo dela
//   acabou()     -> anota o resultado e devolve o que fica escrito no primeiro botão da tela final
//   seguir()     -> o que esse botão faz
//   botoes       -> os outros botões da tela final, além do Início
//   sair, aoSair -> o botão de sair da pausa: o que está escrito nele e o que ele faz
//   deNovo()     -> o botão Jogar de novo da festa do campeão
//   foto()       -> o que muda na foto da vitória (foto.js), ou null se esta luta não tem foto

/** @type {Record<string, Modo>} */
const MODOS = {
  livre: {
    escolheUm: false,
    treino: false,
    guiar() {},
    titulo: () => (vezDe('j1') === 'j2' ? 'Escolha o adversário' : 'Escolha seu larper'),
    escolheu: () => abrirCenarios(),
    voltar: () => (contraComputador ? abrirDificuldade() : sairDaDificuldade()),
    nivel: () => DIFICULDADES[dificuldade],
    regras: () => [...regrasLigadas],
    cena: () => [...preparo],
    fecho: () => true,
    amigo: () => true,
    semente: () => undefined,
    rotulo: (lutador) => (controladoPeloPC(lutador) ? 'PC' : quemE(lutador).toUpperCase()),
    abertura: () => nomeDasRegras() ?? 'Preparar',
    contagem: () => '',
    comecou() {},
    terminou: () => mostrarResultado(),
    resultado: (vencedor) => !vencedor ? 'Empate' : `${vencedor.ficha.nome} (${controladoPeloPC(vencedor) ? 'computador' : quemE(vencedor).toUpperCase()}) venceu`,
    detalhe: () => placarDaSerie(),
    acabou: () => 'Revanche',
    seguir() { comecarLuta(); acabarConversa(); },      // já se falaram
    botoes: ['trocar', 'trocar-lugar', 'outro-nivel'],
    sair: 'Trocar larper',
    aoSair: () => abrirSelecao(),
    deNovo: () => irAoInicio(),
    foto: () => ({})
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
