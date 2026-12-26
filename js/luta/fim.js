// O fim da luta: quem ganhou, o último golpe e o caminho para o resultado ou para o próximo round.

// Depois do nocaute, da finalização e do replay: mais um round ou o que o modo faz no fim.
function terminarLuta() {
  if (luta.decisiva) noModo('terminou')();
  else proximoRound();
}

// Um botão apertado com a luta já decidida: pula o replay ou escolhe a finalização.
/** @param {'j1' | 'j2'} quem @param {string} comando */
function apertouNoFim(quem, comando) {
  if (!replay.tocando) pedirFinal(quem, comando);
  else if (!ANDAR.includes(comando) && replay.onde > 3) acabarReplay();
}

function acabarLuta() {
  luta.fase = 'acabou';
  luta.fim = luta.passos;
  luta.saida = luta.fim + 100;
  luta.festa = 300;                 // continua durante a tela de resultado
  const [um, dois] = [vidaDoTime(1), vidaDoTime(2)];
  luta.venceu = um === dois ? 0 : um > dois ? 1 : 2;
  for (const lutador of luta.todos) {
    lutador.flex = lutador.maximo = lutador.constrangido = lutador.carregando = 0;
    if (luta.venceu) lutador[lutador.time === luta.venceu ? 'venceu' : 'perdeu'] = true;
  }
  soltarComandos();
  luta.decisiva = contarRound();
  if (luta.decisiva) fecharConta();
  if (luta.venceu) {
    const [vencedor, perdedor] = quemRepresenta();
    if (perdedor.vivo) falar(quemE(perdedor), perdedor.ficha, 'derrota', 1, vencedor.ficha);      // no nocaute, já falou
    legendar(perdedor, confrontoDe(vencedor.ficha, perdedor.ficha)?.derrota?.[perdedor.ficha.pasta]);
  }
  const nocaute = timeCaiu(1) || timeCaiu(2);
  $('aviso').textContent = nocaute ? 'Nocaute!' : 'Tempo!';
  narrar(!luta.venceu ? 'empate' : nocaute ? 'nocaute' : 'tempo');
  atualizarPlacar();
}

// Quem fala pelo time que ganhou e quem fala pelo que perdeu.
/** @returns {[Lutador, Lutador]} */
function quemRepresenta() {
  const dono = (time) => luta.todos.filter((lutador) => lutador.time === time && !lutador.visita).sort((a, b) => Number(b.vivo) - Number(a.vivo))[0];
  return [dono(luta.venceu), dono(3 - luta.venceu)];
}
