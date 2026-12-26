// A tela do fim da luta: quem ganhou e o que dá para fazer depois.

const BOTOES_DO_FIM = ['trocar', 'trocar-amigo', 'trocar-lugar', 'outro-nivel', 'mandar'];      // os que só alguns modos mostram

function mostrarResultado() {
  $('aviso').textContent = '';
  luta.todos = luta.todos.filter(({ visita }) => !visita);
  document.querySelector('.tela--fim').append($('legenda'));
  mostrarTela('fim');
  const [vencedor, perdedor] = luta.venceu ? quemRepresenta() : [];
  for (const id of BOTOES_DO_FIM) $(id).hidden = !noModo('botoes').includes(id);
  if (!contraComputador) $('outro-nivel').hidden = true;
  $('fotografar').hidden = !temFoto();
  $('rever').hidden = !replay.visto;
  $('resultado').textContent = noModo('resultado')(vencedor, perdedor);
  $('detalhe').textContent = noModo('detalhe')();
  mostrarDica('dica-fim', luta.venceu === 2 && contraComputador ? vencedor.fichaDoComeco.pasta : undefined);
  if (vencedor) {
    const estaLuta = luta;
    depoisDaFala(quemE(perdedor), () => {       // quem perdeu termina a frase primeiro
      if (luta !== estaLuta || !(['fim', 'foto'].includes(telaAtual()) || replay.revendo)) return;
      falar(quemE(vencedor), vencedor.ficha, 'vitoria', 1, perdedor.ficha);
      legendar(vencedor, confrontoDe(vencedor.ficha, perdedor.ficha)?.vitoria?.[vencedor.ficha.pasta]);
    });
  }
  $('revanche').textContent = noModo('acabou')();
  mostrarNivel();
  $('revanche').focus();
}

// No fim da luta dá para mudar a dificuldade da revanche sem voltar aos menus.
function mostrarNivel() {
  $('outro-nivel').textContent = `PC: ${DIFICULDADES[dificuldade].nome}`;
}
