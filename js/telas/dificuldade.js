// A tela em que se escolhe a dificuldade do computador.

function criarNiveis() {
  DIFICULDADES.forEach(({ nome, dica }, i) => {
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.innerHTML = `${nome}<small>${dica}</small>`;
    botao.addEventListener('click', () => { mudarDificuldade(i); abrirSelecao(); });
    $('niveis').append(botao);
  });
}

function abrirDificuldade() {
  entrarNoModo('livre');
  luta = null;
  $('dica-nivel').innerHTML = comoVoltar();
  mostrarTela('dificuldade');
  /** @type {HTMLElement} */ ($('niveis').children[dificuldade]).focus();     // a última escolhida
}
