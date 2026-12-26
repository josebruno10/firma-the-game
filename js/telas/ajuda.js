// A tela de comandos e os textos que mudam quando um controle entra ou sai.

let telaDaAjuda = 'inicio';         // de onde a tela de comandos foi aberta

function abrirAjuda() {
  telaDaAjuda = telaAtual();
  trocandoTeclas = false;
  mostrarComandos();
  mostrarTela('ajuda');
  $('fechar-ajuda').focus();
}

// Atualiza os textos quando um controle entra, sai ou troca de marca.
function mostrarControles() {
  const ligado = temControle();
  palco.classList.toggle('com-controle', ligado);
  $('estado-controle').textContent = !ligado ? 'Tem controle? Ligue e aperte um botão.'
    : somBloqueado() ? 'Controle pronto! Clique na tela para ter som.' : 'Controle pronto!';
  $('estado-controle').classList.toggle('pronto', ligado);
  for (const tecla of palco.querySelectorAll('[data-botao]')) {
    tecla.textContent = nomeDoBotao(/** @type {HTMLElement} */ (tecla).dataset.botao);
  }
  if (telaAtual() === 'selecao') atualizarCartas();
  if (telaAtual() === 'chave') mostrarProximaLuta();
  if (telaAtual() === 'ajuda') mostrarComandos();
  if (telaAtual() === 'inscricao' && $('quantos').children.length !== cabeQuantos()) mostrarInscricao();
  if (luta?.treino?.passos) mostrarPasso();
}
