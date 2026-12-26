// Qual tela aparece, como voltar de cada uma, o caminho para a tela inicial e a pausa.

let telaDesde = 0;                  // quando a tela atual apareceu

// Telas com o botão Início no canto. As que faltam já têm um deles, ou o Voltar delas já leva para lá.
const COM_INICIO_NO_CANTO = ['dificuldade', 'selecao', 'amigo', 'cenario', 'menu', 'titulos', 'vestir', 'numeros', 'desafio', 'inscricao', 'chave', 'ajuda', 'volume'];

function mostrarTela(nome) {
  palco.dataset.tela = nome;
  $('ir-ao-inicio').hidden = !COM_INICIO_NO_CANTO.includes(nome);
  palco.classList.toggle('conversa', nome === 'luta' && luta?.fase === 'conversa');
  if (nome !== 'luta' && nome !== 'pausa') palco.classList.remove('bugado');
  telaDesde = performance.now();
  if (nome === 'inicio') {          // na tela inicial, os lugares de J1 e J2 ficam livres
    controles.j1 = controles.j2 = null;
    tecladoEmUso.j1 = tecladoEmUso.j2 = false;
  }
  // O vídeo da capa só roda na tela inicial, para não pesar na luta.
  if (nome === 'inicio') capa.play().catch(() => {});
  else capa.pause();
  if (nome === 'inicio') { atualizar(); mostrarRapida(); }
}
const telaAtual = () => palco.dataset.tela;

// Tira o foco do botão clicado, para Espaço e Enter voltarem a ser do jogo.
function tirarFoco() {
  if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
}

function pausar() {
  if (telaAtual() !== 'luta' || luta.fase === 'acabou') return;
  soltarComandos();
  $('pular-passo').hidden = !luta.treino?.passos;
  $('pular-basico').hidden = modo !== 'tutorial' || !noBasico();
  $('pular-passo').textContent = modo === 'missoes' ? 'Pular missão' : 'Pular passo';
  $('sair').textContent = noModo('sair');
  mostrarAjustesDoTreino();
  mostrarTela('pausa');
  $('continuar').focus();
}

// Um nível para trás: serve para a tecla Esc e para o botão B do controle.
function voltar() {
  const tela = telaAtual();
  if (tela === 'luta') pausar();
  else if (tela === 'pausa') { mostrarTela('luta'); tirarFoco(); }
  else if (tela === 'selecao' && vezDe('j1') === 'j2') {        // volta a escolher o seu
    escolhas.j1.pronto = escolhas.j2.pronto = false;
    tocar('mover');
    atualizarCartas();
  } else if (tela === 'selecao') noModo('voltar')();
  else if (tela === 'dificuldade') sairDaDificuldade();
  else if (tela === 'menu' && MENUS[menuAberto].volta) abrirMenu(MENUS[menuAberto].volta);
  else if (['desafio', 'inscricao', 'chave'].includes(tela)) abrirMenu('modos');
  else if (['titulos', 'numeros', 'vestir'].includes(tela)) abrirMenu('perfil');
  else if (tela === 'ajuste') abrirMenu('opcoes');
  else if (tela === 'foto') fecharFoto();
  else if (tela === 'volume') fecharVolume();
  else if (['menu', 'formado', 'arcade', 'campeao', 'instalar'].includes(tela)) irAoInicio();
  else if (tela === 'amigo') voltarDoAmigo();
  else if (tela === 'cenario' && daParaEscolherAmigo()) abrirAmigos(contraComputador ? 'j1' : 'j2');
  else if (tela === 'cenario') abrirSelecao();
  else if (tela === 'ajuda' && telaDaAjuda === 'menu') abrirMenu('opcoes');
  else if (tela === 'ajuda') mostrarTela(telaDaAjuda);
}

// Quem veio dos Modos malucos volta para lá, com as regras do jeito que deixou.
function sairDaDificuldade() {
  if (regrasLigadas.size) abrirMenu('malucos');
  else irAoInicio();
}

function irAoInicio() {
  luta = null;
  limparReplay();
  modo = 'livre';
  esperando = null;                 // saiu no meio da troca de teclas
  regrasLigadas.clear();
  mostrarIcone(null);
  calar();
  mostrarTela('inicio');
}

// Do canto dos menus, da tecla Home ou do Back do controle.
function atalhoDoInicio() {
  if ($('ir-ao-inicio').hidden) return;
  tocar('confirmar');
  irAoInicio();
}
