// As telas que são só uma lista de opções. Todas usam a mesma seção do index.html, e cada lista é um
// item de MENUS. Quer uma opção nova? Acrescente uma linha.
//
//   nome, dica -> o que está escrito no botão
//   abrir()    -> o que ele faz
//   valor()    -> texto do lado do nome, como um recorde (opcional)
//   ligada()   -> para o que liga e desliga: acende o botão (opcional)
//   some()     -> true quando a opção não deve aparecer (opcional)
//   volta      -> para onde vai o Voltar; sem ele, para a tela inicial

/** @type {Record<string, Menu>} */
const MENUS = {
  modos: {
    titulo: 'Modos',
    opcoes: [
      { nome: 'Arcade', dica: 'Oito lutas, e a última é o chefão', valor: () => (subida ? `Luta ${subida.etapa + 1}` : ''), abrir: () => abrirArcade() },
      { nome: 'Sobrevivência', dica: 'Uma vida só e uma fila de larpers', valor: () => melhorDaFila(), abrir: () => abrirFila() },
      { nome: 'Desafio do dia', dica: 'O mesmo para todo mundo: quem é mais rápido?', valor: () => melhorDeHoje(), abrir: () => abrirDesafio() },
      { nome: 'Torneio', dica: 'De 1 a 8 pessoas no mesmo aparelho', valor: () => NOME_DA_FASE[faseDeAgora()?.length] ?? '', abrir: () => abrirTorneio() },
      { nome: 'Luta em dupla', dica: 'Dois larpers de cada lado, trocando no meio', abrir: () => abrirModoDeDois('dupla') },
      { nome: 'Dois contra o chefão', dica: 'Você e mais um contra o Professor', abrir: () => abrirModoDeDois('chefao') },
      { nome: 'Modos malucos', dica: 'Lua, dobro de velocidade, um golpe e acabou…', abrir: () => abrirMenu('malucos') }
    ]
  },
  treino: {
    titulo: 'Treino',
    opcoes: [
      { nome: 'Tutorial', dica: 'Os comandos e os golpes, passo a passo', abrir: () => escolherTreino() },
      { nome: 'Missões de combo', dica: 'Uma lista de sequências para cada larper', valor: () => quantasMissoes(), abrir: () => abrirMissoes() },
      { nome: 'Treino livre', dica: 'Sem tempo e sem nocaute, com o dano na tela', abrir: () => { entrarNoModo('treinolivre'); abrirSelecao(); } }
    ]
  },
  perfil: {
    titulo: 'Perfil',
    opcoes: [
      { nome: 'Personalizar', dica: 'Roupa, cores, boné, óculos, corrente e mochila', valor: () => quantosVisuais(), abrir: () => abrirPersonalizar() },
      { nome: 'Títulos', dica: 'Ganhe nas lutas e use embaixo do nome', valor: () => quantosTitulos(), abrir: () => abrirTitulos() },
      { nome: 'Seus números', dica: 'Quem você mais usa e quem mais ganha de você', abrir: () => abrirNumeros() }
    ]
  },
  opcoes: {
    titulo: 'Opções',
    opcoes: [
      { nome: 'Comandos', dica: 'Todos os golpes e as teclas', abrir: () => abrirAjuda() },
      { nome: 'Trocar as teclas', dica: 'Do teclado e do controle', some: () => noToque() && !temControle(), abrir: () => abrirTrocaDeTeclas() },
      { nome: 'Botões da tela', dica: 'Arraste para o lugar que quiser e mude o tamanho', some: () => !noToque(), abrir: () => abrirAjuste() },
      { nome: 'Som', ligada: () => som.ligado, dica: 'Efeitos, vozes e música', abrir: () => trocarSom() },
      { nome: 'Música', ligada: () => musica.ligada, dica: 'De 8 bits, uma para cada lugar', abrir: () => trocarMusica() },
      { nome: 'Volume', dica: 'Da música, dos efeitos e das vozes', abrir: () => abrirVolume() },
      { nome: 'Replay do nocaute', ligada: () => replay.ligado, dica: 'O golpe final em câmera lenta', abrir: () => trocarReplay() }
    ]
  },
  dupla: {
    titulo: 'Luta em dupla',
    volta: 'modos',
    opcoes: [
      { nome: 'Contra o computador', dica: 'Você leva dois, e ele também', abrir: () => entrarNoModoDeDois('dupla', true) },
      { nome: '2 jogadores', dica: 'Cada pessoa leva dois', abrir: () => entrarNoModoDeDois('dupla', false) }
    ]
  },
  chefao: {
    titulo: 'Dois contra o chefão',
    volta: 'modos',
    opcoes: [
      { nome: '2 jogadores', dica: 'Vocês dois juntos contra ele', abrir: () => entrarNoModoDeDois('chefao', false) },
      { nome: 'Com o computador', dica: 'Você escolhe quem luta do seu lado', abrir: () => entrarNoModoDeDois('chefao', true) }
    ]
  },
  malucos: {
    titulo: 'Modos malucos',
    volta: 'modos',
    opcoes: REGRAS.map(({ id, nome, dica }) => ({
      nome, dica,
      ligada: () => regrasLigadas.has(id),
      abrir: () => { if (!regrasLigadas.delete(id)) regrasLigadas.add(id); }
    })),
    // aparecem embaixo, separados das regras
    rodape: [
      { nome: 'Contra o computador', abrir: () => abrirDificuldade() },
      { nome: '2 jogadores', some: () => noToque() && !temControle(), abrir: () => { entrarNoModo('livre', false); abrirSelecao(); } }
    ]
  }
};

let menuAberto = 'modos';

function abrirMenu(nome) {
  menuAberto = nome;
  luta = null;
  modo = 'livre';
  calar();
  mostrarOpcoes();
  mostrarTela('menu');
  /** @type {HTMLElement} */ ($('menu-opcoes').firstElementChild).focus();
}

function mostrarOpcoes() {
  const { titulo, opcoes, rodape = [] } = MENUS[menuAberto];
  $('menu-titulo').textContent = titulo;
  const visiveis = (/** @type {Opcao[]} */ lista) => lista.filter((opcao) => !opcao.some?.());
  $('menu-opcoes').replaceChildren(...visiveis(opcoes).map(criarOpcao));
  const voltarDaqui = document.createElement('button');
  voltarDaqui.type = 'button';
  voltarDaqui.textContent = 'Voltar';
  voltarDaqui.addEventListener('click', voltar);
  $('menu-rodape').replaceChildren(...visiveis(rodape).map(criarOpcao), voltarDaqui);
}

/** @param {Opcao} opcao */
function criarOpcao({ nome, dica, valor, ligada, abrir }) {
  const botao = document.createElement('button');
  botao.type = 'button';
  const escrito = valor?.() || (ligada ? (ligada() ? 'Ligado' : 'Desligado') : '');
  botao.innerHTML = `<span></span>${escrito ? '<b></b>' : ''}${dica ? '<small></small>' : ''}`;
  botao.querySelector('span').textContent = nome;
  if (escrito) botao.querySelector('b').textContent = escrito;
  if (dica) botao.querySelector('small').textContent = dica;
  if (ligada) botao.setAttribute('aria-pressed', String(ligada()));
  botao.addEventListener('click', () => {
    const lugar = [...botao.parentElement.children].indexOf(botao);
    const pai = botao.parentElement;
    abrir();
    if (!ligada) return;                      // só liga e desliga: a tela continua, com o mesmo botão marcado
    mostrarOpcoes();
    /** @type {HTMLElement} */ (pai.children[lugar]).focus();
  });
  return botao;
}
