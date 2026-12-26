// Abre o jogo e faz ele andar: o ciclo roda a cada quadro do monitor e dá os passos de 1/60 s.

let anterior = 0;
let sobra = 0;

function ciclo(agora) {
  requestAnimationFrame(ciclo);
  sobra += Math.min(100, agora - anterior);
  anterior = agora;

  lerControles();
  while (sobra >= PASSO) {
    sobra -= PASSO;
    if (telaAtual() === 'luta') for (let vez = passosPorVez(); vez > 0 && telaAtual() === 'luta'; vez--) passo();
    else if (telaAtual() === 'fim') {               // segue comemorando
      for (const lutador of luta.todos) if (['vitoria', 'derrota'].includes(lutador.acao)) { lutador.animar(); comemorar(lutador); }
    }
  }
  // Com "reduzir movimento" ligado no sistema, o cenário fica parado.
  const relogio = menosMovimento.matches ? 0 : agora;
  if (luta && replay.tocando) desenharReplay(relogio);
  else if (luta) desenharLuta(relogio);
  else if (telaAtual() === 'campeao' || foto?.volta === 'campeao' && telaAtual() === 'foto') desenharFinal(relogio);
  else if (telaAtual() !== 'inicio') {              // nos menus a câmera passeia devagar
    const passeio = menosMovimento.matches ? 0 : Math.sin(agora / 5000) * sobraDo(cenario);
    desenharCenario(ctx, cenario, passeio, relogio, false, TODA_A_TURMA, climaDeAgora());
    if (climaDeAgora().size > 0) pintarNaFrente(ctx, cenario, climaDeAgora(), relogio);
  }
  if (telaAtual() === 'selecao') desenharCartas(agora);
  if (telaAtual() === 'vestir') desenharPrevia(agora);
  cuidarDoTempo();
  cuidarDaMusica();
}

// Quem chama é o index.html, depois que todos os arquivos abriram.
async function abrirJogo() {
  const letra = document.fonts.load('110px "Jersey 25"').catch(() => {});      // sem ela, usa outra
  await Promise.all([carregarCenarios(), carregarPersonagens(), carregarTorcida(), carregarBotoes(), letra]);
  cenario = CENARIOS[0];
  criarNiveis();
  criarVolumes();
  criarCartas();
  criarLugares();
  criarPreparo();
  mostrarControles();
  mostrarSom();
  mostrarTela('inicio');
  prepararInstalacao();
  requestAnimationFrame((agora) => { anterior = agora; ciclo(agora); });
}
