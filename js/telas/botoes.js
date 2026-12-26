// O que cada botão da página faz. É o último das telas: usa funções de quase todos os outros arquivos.

// Som dos botões comuns. As cartas de lutador e de lugar já têm o delas.
palco.addEventListener('click', ({ target }) => {
  if (target instanceof HTMLElement && target.matches('.botoes button:not(.botao-som)')) tocar('confirmar');
});
for (const botao of palco.querySelectorAll('.botao-som')) botao.addEventListener('click', trocarSom);

$('nome-do-jogo').addEventListener('click', tocarNoNome);
$('um-jogador').addEventListener('click', abrirDificuldade);
$('dois-jogadores').addEventListener('click', () => { entrarNoModo('livre', false); abrirSelecao(); });
$('continuar').addEventListener('click', () => { mostrarTela('luta'); tirarFoco(); });
$('comandos-pausa').addEventListener('click', abrirAjuda);
$('volume-pausa').addEventListener('click', abrirVolume);
$('volume-padrao').addEventListener('click', voltarVolumes);
$('rever').addEventListener('click', reverReplay);
$('fechar-ajuda').addEventListener('click', voltar);
$('sair').addEventListener('click', () => noModo('aoSair')());
$('pular-passo').addEventListener('click', () => {
  mostrarTela('luta');
  tirarFoco();
  irParaPasso(luta.treino.indice + 1);
});
$('pular-basico').addEventListener('click', () => {
  mostrarTela('luta');
  tirarFoco();
  pularBasico();
});
$('formado-outro').addEventListener('click', () => (modo === 'missoes' ? abrirMissoes() : escolherTreino()));
$('formado-repetir').addEventListener('click', () => (modo === 'missoes' ? comecarMissoes() : comecarTutorial(false)));
$('treino-boneco').addEventListener('click', mudarBoneco);
$('treino-barra').addEventListener('click', () => ligarNoTreino('barra'));
$('treino-areas').addEventListener('click', () => ligarNoTreino('areas'));
$('formado-basico').addEventListener('click', () => comecarTutorial(true));
$('formado-lutar').addEventListener('click', abrirDificuldade);
$('formado-inicio').addEventListener('click', irAoInicio);
$('pausa-inicio').addEventListener('click', irAoInicio);
$('ir-ao-inicio').addEventListener('click', atalhoDoInicio);
$('trocar').addEventListener('click', abrirSelecao);
$('trocar-lugar').addEventListener('click', abrirCenarios);
for (const id of ['trocar-amigo', 'arcade-amigo']) $(id).addEventListener('click', trocarAmigoNoArcade);
$('rapida').addEventListener('click', lutarRapido);
$('revanche').addEventListener('click', () => noModo('seguir')());
for (const nome of ['modos', 'treino', 'perfil', 'opcoes']) $(nome).addEventListener('click', () => abrirMenu(nome));
$('titulos-jeito').addEventListener('click', trocarJeito);
$('teclas-padrao').addEventListener('click', voltarAoPadrao);
$('desafio-lutar').addEventListener('click', lutarNoDesafio);
for (const id of ['desafio-mandar', 'mandar']) $(id).addEventListener('click', () => mandarDesafio($(id)));
$('arcade-lutar').addEventListener('click', lutarNoArcade);
$('arcade-trocar').addEventListener('click', trocarNoArcade);
$('arcade-inicio').addEventListener('click', irAoInicio);
$('campeao-de-novo').addEventListener('click', () => noModo('deNovo')());
$('inscricao-seguir').addEventListener('click', comecarInscricao);
$('inscricao-nivel').addEventListener('click', () => {
  mudarDificuldade((dificuldade + 1) % DIFICULDADES.length);
  $('inscricao-nivel').textContent = `PC: ${DIFICULDADES[dificuldade].nome}`;
});
$('chave-lutar').addEventListener('click', lutarNoTorneio);
$('chave-lados').addEventListener('click', trocarLados);
$('chave-novo').addEventListener('click', abrirInscricao);
$('campeao-inicio').addEventListener('click', irAoInicio);
$('menu').addEventListener('click', irAoInicio);
$('outro-nivel').addEventListener('click', () => {
  mudarDificuldade((dificuldade + 1) % DIFICULDADES.length);
  mostrarNivel();
});
