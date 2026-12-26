// O que acontece ao apertar e soltar uma tecla, em cada tela. Quais teclas são está em teclas.js.

const NOS_MENUS = { pular: 'cima', abaixar: 'baixo' };

// Setas e WASD também andam pelos botões dos menus. Espaço e Enter no botão
// marcado já funcionam sozinhos no navegador.
/** @param {KeyboardEvent} evento */
function andarNosBotoes(evento, comando) {
  const direcao = NOS_MENUS[comando] ?? comando;
  const semBotao = !(document.activeElement instanceof HTMLButtonElement || document.activeElement instanceof HTMLInputElement);
  if (!DIRECOES.includes(direcao) && !(comando === 'defender' && semBotao)) return;
  evento.preventDefault();
  moverFoco(direcao);
}

addEventListener('keydown', (evento) => {
  if (esperando) {                  // trocando as teclas (teclas.js)
    evento.preventDefault();
    if (!evento.repeat) receberTecla(evento);
    return;
  }
  if (evento.target instanceof HTMLInputElement && evento.target.type === 'text' && evento.code !== 'Escape') { teclaNoNome(evento, evento.target); return; }
  if (evento.code === 'Escape' && !evento.repeat) { voltar(); return; }
  if (evento.code === 'Home' && !evento.repeat) { atalhoDoInicio(); return; }
  if (evento.code === 'KeyM' && !evento.repeat) trocarSom();
  // Segurar Enter ou Espaço no fim da luta não pode acionar os botões.
  if (evento.repeat && (evento.code === 'Enter' || evento.code === 'Space')) evento.preventDefault();

  const tela = telaAtual();
  const tecla = teclado.mapa[evento.code] ?? (tela === 'luta' ? undefined : TECLAS_PADRAO[evento.code]);      // nos menus, as de sempre continuam valendo
  if (!tecla) return;
  mostrarToque(false);
  const [dono, comando] = tecla;
  if (!['luta', 'selecao', 'cenario'].includes(tela)) { andarNosBotoes(evento, comando); return; }
  evento.preventDefault();
  if (evento.repeat) return;
  if (tela === 'luta') teclaNaLuta(dono, comando);
  else teclaNaEscolha(tela, donoDaTecla(dono), comando);
});

// Escrevendo um nome, as letras são só letras: quem anda são as setas, e o Enter vai para o próximo nome.
/** @param {KeyboardEvent} evento @param {HTMLInputElement} campo */
function teclaNoNome(evento, campo) {
  const direcao = { ArrowUp: 'cima', ArrowDown: 'baixo' }[evento.code];
  if (!direcao && evento.code !== 'Enter') return;
  evento.preventDefault();
  const proximo = campo.nextElementSibling;
  if (evento.code === 'Enter' && proximo instanceof HTMLInputElement) proximo.focus();
  else moverFoco(direcao ?? 'baixo');
}

// Escolhendo o larper ou o lugar: W e S sobem e descem, e Espaço ou Enter confirmam.
/** @param {'j1' | 'j2'} quem */
function teclaNaEscolha(tela, quem, comando) {
  const direcao = NOS_MENUS[comando] ?? comando;
  const confirma = comando === 'defender';
  if (tela === 'selecao' && comando === 'soco') { trocarSkin(quem); return; }
  if (!confirma && !DIRECOES.includes(direcao)) return;
  if (tela === 'selecao') {
    if (!contraComputador) tecladoEmUso[quem] = true;
    if (confirma) confirmar(quem);
    else moverNaSelecao(quem, direcao);
  } else if (!confirma) moverNoCenario(direcao);
  else if (!andarNoPreparo('confirmar')) confirmarLugar();
}

function teclaNaLuta(dono, comando) {
  const quem = donoDaTecla(dono);
  if (luta.fase === 'conversa') {
    if (!ANDAR.includes(comando)) pularFala();
  } else if (luta.fase === 'acabou') {
    apertouNoFim(quem, comando);
  } else if (luta.fase === 'lutando') {
    if (dono === 'j1' || dono === 'j2') usouAparelho(dono);
    luta[quem].comandos[comando] = SEGURADOS.includes(comando) ? true : MEMORIA_TECLA;
  }
}

addEventListener('keyup', (evento) => {
  const tecla = teclado.mapa[evento.code];
  if (!tecla) return;
  if (['luta', 'selecao', 'cenario'].includes(telaAtual())) evento.preventDefault();
  const [dono, comando] = tecla;
  if (luta && SEGURADOS.includes(comando)) {
    luta[donoDaTecla(dono)].comandos[comando] = false;
  }
});

addEventListener('blur', pausar);
for (const gesto of ['pointerup', 'keyup']) {          // o primeiro clique ou tecla libera o som
  addEventListener(gesto, () => { if (telaAtual() === 'inicio') mostrarControles(); });
}
