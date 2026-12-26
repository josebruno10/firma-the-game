// Dois contra o chefão: duas pessoas juntas, ou uma com o computador de parceiro, contra o Professor já na
// Forma Suprema e com mais barras de vida. Quem cai espera no chão. O time só perde quando os dois caem.

const BARRAS_DO_CHEFAO = 3;

MODOS.chefao = {
  titulo: () => (!contraComputador ? 'Escolham seus larpers' : vezDe('j1') === 'j2' ? 'Escolha o parceiro' : 'Escolha seu larper'),
  escolheu() {
    cenario = CENARIOS.find(({ pasta }) => pasta === chefaoContra(['j1', 'j2']).lugar);
    MODOS.livre.seguir();
  },
  voltar: () => sairDoModoDeDois('chefao'),
  regras: () => [],
  cena: () => [],
  amigo: () => false,
  abertura: () => 'Chefão!',
  comecou: chamarChefao,
  resultado: (vencedor) => (luta.venceu === 1 ? 'O chefão caiu!' : !vencedor ? 'Empate' : `${vencedor.ficha.nome} venceu`),
  detalhe: () => (luta.venceu === 1 ? `Em ${emSegundos(tempoDaLuta())}` : luta.venceu ? `Faltou ${Math.ceil(luta.pc.parteDaVida * 100)}% da vida dele` : ''),
  acabou() {
    if (luta.venceu !== 1) return 'Tentar de novo';
    conquistar('chefao');
    return 'De novo';
  },
  botoes: ['trocar'],
  aoSair: () => abrirSelecao(),
  foto: () => (luta.venceu === 1 ? { titulo: `${nomesDe(doTime(1))} derrubaram o chefão!` } : {})
};

// O chefão é o Professor. Se ele foi escolhido, vira o Zé de espada acesa.
const chefaoContra = (quais) => {
  const escolhidos = quais.map((quem) => PERSONAGENS[escolhas[quem].indice].pasta);
  return CHEFOES.find(({ pasta }) => !escolhidos.includes(pasta)) ?? CHEFOES[0];
};

function chamarChefao() {
  const { j1, j2 } = luta;
  Object.assign(j1, { x: 330 });
  Object.assign(j2, { x: 190, lado: 1, time: 1, lugar: 3, cor: '#9be36a' });
  const { pasta } = chefaoContra(['j1', 'j2']);
  const chefao = new Lutador(PERSONAGENS.find((ficha) => ficha.pasta === pasta), LARGURA - 260, -1);
  chefao.quem = 'pc';
  chefao.darBarras(BARRAS_DO_CHEFAO);
  chefao.trocarDeModo();
  luta.pc = chefao;
  luta.todos = [j1, j2, chefao];
  luta.computadores = [new Computador(chefao, DIFICULDADES[3]), ...(contraComputador ? [new Computador(j2, DIFICULDADES[2])] : [])];
}
