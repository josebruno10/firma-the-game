const $ = (id) => document.getElementById(id);
const palco = $('palco');
const arena = /** @type {HTMLCanvasElement} */ ($('arena'));
const capa = /** @type {HTMLVideoElement} */ ($('capa'));
const ctx = arena.getContext('2d');
ctx.imageSmoothingEnabled = false;

const PASSO = 1000 / 60;            // o jogo anda 60 passos por segundo em qualquer monitor
const TEMPO_DE_LUTA = 120;
const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)');

let lugarEscolhido = 0;             // posição em CENARIOS; a última carta é "Surpresa"
let cenario;
let camera = 0;
let contraComputador = false;
let luta = null;

const escolhas = {
  j1: { indice: 0, pronto: false },
  j2: { indice: 1, pronto: false }
};

// Roupa que cada jogador deixou em cada lutador (posição na lista de skins da ficha).
const roupas = { j1: PERSONAGENS.map(atualizarVisual), j2: PERSONAGENS.map(atualizarVisual) };      // quem tem um visual próprio já começa com ele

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

/* ==================== dificuldade ==================== */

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

/* ==================== seleção ==================== */

function criarCartas() {
  $('cartas').classList.toggle('cartas--muitas', PERSONAGENS.length > 4);
  const maior = (valor) => Math.max(...PERSONAGENS.map(valor));
  /** @type {[string, (f: Ficha) => number][]} */
  const atributos = [
    ['Força', (f) => f.golpes.forte.dano],
    ['Velocidade', (f) => f.velocidade * (TALENTOS[f.talento]?.velocidade ?? 1)],
    ['Alcance', (f) => f.golpes.atacar.alcance || f.golpes.chute.alcance]
  ];

  PERSONAGENS.forEach((ficha, i) => {
    const carta = document.createElement('button');
    carta.type = 'button';
    carta.className = 'carta';
    carta.innerHTML = `
      <span class="etiqueta etiqueta--j1">J1</span>
      <span class="etiqueta etiqueta--j2">J2</span>
      <canvas width="126" height="98"></canvas>
      <span class="carta__skin" title="Trocar skin"><i></i><b></b></span>
      <strong${ficha.nomeCompleto ? ' class="carta__inteiro"' : ''} style="--letras:${ficha.nome.length}">${nomeInteiro(ficha)}</strong>
      <span class="carta__fala" hidden>${ficha.falas?.escolha ?? ''}</span>
      <span class="carta__golpe">${ficha.golpes.especial.nome}</span>
      <span class="carta__talento">${ficha.golpes.especial.nome === SEM_NOME ? SEM_NOME : TALENTOS[ficha.talento]?.nome ?? ''}</span>
      ${atributos.map(([nome, valor]) => `
        <span class="atributo">${nome}<i style="--valor:${Math.round(valor(ficha) / maior(valor) * 100)}%"></i></span>
      `).join('')}`;
    // No celular, o primeiro toque só marca o lutador, para dar tempo de trocar a skin.
    let jaMarcada = true;
    carta.addEventListener('pointerdown', () => { jaMarcada = !noToque() || escolhas[quemToca()].indice === i; });
    carta.addEventListener('click', () => {
      const quem = quemToca();
      escolhas[quem].indice = i;
      if (jaMarcada) { confirmar(quem); return; }
      tocar('mover');
      atualizarCartas();
    });
    carta.addEventListener('focus', () => {
      const quem = vezDe('j1');
      if (!escolhas[quem].pronto) { escolhas[quem].indice = i; atualizarCartas(); }
    });
    /** @type {HTMLElement} */
    const etiqueta = carta.querySelector('.carta__skin');
    etiqueta.hidden = ficha.skins.length < 2;
    etiqueta.addEventListener('click', (evento) => {
      evento.stopPropagation();       // não confirma o lutador
      const quem = quemToca();
      escolhas[quem].indice = i;
      trocarSkin(quem);
    });
    $('cartas').append(carta);
  });
  for (let i = 0; i < VAGAS; i++) {
    const vaga = document.createElement('div');
    vaga.className = 'carta-vaga';
    vaga.innerHTML = '<b>?</b>Vaga';
    $('cartas').append(vaga);
  }
}

const escolheUm = () => noModo('escolheUm');
// Contra o computador, a mesma pessoa escolhe os dois: primeiro o seu, depois o adversário.
const vezDe = (quem) => (contraComputador && !escolheUm() && escolhas.j1.pronto ? 'j2' : quem);
// De quem é o clique ou o toque: do J1 até ele confirmar, depois do J2. Com um controle
// ligado em 2 jogadores, a tela do celular é sempre do outro.
const quemToca = () => (!contraComputador && noToque() && temControle() ? donoDoToque() : escolhas.j1.pronto && !escolheUm() ? 'j2' : 'j1');
const apareceJ2 = () => !escolheUm() && (!contraComputador || escolhas.j1.pronto);

// O cursor do adversário já começa em alguém sorteado: é só confirmar ou trocar.
function sortearAdversario() {
  const outros = PERSONAGENS.map((_, i) => i).filter((i) => i !== escolhas.j1.indice);
  const indice = outros[Math.floor(Math.random() * outros.length)];
  escolhas.j2.indice = indice;
  roupas.j2[indice] = sortearRoupa(PERSONAGENS[indice]);
  carregarSkin(PERSONAGENS[indice], roupas.j2[indice]);
}

function abrirSelecao() {
  luta = null;
  calar();
  $('aviso').textContent = '';
  escolhas.j1.pronto = escolhas.j2.pronto = false;
  tirarFoco();
  mostrarTela('selecao');
  atualizarCartas();
}

function atualizarCartas() {
  const feitos = modo === 'tutorial' ? treinados() : modo === 'missoes' ? comMissoesFeitas() : [];
  $('cartas').querySelectorAll('.carta').forEach((carta, i) => {
    carta.classList.toggle('treinada', feitos.includes(PERSONAGENS[i].pasta));
    carta.classList.toggle('com-j1', escolhas.j1.indice === i);
    carta.classList.toggle('com-j2', apareceJ2() && escolhas.j2.indice === i);
    carta.querySelector('.etiqueta--j1').textContent = escolhas.j1.pronto ? 'J1 pronto' : 'J1';
    const j2 = contraComputador ? 'PC' : 'J2';
    carta.querySelector('.etiqueta--j2').textContent = escolhas.j2.pronto ? `${j2} pronto` : j2;
    const escolhido = ['j1', 'j2'].some((quem) => escolhas[quem].pronto && escolhas[quem].indice === i);
    /** @type {HTMLElement} */ (carta.querySelector('.carta__fala')).hidden = !escolhido || !PERSONAGENS[i].falas?.escolha || VOZES[PERSONAGENS[i].pasta]?.includes('escolha');
    const skin = PERSONAGENS[i].skins[roupas[quemMostra(i)][i]];
    carta.querySelector('.carta__skin b').textContent = skin.nome;
    /** @type {HTMLElement} */ (carta.querySelector('.carta__skin i')).style.background = skin.cor ?? '';
  });
  mostrarPontos();
  $('titulo-selecao').textContent = noModo('titulo')();
  $('dica').innerHTML = contraComputador
    ? `${comoEscolher('j1')} &nbsp; ${comoVoltar()}${escolheUm() ? '' : ` &nbsp; PC no ${DIFICULDADES[dificuldade].nome}`}`
    : `J1 ${comoEscolher('j1')} &nbsp; J2 ${comoEscolher('j2')} &nbsp; ${comoVoltar()}`;
}

// Embaixo das cartas: no que cada larper marcado é bom e onde ele perde (bom e ruim, na ficha).
function mostrarPontos() {
  const quais = apareceJ2() ? ['j1', 'j2'] : ['j1'];
  $('pontos').replaceChildren(...quais.map((quem) => {
    const { nome, bom, ruim } = PERSONAGENS[escolhas[quem].indice];
    const linha = document.createElement('p');
    linha.className = `pontos-do-larper__um pontos-do-larper__um--${quem}`;
    linha.innerHTML = `<strong>${nome}</strong><span><b>Forte</b> ${bom ?? SEM_NOME}</span><span><b>Fraco</b> ${ruim ?? SEM_NOME}</span>`;
    return linha;
  }));
}

// De quem é a roupa que aparece na carta: de quem está nela, com preferência para quem ainda escolhe.
const quemMostra = (i) => (apareceJ2() && escolhas.j2.indice === i && (escolhas.j1.indice !== i || escolhas.j1.pronto) ? 'j2' : 'j1');

function trocarSkin(quem) {
  quem = vezDe(quem);
  const { indice, pronto } = escolhas[quem];
  const ficha = PERSONAGENS[indice];
  if (pronto || ficha.skins.length < 2) return;
  roupas[quem][indice] = (roupas[quem][indice] + 1) % ficha.skins.length;
  carregarSkin(ficha, roupas[quem][indice]);
  tocar('mover');
  atualizarCartas();
}

// As dicas mudam conforme cada um joga no controle ou no teclado.
function comoEscolher(quem) {
  const teclas = controles[quem] !== null ? ['◄', '►', nomeDoBotao(0), nomeDoBotao(2)]
    : ['esquerda', 'direita', 'defender', 'soco'].map((comando) => escritoNaTecla(donoDaTecla('j1') === quem ? 'j1' : 'j2', comando));
  const [antes, depois, escolhe, skin] = teclas.map((tecla) => `<kbd>${tecla}</kbd>`);
  return `${antes}${depois}${escolhe} ${skin} skin`;
}
const comoVoltar = () => `<kbd>${temControle() ? nomeDoBotao(1) : 'Esc'}</kbd> voltar`;

function confirmar(quem) {
  quem = vezDe(quem);
  escolhas[quem].pronto = !escolhas[quem].pronto;     // confirmar de novo desfaz
  tocar(escolhas[quem].pronto ? 'confirmar' : 'mover');
  const { pasta } = PERSONAGENS[escolhas[quem].indice];
  if (!escolhas[quem].pronto) calarToque();
  else if (gravadasDe(pasta, 'escolha').length > 0) falar(quem, PERSONAGENS[escolhas[quem].indice], 'escolha');
  else tocarEntrada(pasta, 0.2);      // depois do som de confirmar
  if (contraComputador && !escolheUm() && quem === 'j1') sortearAdversario();
  atualizarCartas();
  if (escolhas.j1.pronto && (escolheUm() || escolhas.j2.pronto)) {
    setTimeout(() => {
      if (telaAtual() === 'selecao' && escolhas.j1.pronto && (escolheUm() || escolhas.j2.pronto)) seguirDaEscolha();
    }, 500);
  }
}

function moverNaSelecao(quem, comando) {
  quem = vezDe(quem);
  const escolha = escolhas[quem];
  if (escolha.pronto) return;
  escolha.indice = vizinho($('cartas'), escolha.indice, comando);
  tocar('mover');
  atualizarCartas();
}

// Próxima carta na direção pedida, qualquer que seja o número de fileiras.
/** @param {HTMLElement} grade */
function vizinho(grade, i, comando) {
  const cartas = /** @type {HTMLElement[]} */ ([...grade.querySelectorAll('button')]);
  const total = cartas.length;
  if (comando === 'direita') return (i + 1) % total;
  if (comando === 'esquerda') return (i - 1 + total) % total;
  const porFileira = cartas.filter((carta) => carta.offsetTop === cartas[0].offsetTop).length;
  const destino = i + (comando === 'baixo' ? porFileira : comando === 'cima' ? -porFileira : 0);
  const temFileiraEmbaixo = Math.ceil((i + 1) / porFileira) < Math.ceil(total / porFileira);
  if (destino >= total && temFileiraEmbaixo) return total - 1;      // a de baixo é mais curta
  return destino >= 0 && destino < total ? destino : i;
}

/* ==================== cenário ==================== */

function criarLugares() {
  [...CENARIOS, { nome: 'Surpresa' }].forEach((cenario, i) => {
    const carta = document.createElement('button');
    carta.type = 'button';
    carta.className = 'lugar';
    carta.innerHTML = `<canvas width="256" height="144"></canvas><strong>${cenario.nome}</strong>`;
    const c = carta.querySelector('canvas').getContext('2d');
    if ('camadas' in cenario) {
      c.scale(0.25, 0.25);
      desenharCenario(c, cenario, 0, 0, false, TODA_A_TURMA);
    } else {
      // Surpresa: uma fatia de cada lugar, lado a lado
      const fatia = 256 / CENARIOS.length;
      CENARIOS.forEach((lugar, k) => {
        c.save();
        c.beginPath();
        c.rect(k * fatia, 0, fatia, 144);
        c.clip();
        c.translate((k + 0.5) * fatia - 128, 0);
        c.scale(0.25, 0.25);
        desenharCenario(c, lugar, 0, 0, false, TODA_A_TURMA);
        c.restore();
      });
      c.fillStyle = 'rgba(29, 16, 38, 0.6)';
      c.fillRect(0, 0, 256, 144);
      c.fillStyle = '#ffc13b';
      c.font = '110px "Jersey 25", sans-serif';
      c.textAlign = 'center';
      c.fillText('?', 128, 110);
    }
    carta.addEventListener('focus', () => marcarLugar(i));
    carta.addEventListener('click', () => { marcarLugar(i); confirmarLugar(); });
    $('lugares').append(carta);
  });
}

function mostrarDicaDoLugar() {
  if (noToque() && !temControle()) { $('dica-lugar').textContent = 'Ligue o que quiser e toque no lugar para lutar'; return; }
  $('dica-lugar').innerHTML = `${contraComputador ? '' : 'Qualquer um dos dois escolhe &nbsp; '}
    ${temControle() ? `<kbd>${nomeDoBotao(0)}</kbd> ou ` : ''}<kbd>Espaço</kbd> lutar &nbsp; ${comoVoltar()}`;
}

function abrirCenarios() {
  luta = null;
  $('aviso').textContent = '';
  tirarFoco();
  mostrarDicaDoLugar();
  mostrarPreparo();
  mostrarTela('cenario');
  marcarLugar(lugarEscolhido);
}

function marcarLugar(i) {
  lugarEscolhido = i;
  [...$('lugares').children].forEach((carta, k) => carta.classList.toggle('escolhido', k === i));
  if (CENARIOS[i]) cenario = CENARIOS[i];      // o lugar já aparece atrás da tela
}

function confirmarLugar() {
  tocar('confirmar');
  const sorteado = Math.floor(Math.random() * CENARIOS.length);
  cenario = CENARIOS[lugarEscolhido] ?? CENARIOS[sorteado];
  comecarLuta();
}

function moverNoCenario(comando) {
  if (andarNoPreparo(comando)) return;
  tocar('mover');
  marcarLugar(vizinho($('lugares'), lugarEscolhido, comando));
}

/* ==================== luta ==================== */

/* ---------- conversa antes da luta ---------- */

const conversa = { falas: [], indice: 0, passos: 0, espera: 0 };      // espera: passos que esta fala fica, no mínimo
const APROXIMA = 2;                 // quanto a câmera fecha em quem fala
const lente = { zoom: 1, x: LARGURA / 2, y: ALTURA / 2 };

// De quem é a vez de falar. Contra o mesmo lutador, os dois se alternam.
const quemFala = ({ pasta }) => {
  if (luta.j1.ficha.pasta === luta.j2.ficha.pasta) return conversa.indice % 2 === 0 ? 'j1' : 'j2';
  return luta.j1.ficha.pasta === pasta ? 'j1' : 'j2';
};

// Legenda embaixo da tela. Sem texto, some.
/** @param {{ time: number, ficha: Ficha }} [lutador] @param {string} [texto] */
function legendar(lutador = undefined, texto = '') {
  $('legenda').hidden = !texto;
  if (!texto) return;
  $('legenda').className = `legenda legenda--${lutador.time === 1 ? 'j1' : 'j2'}`;
  $('legenda-nome').textContent = !luta || luta.fase === 'conversa' ? nomeInteiro(lutador.ficha) : lutador.ficha.nome;
  $('legenda-texto').textContent = texto;
}

function comecarConversa(falas) {
  if (falas.length === 0) return;
  Object.assign(conversa, { falas, indice: -1 });
  luta.fase = 'conversa';
  $('aviso').textContent = '';
  proximaFala();
}

function proximaFala() {
  const fala = conversa.falas[++conversa.indice];
  if (!fala) { acabarConversa(); return; }
  const quem = quemFala(fala);
  conversa.passos = 0;
  legendar(luta[quem], fala.texto);
  const gravada = (VOZES[fala.pasta] ?? []).filter((arquivo) => arquivo === fala.arquivo);
  const chegou = gravada.length === 0 && !conversa.falas.slice(0, conversa.indice).some(({ pasta }) => pasta === fala.pasta);
  conversa.espera = Math.max(50 + fala.texto.length * 2.6, chegou ? duracaoDoToque(fala.pasta) * 60 : 0);
  if (chegou) tocarEntrada(fala.pasta);
  tocarVoz(quem, luta[quem].ficha, 'entrada', gravada);
}

// Fica na tela o tempo de ler ou, se houver gravação, até ela acabar.
function conversar() {
  const fala = conversa.falas[conversa.indice];
  const voz = falando[quemFala(fala)];
  const ouvindo = voz?.fala === 'entrada' && !voz.audio.paused && conversa.passos < 420;
  if (++conversa.passos > conversa.espera && !ouvindo) proximaFala();
}

// Um botão de ação passa para a próxima fala.
function pularFala() {
  if (conversa.passos < 12) return;
  calar();
  proximaFala();
}

function acabarConversa() {
  if (luta.fase !== 'conversa') return;
  luta.fase = 'preparar';
  luta.passos = 0;
  legendar();
  palco.classList.remove('conversa');
  $('aviso').textContent = luta.abertura;
}

// Aproxima e afasta aos poucos. Com "reduzir movimento", a câmera não mexe.
function moverLente() {
  const fechada = luta.fase === 'conversa' && !menosMovimento.matches;
  const quem = fechada ? luta[quemFala(conversa.falas[conversa.indice])] : null;
  const alvo = quem
    ? { zoom: APROXIMA, x: quem.x - camera + quem.lado * 70, y: ALTURA - ALTURA / APROXIMA / 2 }
    : { zoom: 1, x: LARGURA / 2, y: ALTURA / 2 };
  for (const nome in lente) lente[nome] += (alvo[nome] - lente[nome]) * 0.14;
  if (!quem && Math.abs(lente.zoom - 1) < 0.004) Object.assign(lente, alvo);
}

function comecarLuta() {
  calar();
  palco.classList.remove('treino', 'medindo');
  mundo.sobra = sobraDo(cenario);
  camera = 0;
  const [fichaJ1, fichaJ2] = [PERSONAGENS[escolhas.j1.indice], PERSONAGENS[escolhas.j2.indice]];
  const skinJ1 = roupas.j1[escolhas.j1.indice];
  let skinJ2 = roupas.j2[escolhas.j2.indice];
  if (fichaJ1 === fichaJ2 && skinJ1 === skinJ2) skinJ2 = (skinJ2 + 1) % fichaJ2.skins.length;    // para não confundir
  carregarSkin(fichaJ1, skinJ1);
  carregarSkin(fichaJ2, skinJ2);
  const j1 = new Lutador(fichaJ1, 300, 1, skinJ1);
  const j2 = new Lutador(fichaJ2, LARGURA - 300, -1, skinJ2);
  semear(noModo('semente')());
  prepararSerie();
  limparReplay();
  luta = {
    j1, j2,
    /** O clima do lugar (clima.js). @type {Set<NomeDaCena>} */
    clima: new Set(noModo('cena')()),
    /** @type {{ pasta: string, espera: number, soltos: PerigoSolto[] } | null} só se a pessoa ligou (perigos.js) */
    perigos: null,
    antes: serie.passos,            // quanto durou o que já passou da melhor de três (serie.js)
    decisiva: true,                 // com este resultado a luta acaba mesmo?
    /** @type {Final | null} a finalização de agora (finalizacao.js) */
    final: null,
    saida: 0,                       // em que passo a luta que acabou dá lugar ao resultado
    /** @type {Set<NomeRegra>} */
    regras: new Set(noModo('regras')()),
    todos: [j1, j2],                // quem está em cena (turma.js)
    reservas: [],                   // quem espera a vez, na luta em dupla
    trocas: { 1: 0, 2: 0 },         // passos até o time poder trocar de novo
    /** @type {Record<number, { ficha: Ficha, usado: boolean } | null>} quem cada time pode chamar (amigo.js) */
    amigos: { 1: null, 2: null },
    amigo: null,                    // o último que veio ajudar
    torcida: [],                    // quem assiste, na ordem dos lugares do cenário (torcida.js)
    /** @type {Conta | null} o que a pessoa fez, para o perfil dela */
    conta: null,
    pc: null,                       // o chefão, contra duas pessoas
    computadores: contraComputador ? [new Computador(j2, noModo('nivel')())] : [],
    abertura: '',
    fase: 'preparar',               // (conversa ->) preparar -> lutando -> acabou
    passos: 0,
    tempo: TEMPO_DE_LUTA * 60,
    congelar: 0,                    // pausa curtinha no impacto
    tremor: 0,
    festa: 0,                       // passos que a torcida ainda vai comemorar
    faiscas: [],
    numeros: [],                    // o 6 e o 7 dos socos do Kevyn
    petalas: [],                    // no ar e no chão (petalas.js)
    janelas: [],                    // de terminal (janelas.js)
    caixas: [],                     // quadrados quicando (caixas.js)
    centraliza: null,               // alguém indo para a div do meio da tela
    agarrao: null,                  // quem agarrou quem, e há quantos passos (agarrao.js)
    ondas: [],                      // no chão ou código voando (professor.js)
    simbolos: [],                   // códigos que sobem em volta do Professor
    coracoes: [],                   // os que ele joga quando vence
    letreiro: null,                 // SIX SEVEN
    clarao: 0,                      // quanto falta da piscada do sumiço (lucas.js)
    corte: null,                    // corte que ainda vai abrir, no silêncio depois do acerto
    escuro: 0,                      // de 0 a 1: quanto a tela já apagou
    combos: [{ golpes: 0, passos: 0 }, { golpes: 0, passos: 0 }],
    nomes: [0, 0],                  // passos que o nome do golpe ainda fica na tela
    venceu: 0                       // o time que ganhou; 0 = empate, ou ainda não acabou
  };
  luta.abertura = noModo('abertura')();
  if (serie.vale && (serie.round > 1 || luta.abertura === 'Preparar')) luta.abertura = nomeDoRound();
  luta.conta = serie.conta ?? abrirConta();
  serie.conta = luta.conta;
  noModo('comecou')();
  aplicarRegras();
  sortearAmigos();
  formarTorcida();
  prepararPerigos();
  mostrarSerie();
  if (serie.round === 1) guardarUltima();
  $('contagem').textContent = noModo('contagem')();
  $('combo1').textContent = $('combo2').textContent = '';
  $('golpe1').textContent = $('golpe2').textContent = '';
  esconderEntradas();
  $('parceiro').hidden = !luta.todos.some(({ lugar }) => lugar === 3);
  luta.todos.forEach(apresentar);
  mostrarAjudas();
  $('aviso').textContent = luta.abertura;
  Object.assign(lente, { zoom: 1, x: LARGURA / 2, y: ALTURA / 2 });
  palco.append($('legenda'));       // o resultado da luta anterior levou a legenda para a tela dele
  legendar();
  comecarConversa(sortearConversa(j1.ficha, rivalDe(j1).ficha));
  atualizarPlacar();
  tirarFoco();
  mostrarTela('luta');
}

// Coloca alguém no placar e deixa prontas a arte do especial e a voz.
/** @param {Lutador} lutador */
function apresentar(lutador) {
  const { lugar, ficha } = lutador;
  if (lutador.visita) return;
  prepararEntrada(lugar, lutador, rivalDe(lutador));
  prepararVozes(quemE(lutador), ficha);
  $(`nome${lugar}`).textContent = ficha.nome;
  $(`rotulo${lugar}`).textContent = noModo('rotulo')(lutador);
  if (lugar === 1) $('titulo1').textContent = tituloEmUso();
}

function atualizarPlacar() {
  for (const lutador of luta.todos) {
    if (lutador.visita) continue;
    const { vida, barras, vidaPorBarra, lugar } = lutador;
    const escala = `scaleX(${barras === 0 ? 0 : (vida - (barras - 1) * vidaPorBarra) / vidaPorBarra})`;
    $(`vida${lugar}`).parentElement.dataset.barras = String(barras);
    $(`vida${lugar}`).style.transform = escala;
    $(`perda${lugar}`).style.transform = escala;
    $(`energia${lugar}`).style.transform = `scaleX(${lutador.energia / ENERGIA_CHEIA})`;
    $(`energia${lugar}`).parentElement.classList.toggle('cheia', lutador.especialPronto);
    if (quemE(lutador) === donoDoToque()) {
      $('toque').classList.toggle('cheia', lutador.especialPronto);
      $('toque').style.setProperty('--energia', `${lutador.energia / ENERGIA_CHEIA * 100}%`);
    }
  }
  $('tempo').textContent = String(Math.ceil(luta.tempo / 60));
}

function passo() {
  if (replay.tocando) { andarNoReplay(); return; }
  darPasso();
  if (luta) gravarReplay();
}

function darPasso() {
  if (luta.tremor > 0) luta.tremor--;
  moverFaiscas();
  moverPetalas();
  if (luta.congelar > 0) {
    if (--luta.congelar === 0 && luta.corte) abrirCorte();
    return;
  }
  moverJanelas();
  esconderEntradas();
  despedirVisitas();
  luta.passos++;
  if (luta.festa > 0) luta.festa--;
  apagarNomes();

  moverLente();
  if (luta.fase === 'conversa') conversar();
  else if (luta.fase === 'preparar') {
    ligarRefletores();
    if (luta.passos === 1) narrar(luta.abertura === 'Chefão!' ? 'chefao' : 'preparar');
    if (luta.passos === 60) {
      $('aviso').textContent = 'Lutem!';
      tocar('lutem');
      narrar('lutem');
      luta.fase = 'lutando';
    }
  } else if (luta.fase === 'lutando') {
    if (luta.passos === 105) {
      $('aviso').textContent = '';
      for (const lutador of luta.todos) if (lutador.ficha.forma) anunciarForma(lutador);      // o chefão já começa assim
    }
    if (luta.treino) noModo('guiar')();
    else {
      for (const computador of luta.computadores) computador.pensar(rivalDe(computador.lutador));
      if (valeRegra('especial')) for (const lutador of luta.todos) if (lutador.acao !== 'especial') lutador.ganharEnergia(ENCHE_SOZINHA);
      if (--luta.tempo % (valeRegra('especial') ? 6 : 60) === 0) atualizarPlacar();
    }
    if (luta.treino?.pronto === -1) return;       // o tutorial acabou agora
    atenderChamados();
    cuidarDasDuplas();
  }
  if (luta.fase !== 'lutando') soltarComandos();

  const { todos } = luta;
  const antes = todos.map((lutador) => lutador.acao);
  const fichas = todos.map((lutador) => lutador.ficha);
  for (const lutador of todos) if (luta.final?.alvo !== lutador && !moverCena(lutador)) lutador.atualizar(rivalDe(lutador));
  todos.forEach((lutador, i) => {
    comemorar(lutador);
    if (lutador.parou) return;                    // com vergonha, este passo não contou
    if (lutador.atacando && lutador.quadro === 0 && lutador.contador === 1) comecouAtaque(lutador);
    if (lutador.acao === 'esquivar' && antes[i] !== 'esquivar') tocar('esquiva');
    if (lutador.acao === 'provocar' && antes[i] !== 'provocar') { tocar('provocar'); falar(quemE(lutador), lutador.ficha, 'provocar'); }
    if (lutador.provocou) terminouDeProvocar(lutador);
    if (lutador.acao === 'especial' && antes[i] !== 'especial') anunciarEspecial(lutador);
    if (lutador.atacando && lutador.quadro === lutador.golpe.quadroAcerto && lutador.contador === 0) golpeSaiu(lutador);
    if (lutador.atacando && lutador.contador === 0 && lutador.quadro === ultimoAcerto(lutador.golpe)) golpeFinal(lutador);
    if (lutador.atacando && lutador.quadro === 2 && lutador.contador === 0) prepararGolpe(lutador);
    if (lutador.golpe?.surge === lutador.quadro && lutador.contador === 0) surgir(lutador, rivalDe(lutador));
    if (lutador.golpe?.textao && lutador.quadro === 7 && lutador.contador === 0) tocar('resumir');
    soltarNoCaminho(lutador);
    if (lutador.ficha !== fichas[i]) {              // acordou: a arte do especial é outra
      prepararEntrada(lutador.lugar, lutador, rivalDe(lutador));
      if (lutador.ficha.forma) anunciarForma(lutador);
    }
    contarSocos(lutador);
    if (lutador.acao === 'transformar' && lutador.quadro === 5 && lutador.contador === 0) { virarChad(lutador); tocar('forma'); }
    soltarSimbolos(lutador);
  });
  todos.forEach(carregarNaMao);
  moverDiv();
  moverAgarrao();
  moverCaixas();
  moverOndas();
  moverPerigos();
  moverSimbolos();
  todos.forEach(soltarFumaca);
  florirChao();
  apagarTela();
  if (luta.clarao > 0) luta.clarao--;
  todos.forEach((um, i) => { for (const outro of todos.slice(i + 1)) separar(um, outro); });
  manterNaTela();
  moverCamera();

  if (luta.fase === 'lutando') {
    // Confere todos antes de aplicar: golpes no mesmo instante valem para ambos.
    const acertos = todos.map((lutador) => rivaisDe(lutador).map((alvo) => ({ alvo, acerto: lutador.acerta(alvo) })).filter(({ acerto }) => acerto));
    todos.forEach((lutador, i) => acertos[i].forEach(({ alvo, acerto }, k) => aplicarGolpe(lutador, alvo, k > 0 ? { ...acerto, junto: true } : acerto)));
    tentarAgarrar();
    todos.forEach(sangrar);
    todos.forEach(faiscar);
    contarCombos();
    if (!luta.treino && !luta.corte && (timeCaiu(1) || timeCaiu(2) || luta.tempo <= 0)) acabarLuta();
  } else if (luta.fase === 'acabou') {
    cuidarDoFinal();
    if (luta.passos === luta.saida && !comecarReplay()) terminarLuta();
  }
}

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

/** @param {Lutador} a @param {Lutador} b */
function separar(a, b) {
  if (a.time === b.time || a.visita || b.visita) return;
  const espaco = (a.ficha.espaco ?? 35) + (b.ficha.espaco ?? 35);
  const distancia = Math.abs(a.x - b.x);
  if ([a, b].some((l) => l.preso || l.voltando || l.sumiu || l.espreitando || l.golpe?.corta || l.acao === 'esquivar' || (l.golpe?.salto && !l.noChao))) return;      // a esquiva e o salto atravessam
  if (!a.vivo || !b.vivo || distancia >= espaco || Math.abs(a.y - b.y) > 110) return;
  const empurrao = (espaco - distancia) / 2;
  const sentido = a.x <= b.x ? -1 : 1;
  a.x = limitarX(a.x + empurrao * sentido);
  b.x = limitarX(b.x - empurrao * sentido);
}

// Quem foge demais para na beirada da tela.
function manterNaTela() {
  const [esquerdo, direito] = pontas();
  const excesso = direito.x - esquerdo.x - DISTANCIA_MAXIMA;
  if (excesso <= 0) return;
  const parte = esquerdo.vx < 0 && direito.vx > 0 ? 0.5 : esquerdo.vx < 0 ? 1 : 0;
  esquerdo.x += excesso * parte;
  direito.x -= excesso * (1 - parte);
  esquerdo.baterNaBeirada();
  direito.baterNaBeirada();
}

// Quem está mais à esquerda e quem está mais à direita. Quem caiu só conta se era o último do time, ou se
// ninguém ficou de pé: na dupla, os dois podem cair juntos enquanto os parceiros esperam a vez.
/** @returns {[Lutador, Lutador]} */
function pontas() {
  const naLuta = luta.todos.filter((lutador) => !lutador.visita).sort((a, b) => a.x - b.x);
  const contam = naLuta.filter((lutador) => lutador.vivo || timeCaiu(lutador.time));
  const emFila = contam.length > 0 ? contam : naLuta;
  return [emFila[0], emFila[emFila.length - 1]];
}

// A câmera segue o ponto médio entre os dois, com um pouco de atraso.
function moverCamera() {
  const [a, b] = pontas();
  const alvo = Math.max(-mundo.sobra, Math.min(mundo.sobra, (a.x + b.x) / 2 - LARGURA / 2));
  camera += (alvo - camera) * 0.12;
}

/** @param {Lutador} lutador */
const quemE = (lutador) => lutador.quem;
/** @param {Lutador} lutador */
const controladoPeloPC = (lutador) => luta.computadores.some((computador) => computador.lutador === lutador);

// Fez a pose inteira sem apanhar: a barra do especial encheu um pouco.
/** @param {Lutador} lutador */
function terminouDeProvocar(lutador) {
  lutador.provocou = false;
  contarProvocacao(lutador);
  anotarNoTreino({ atacante: lutador, tipo: 'provocar' });
  escrever(lutador, 'Provocou!');
  tocar('absorver');
  atualizarPlacar();
}

function comecouAtaque(lutador) {
  if (lutador.acao === 'especial') return;           // o especial tem o anúncio dele
  tocar('vento');
  const quem = quemE(lutador);
  if (lutador.acao === 'forte') falar(quem, lutador.ficha, 'forte', 0.8);
  else if (lutador.acao === 'atacar') {
    falar(quem, lutador.ficha, 'proprio', lutador.jaFalou ? 0.4 : 1);      // a primeira vez da luta sempre tem a fala
    lutador.jaFalou = true;
  } else falar(quem, lutador.ficha, 'golpe', 0.25);
}

// O golpe chegou no quadro em que acerta, pegando em alguém ou não.
/** @param {Lutador} lutador */
function golpeSaiu(lutador) {
  const { golpe, acao, ficha } = lutador;
  if (golpe.liga) ligarFlex(lutador, golpe.liga);
  if (golpe.quica) soltarCaixa(lutador);
  if (golpe.som) tocar(golpe.som);
  else if (golpe.voa) tocar(golpe.projetil ?? 'flecha');
  if (ficha.numeros && (acao === 'soco' || acao === 'atacar')) {
    const vez = lutador.socos++ % ficha.numeros.length;
    luta.numeros.push({ texto: ficha.numeros[vez], cor: ['#ffc13b', '#9be36a'][vez % 2], x: lutador.x + lutador.lado * 84, y: lutador.y - 150, vida: 48 });
  }
}

// Antes de o golpe sair: abre a janela de terminal ou levanta as pétalas do chão.
/** @param {Lutador} lutador */
function prepararGolpe(lutador) {
  const { golpe } = lutador;
  if (golpe.bugs) tocar('glitch');
  if (golpe.janela) { abrirJanela(golpe.janela, lutador, 70); tocar('digitar'); }
  if (golpe.colhe) { lutador.colheita = colherPetalas(lutador); tocar('florir'); }
}

// O projétil com "solta" deixa pétalas pelo caminho.
/** @param {Lutador} lutador */
function soltarNoCaminho(lutador) {
  const { golpe, flecha, jaAcertou } = lutador;
  if (!golpe?.projetil || !PROJETEIS[golpe.projetil].solta || flecha === 0 || jaAcertou || flecha >= golpe.alcance || luta.passos % 2) return;
  const { peY, escala } = lutador.ficha;
  soltarPetalas(null, lutador.x + lutador.lado * (flecha - golpe.voa) * escala, lutador.y - (peY - (golpe.topo + golpe.base) / 2) * escala, 2);
}

// O corte já acertou, mas o mundo parou. Agora ele abre: chuva de pétalas, som e a vida desce.
function abrirCorte() {
  const { alvo } = luta.corte;
  luta.corte = null;
  tocar(alvo.vivo ? 'especial' : 'nocaute');
  if (!menosMovimento.matches) luta.tremor = 20;
  for (let i = 0; i < 4; i++) soltarPetalas(null, alvo.x - 90 + i * 60, alvo.y - 130, 16);
  atualizarPlacar();
}

// Peso de cada golpe na tela: pausa no impacto, tremor e vibração do controle.
const IMPACTO = {
  soco: { congelar: 4, tremor: 4, faiscas: 8, vibra: 0.3 },
  chute: { congelar: 5, tremor: 6, faiscas: 10, vibra: 0.4 },
  rasteira: { congelar: 5, tremor: 5, faiscas: 10, vibra: 0.4 },
  voadora: { congelar: 5, tremor: 6, faiscas: 10, vibra: 0.4 },
  agarrar: { congelar: 6, tremor: 6, faiscas: 10, vibra: 0.6 },
  atacar: { congelar: 5, tremor: 6, faiscas: 12, vibra: 0.4 },
  forte: { congelar: 9, tremor: 13, faiscas: 20, vibra: 0.8 },
  especial: { congelar: 14, tremor: 18, faiscas: 34, vibra: 1 }
};

const SANGUE = ['#ffd0d8', '#e03a5a', '#7d1030'];
const AGARRAO = 92;                 // distância entre os dois durante um golpe de vários acertos

// Prende o outro na frente até o último acerto.
function segurar(atacante, alvo, direcao) {
  atacante.vx = alvo.vx = alvo.vy = 0;
  alvo.y = CHAO;
  alvo.x = limitarX(atacante.x + direcao * AGARRAO);
}

const FUMACA = ['#565366', '#35323f', '#15131c'];
const POEIRA = ['#f4ead0', '#c4b18d', '#9c8a6c'];

// Golpe que agarra: até largar, o outro vai pelos pés na mão do atacante e bate no chão dos dois lados.
// As posições da mão são as mesmas do desenho (especial_gigante, em ferramentas/gerar_alunos.py).
/** @param {Lutador} atacante */
function carregarNaMao(atacante) {
  const alvo = atacante.segurando;
  if (!alvo) return;
  const { golpe, lado, quadro, contador } = atacante;
  if (!golpe?.agarra || quadro >= golpe.agarra) {
    atacante.segurando = null;
    alvo.preso = null;
    alvo.x = limitarX(atacante.x + lado * 150);
    alvo.deitar(lado, 6);
    return;
  }
  const { ritmo } = atacante.ficha.acoes[atacante.acao];
  const volta = golpe.aCada * ritmo;                      // passos de uma batida até a outra
  const passos = (quadro - golpe.quadroAcerto) * ritmo + contador;
  const batidas = Math.floor(passos / volta);
  const parte = (passos % volta) / volta;
  const [de, ate] = batidas === 0 ? [50, -90] : batidas % 2 ? [-90, 90] : [90, -90];      // graus: 0 = de cabeça para cima
  const giro = (batidas >= golpe.vezes - 1 ? 90 : de + (ate - de) * parte ** 2) * Math.PI / 180;

  for (const s of [-1, 1]) atacante.x += (limitarX(atacante.x + s * 150) - atacante.x - s * 150) * 0.3;      // longe da parede
  atacante.vx = alvo.vx = alvo.vy = 0;
  alvo.lado = -lado;
  alvo.x = limitarX(atacante.x + lado * AGARRAO);
  alvo.y = CHAO;
  alvo.preso = { x: atacante.x + lado * Math.sin(giro) * 92, y: CHAO - 28 - Math.cos(giro) * 216, angulo: lado * giro };
  if (batidas > 0 && passos % volta === 0 && !atacante.parou) baque(alvo.preso.x + lado * Math.sin(giro) * 90);
}

// Alguém bateu com tudo no chão.
function baque(x, y = CHAO - 8) {
  tocar('baque');
  if (!menosMovimento.matches) luta.tremor = Math.max(luta.tremor, 14);
  for (let i = 0; i < 14; i++) {
    luta.faiscas.push({ x: x - 50 + Math.random() * 100, y, cores: POEIRA, vx: -5 + Math.random() * 10, vy: -5 + Math.random() * 3, vida: 14 + Math.random() * 12, tamanho: Math.random() < 0.5 ? 10 : 6 });
  }
}

// Quem levou a onda de sombra solta fumaça preta no ar e enquanto escorrega.
/** @param {Lutador} lutador */
function soltarFumaca(lutador) {
  if (lutador.caiu) { lutador.caiu = false; baque(lutador.x); }
  if (lutador.bateu) { lutador.bateu = false; baque(lutador.x, lutador.y - 90); }      // na beirada da tela
  if (!lutador.enfumacado) return;
  if (!lutador.derrubado) { lutador.enfumacado = false; return; }
  const alto = lutador.deitado > 0 ? 34 : 150;
  for (let i = 0; i < 2; i++) {
    luta.faiscas.push({
      x: lutador.x - 45 + Math.random() * 90, y: lutador.y - Math.random() * alto, cores: FUMACA,
      vx: -0.8 + Math.random() * 1.6, vy: -1.5 - Math.random(), peso: 0, vida: 20 + Math.random() * 14, tamanho: 6 + Math.floor(Math.random() * 3) * 2
    });
  }
}

// O golpe que escurece deixa só os dois na tela. A luz volta aos poucos.
function apagarTela() {
  const apaga = luta.todos.some((l) => l.naSombra ||
    (l.golpe?.escurece && l.quadro > 0 && l.quadro < l.ficha.acoes[l.acao].quadros - 2));
  luta.escuro = Math.max(0, Math.min(1, luta.escuro + (apaga ? 0.1 : -0.07)));
}

// Perde 1 de vida a cada meio segundo, mas não chega a ser nocauteado por isso.
function sangrar(lutador) {
  if (lutador.sangrando <= 0 || !lutador.vivo) return;
  lutador.sangrando--;
  if (lutador.sangrando % 10 === 0) {
    luta.faiscas.push({ x: lutador.x - 12 + Math.random() * 24, y: lutador.y - 112, cores: lutador.radioativo ? CESIO : SANGUE, vx: -1 + Math.random() * 2, vy: -1, vida: 20, tamanho: 6 });
  }
  if (lutador.sangrando % 30 === 0 && !lutador.ficha.resiste) {
    lutador.vida = Math.max(1, lutador.vida - 1);
    atualizarPlacar();
  }
}

// Quem está paralisado solta faíscas douradas.
const OURO = ['#fff0a8', '#f2b93b', '#b9791c'];
function faiscar(lutador) {
  if (!lutador.congelado || lutador.dormindo || lutador.tonto || lutador.paralisado % 3 !== 0) return;
  luta.faiscas.push({
    x: lutador.x - 40 + Math.random() * 80, y: lutador.y - 20 - Math.random() * 130, cores: OURO,
    vx: 0, vy: -2.5, vida: 18, tamanho: Math.random() < 0.4 ? 8 : 6
  });
}

// Esquiva na hora certa: o golpe inteiro passa, o tempo para um instante e quem desviou pode responder.
/** @param {Lutador} atacante @param {Lutador} alvo @param {Golpe} golpe */
function desviarDoGolpe(atacante, alvo, golpe) {
  atacante.desviado = true;
  contarDesvio(alvo);
  gastarOnda(atacante);
  if (golpe.centraliza) atacante.maximo = 0;
  alvo.ganharChance('esquiva');
  alvo.ganharEnergia(8);
  if (alvo.vx * alvo.lado < 0) alvo.vx *= 0.3;       // recuando, para perto o bastante para responder
  anotarNoTreino({ atacante, desviou: true });
  luta.congelar = 8;
  escrever(alvo, 'Desviou!');
  for (let i = 0; i < 12; i++) {
    luta.faiscas.push({
      x: alvo.x, y: alvo.y - 30 - Math.random() * 110, cores: ['#ffffff', '#9ff0ea', '#5fdcd3'],
      vx: -6 + Math.random() * 12, vy: -3 + Math.random() * 3, vida: 14 + Math.random() * 10, tamanho: 6
    });
  }
  tocar('desvio');
  vibrar(quemE(alvo), 0.3, 80);
  atualizarPlacar();
}

/**
 * @param {Lutador} atacante
 * @param {Lutador} alvo
 * @param {Acerto} acerto
 */
function aplicarGolpe(atacante, alvo, acerto) {
  if (acerto.desviou) { desviarDoGolpe(atacante, alvo, acerto.golpe); return; }
  if (acerto.golpe.constrange) { constranger(atacante, alvo, acerto); return; }
  if (acerto.golpe.centraliza && !acerto.solto) { centralizar(atacante, alvo, acerto); return; }
  const solto = acerto.solto || acerto.junto;      // bateu sozinho, ou é o segundo que o mesmo golpe pega: não conta de novo
  const peso = IMPACTO[acerto.golpe.arremate && acerto.ultimo ? 'forte' : acerto.tipo];
  const direcao = acerto.direcao ?? (atacante.x <= alvo.x ? 1 : -1);
  const { defendeu, dano, quebrou } = alvo.sofrer(acerto, direcao);
  contarGolpe(atacante, alvo, acerto.tipo, dano, defendeu, !solto && atacante.acertos === 0 && atacante.resposta === 'esquiva');
  if (!solto) {
    gastarOnda(atacante);
    atacante.contarAcerto(acerto.golpe, defendeu);
    atacante.podeEmendar = !acerto.golpe.arremate || atacante.jaAcertou;       // a pancada do fim não se perde no combo
  }
  if (!defendeu && alvo.vivo && !alvo.voltando) {
    if (!atacante.jaAcertou && acerto.tipo === 'especial' && !acerto.golpe.agarra) segurar(atacante, alvo, direcao);
    else if (acerto.golpe.sangra) { alvo.sangrando = acerto.golpe.sangra; alvo.radioativo = false; }
    if (acerto.golpe.contamina) contaminar(atacante, alvo);
  }
  if (!defendeu && acerto.golpe.agarra && !atacante.segurando) atacante.segurando = alvo.voltando ? null : alvo;      // com Ctrl + Z o outro escapa da mão
  anotarNoTreino({
    atacante, tipo: acerto.tipo, golpe: acerto.golpe, defendeu, solto, resposta: solto ? '' : atacante.resposta,
    dano, combo: alvo.apanhou, primeiro: solto || atacante.acertos === 1
  });
  if (acerto.tipo !== 'especial') atacante.ganharEnergia(defendeu ? 5 : dano * 1.4);
  const absorveu = !defendeu && atacante.absorver(dano);
  if (!defendeu && atacante.ficha.petalas) soltarPetalas(atacante, alvo.x, alvo.y - 80, atacante.ficha.petalas);
  if (!defendeu && acerto.golpe.cura) curarDoGolpe(atacante, acerto.golpe.cura);
  if (!defendeu && acerto.golpe.resposta) abrirJanela(acerto.golpe.resposta, alvo);
  if (alvo.trocado > 0 && acerto.golpe.troca) abrirJanela('trocado', alvo, alvo.trocado);
  if (acerto.golpe.floresce) { florescer(atacante, alvo.x, alvo.y - 130); tocar('florir'); }
  if (alvo.voltando) { abrirJanela('desfazer', alvo, 60); tocar('desfazer'); }

  const parcial = !solto && !atacante.jaAcertou && acerto.tipo !== 'especial';      // ainda vem outro acerto logo depois
  const counter = !solto && atacante.resposta === 'esquiva';
  luta.congelar = defendeu ? 4 : !alvo.vivo || alvo.perdeuBarra ? 18 : parcial ? 3 : peso.congelar + (counter ? 6 : 0);
  luta.tremor = menosMovimento.matches || defendeu ? 0 : !alvo.vivo || alvo.perdeuBarra ? 20 : parcial ? 3 : peso.tremor + (counter ? 5 : 0);
  const silencio = !defendeu && !alvo.voltando && acerto.golpe.silencio;
  if (silencio) {
    luta.corte = { alvo, de: atacante.inicioDoCorte, ate: atacante.x, y: alvo.y - 96, passos: silencio };
    luta.congelar = silencio;
    luta.tremor = 0;
  }
  if (!defendeu) {
    luta.festa = 75;
    if (counter && !alvo.voltando && !alvo.perdeuBarra) narrar('counter');
    if (alvo.voltando) escrever(alvo, 'Ctrl + Z!');
    else if (alvo.perdeuBarra) escrever(atacante, 'Tirou uma barra!');
    else if (quebrou) escrever(atacante, 'Quebrou a defesa!');
    else if (solto) { /* o texto dela já aparece na arena */ }
    else if (atacante.acertos === 1 && atacante.resposta) escrever(atacante, counter ? 'Counter!' : 'Contra-ataque!');
    else if (atacante.acertos === 1) mostrarNome(atacante, acerto.golpe);
  }

  if (!defendeu && (solto || atacante.acertos === 1)) avisarResistencia(atacante, alvo, acerto.golpe);

  const { topo, base } = acerto.area;
  const y = Math.max(alvo.y - 120, Math.min(alvo.y - 20, (topo + base) / 2));
  const cores = defendeu ? ['#ffffff', '#a8d8fa', '#4f9fe8'] : acerto.golpe.suspende ? ['#ffffff', '#8b8a9c', '#35323f'] : ['#fff0bd', '#ffc13b', '#dd5426'];
  for (let i = 0; i < (defendeu ? 8 : parcial ? 6 : peso.faiscas); i++) {
    luta.faiscas.push({
      x: alvo.x - direcao * (defendeu ? 40 : 15), y, cores,
      vx: direcao * (defendeu ? -1 : 1) * (1 + Math.random() * 8), vy: -5 + Math.random() * 7,
      vida: 14 + Math.random() * 12, tamanho: Math.random() < 0.4 ? 8 : 6
    });
  }
  if (absorveu) {                     // a vida roubada voa para quem bateu
    for (let i = 0; i < 9; i++) {
      luta.faiscas.push({
        x: alvo.x, y: y - 10 + Math.random() * 40, cores: SANGUE,
        vx: -direcao * (5 + Math.random() * 6), vy: -4 + Math.random() * 3, vida: 16 + Math.random() * 10, tamanho: 6
      });
    }
    tocar('absorver');
  }
  if (!silencio) tocar(defendeu ? 'defesa' : !alvo.vivo || alvo.perdeuBarra ? 'nocaute' : counter ? 'counter' : quebrou ? 'quebra' : acerto.tipo);
  if (!alvo.vivo && alvo.ficha.despedida) abrirJanela(alvo.ficha.despedida, alvo, Infinity);
  if (!alvo.vivo) falar(quemE(alvo), alvo.ficha, 'derrota', 1, atacante.ficha);
  else if (!defendeu) falar(quemE(alvo), alvo.ficha, 'apanhar', LEVES.includes(acerto.tipo) ? 0.25 : 1);

  if (alvo.vivo) {
    vibrar(quemE(alvo), defendeu ? 0.2 : peso.vibra, defendeu ? 80 : 180);
    vibrar(quemE(atacante), peso.vibra * 0.4, 90);
  } else {
    vibrar('j1', 1, 500);
    vibrar('j2', 1, 500);
  }
  if (!silencio) atualizarPlacar();
}

// Vida que volta para quem bateu: sobe um "+" verde.
/** @param {Lutador} lutador */
function curarDoGolpe(lutador, quanto) {
  const antes = lutador.vida;
  lutador.curar(quanto);
  if (lutador.vida > antes) luta.numeros.push({ texto: `+${Math.round(lutador.vida - antes)}`, cor: '#9be36a', x: lutador.x, y: lutador.y - 190, vida: 40, tamanho: 44 });
}

const ENTRADA_ESPECIAL = 54;        // passos; 0,9 s, igual ao tempo das animações .corte no CSS

// Deixa a arte carregada antes da luta. Sem arte, usa o boneco em pixel ampliado.
/** @param {Lutador} lutador @param {Lutador} outro */
function prepararEntrada(numero, lutador, outro) {
  const { ficha, skin } = lutador;
  if (quemE(lutador) === donoDoToque()) mostrarIcone(ficha);
  const entrada = $(`corte${numero}`);
  entrada.style.setProperty('--cor', ficha.cor ?? 'var(--brasa)');
  const { nome, frase } = ficha.golpes.especial;
  const escrito = entrada.querySelector('strong');
  escrito.textContent = frase ?? (nome === SEM_NOME ? nome : `${nome}!`);
  escrito.classList.toggle('frase', escrito.textContent.length > 30);
  // No Mr. Css quem aparece na arte é o outro, assustado.
  const { arte = ficha.arte } = ficha.golpes.especial;
  const dono = ficha.golpes.especial.arte ? outro : lutador;
  entrada.classList.toggle('sem-arte', !arte);
  const { pasta, arte: pintarArte } = dono.ficha.skins[dono.skin];
  // Para quem olha para a esquerda a arte é espelhada: a segunda cópia, com #virada, deixa os códigos legíveis.
  entrada.querySelectorAll('img').forEach((imagem, i) => {
    const arquivo = arte + (i === 1 ? '#virada' : '');
    const padrao = `img/${dono.ficha.pasta}/${arquivo}`;
    imagem.onerror = () => {          // skin sem arte própria usa a padrão
      if (imagem.src.endsWith(encodeURI(padrao))) entrada.classList.add('sem-arte');
      else imagem.src = padrao;
    };
    if (!arte) return;
    const caminho = pasta ? `img/${dono.ficha.pasta}/${pasta}/${arquivo}` : padrao;
    if (!pintarArte) { imagem.src = caminho; return; }
    const pedida = imagem.dataset.pedida = caminho;       // as cores são trocadas antes de aparecer (visual.js)
    pintarArte(caminho).then((endereco) => { if (imagem.dataset.pedida === pedida) imagem.src = endereco; }, () => { imagem.src = padrao; });
  });

  const c = entrada.querySelector('canvas').getContext('2d');
  const k = 2 / ficha.escala;
  const [largura] = ficha.quadro;
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, 128, 72);
  c.drawImage(imagemDa(ficha, 'especial', skin), largura + ficha.centroX - 46 * k, ficha.peY - 98 * k, 128 * k, 72 * k, 0, 0, 128, 72);
}

function esconderEntradas() {
  for (const lugar of [1, 2, 3]) $(`corte${lugar}`).classList.remove('ativo');
}

/** @param {Lutador} lutador */
function anunciarEspecial(lutador) {
  if (!lutador.golpe.surge) cruzarArte(lutador);
  tocar('carregar');
  if (lutador.golpe.formas) tocar('formas');
  falar(quemE(lutador), lutador.ficha, 'especial');
  vibrar(quemE(lutador), 0.5, 300);
  atualizarPlacar();
}

// O mundo para e a arte cruza a tela.
/** @param {Lutador} lutador */
function cruzarArte(lutador) {
  luta.congelar = menosMovimento.matches ? 40 : ENTRADA_ESPECIAL;
  const entrada = $(`corte${lutador.lugar}`);
  entrada.classList.toggle('virado', lutador.lado < 0);
  entrada.classList.add('ativo');
}

// O nome do golpe próprio e do forte aparece quando eles acertam. O do especial já vem com a arte.
function mostrarNome(lutador, golpe) {
  if ((lutador.acao === 'atacar' || lutador.acao === 'forte') && golpe.nome !== SEM_NOME) escrever(lutador, golpe.nome);
}

// Aviso curto embaixo da vida de quem fez.
/** @param {Lutador} lutador */
function escrever(lutador, frase) {
  const i = lutador.time - 1;
  const texto = $(`golpe${i + 1}`);
  texto.textContent = frase;
  luta.nomes[i] = 75;
  if (!menosMovimento.matches) texto.animate([{ scale: 1.5 }, { scale: 1 }], { duration: 140, easing: 'ease-out' });
}

function apagarNomes() {
  luta.nomes.forEach((passos, i) => {
    if (passos > 0 && --luta.nomes[i] === 0) $(`golpe${i + 1}`).textContent = '';
  });
}

// "3 golpes!" embaixo da vida de quem está emendando.
function contarCombos() {
  luta.combos.forEach((combo, i) => {
    const alvo = doTime(2 - i).reduce((a, b) => (b.apanhou > a.apanhou ? b : a));      // quem mais apanhou no outro time
    if (alvo.apanhou >= 2 && alvo.apanhou !== combo.golpes) {
      combo.golpes = alvo.apanhou;
      combo.passos = 75;
      if (i === 0 && luta.conta) luta.conta.maiorCombo = Math.max(luta.conta.maiorCombo, combo.golpes);
      $(`combo${i + 1}`).textContent = `${combo.golpes} golpes!`;
    } else if (combo.passos > 0 && --combo.passos === 0) {
      combo.golpes = 0;
      $(`combo${i + 1}`).textContent = '';
    }
    if (alvo.apanhou === 0) combo.golpes = 0;
  });
}

function moverFaiscas() {
  for (const f of luta.faiscas) {
    f.x += f.vx;
    f.y += f.vy;
    f.vy += f.peso ?? 0.4;
    f.vida--;
  }
  luta.faiscas = luta.faiscas.filter((f) => f.vida > 0);
  for (const n of luta.numeros) {
    n.vida--;
    if (!menosMovimento.matches) n.y -= (1 + n.vida / 24) * (n.sobe ?? 1);      // sobe depressa e vai parando
  }
  luta.numeros = luta.numeros.filter((n) => n.vida > 0);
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

function soltarComandos() {
  if (!luta) return;
  for (const { comandos } of luta.todos) {
    for (const nome in comandos) comandos[nome] = SEGURADOS.includes(nome) ? false : 0;
  }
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

/* ==================== desenho ==================== */

let relogioDoCenario = 0;           // o mesmo relógio que move as camadas do cenário

function desenharLuta(agora) {
  relogioDoCenario = agora;
  const { todos, faiscas } = luta;
  ctx.save();
  if (luta.tremor > 0) {
    ctx.translate((Math.random() - 0.5) * luta.tremor, (Math.random() - 0.5) * luta.tremor);
  }
  if (lente.zoom !== 1) {
    const meia = { x: LARGURA / 2 / lente.zoom, y: ALTURA / 2 / lente.zoom };      // sem mostrar fora do cenário
    ctx.scale(lente.zoom, lente.zoom);
    ctx.translate(meia.x - Math.max(meia.x, Math.min(LARGURA - meia.x, lente.x)), meia.y - Math.max(meia.y, Math.min(ALTURA - meia.y, lente.y)));
  }
  desenharCenario(ctx, cenario, camera, agora, luta.festa > 0 && telaAtual() !== 'pausa', quemTorce(), luta.clima);
  if (todos.some((lutador) => lutador.acao === 'especial')) {      // o cenário escurece no especial
    ctx.fillStyle = 'rgba(29, 16, 38, 0.55)';
    ctx.fillRect(-20, -20, LARGURA + 40, ALTURA + 40);
  }
  if (luta.escuro > 0) {
    ctx.fillStyle = `rgba(0, 0, 0, ${luta.escuro})`;
    ctx.fillRect(-20, -20, LARGURA + 40, ALTURA + 40);
  }
  ctx.translate(-Math.round(camera / 2) * 2, 0);

  todos.forEach(brilharNoEscuro);
  todos.forEach(desenharTextao);
  for (const lutador of todos) { desenharFormas(lutador); desenharDiv(lutador); desenharSetas(lutador); }
  desenharPecas();
  luta.simbolos.forEach(desenharSimbolo);
  desenharPetalas(false);
  // Quem está atacando fica na frente, menos quem está escondido atrás do outro.
  /** @param {Lutador} l */
  const camadaDe = (l) => (l.golpe?.surge ? -10 : l.atacando ? 10 - l.lugar : l.lugar);
  const ordem = [...todos].sort((a, b) => camadaDe(a) - camadaDe(b));
  ordem.forEach((lutador) => { if (lutador !== luta.final?.alvo) lutador.desenhar(ctx); });
  if (luta.final) desenharFinalizado();
  desenharPerigos();
  luta.ondas.forEach(desenharOnda);
  ordem.forEach((lutador) => (lutador.golpe?.raio ? desenharRaio : lutador.golpe?.projetil ? desenharProjetil : desenharFlecha)(lutador));
  luta.caixas.forEach(desenharCaixa);
  ordem.forEach(desenharSono);
  ordem.forEach(desenharTontura);
  ordem.forEach(desenharVergonha);
  ordem.forEach(desenharCarregando);
  ordem.forEach(desenharTempoDoModo);
  ordem.forEach(desenharEtiqueta);
  if (luta.fase !== 'conversa') {
    todos.forEach(marcar);
  }

  for (const f of faiscas) {
    ctx.fillStyle = f.cores[f.vida > 14 ? 0 : f.vida > 7 ? 1 : 2];
    ctx.fillRect(Math.round(f.x / 2) * 2, Math.round(f.y / 2) * 2, f.tamanho, f.tamanho);
  }
  desenharPetalas(true);
  if (luta.clima.size > 0) pintarDeFrente();
  if (luta.corte) desenharCorte(luta.corte);
  desenharImpacto();
  desenharClarao();
  desenharLetreiro();
  luta.janelas.forEach(desenharJanela);
  luta.coracoes.forEach(desenharCoracao);
  luta.numeros.forEach(desenharNumero);
  if (luta.treino && treinoLivre.areas && modo === 'treinolivre') todos.forEach(desenharAreas);
  ctx.restore();
  quebrarTela();
}

// A chuva e as folhas que passam na frente não andam com a câmera.
function pintarDeFrente() {
  ctx.save();
  ctx.translate(Math.round(camera / 2) * 2, 0);
  pintarNaFrente(ctx, cenario, luta.clima, relogioDoCenario);
  ctx.restore();
}

// A linha do corte cruza a tela enquanto tudo está parado, e vai afinando.
function desenharCorte({ de, ate, y, passos }) {
  const parte = 1 - luta.congelar / passos;                   // de 0 a 1
  const [a, b] = de < ate ? [de - 160, ate + 160] : [ate - 160, de + 160];
  const cresce = Math.min(1, parte * 5);
  const ponta = de < ate ? a : b - (b - a) * cresce;
  for (const [grossura, cor] of /** @type {[number, string][]} */ ([[16, 'rgba(226, 58, 110, 0.5)'], [9, '#ff8fae'], [4, '#ffffff']])) {
    ctx.fillStyle = cor;
    for (let i = 0; i < 24; i++) {                            // mais grossa no meio, em degraus
      const largura = (b - a) * cresce / 24;
      const alto = Math.max(2, Math.round(grossura * Math.sin((i + 0.5) / 24 * Math.PI) * (1.2 - parte) / 2) * 2);
      ctx.fillRect(Math.round(ponta + i * largura), Math.round((y - alto / 2 - (i - 12) * 2 * (de < ate ? 1 : -1)) / 2) * 2, Math.ceil(largura) + 1, alto);
    }
  }
}

// O número que sobe do punho a cada soco, ou a fala que sobe da cabeça. No fim, some aos poucos.
function desenharNumero({ texto, cor, x, y, vida, tamanho = 76 }) {
  ctx.save();
  ctx.globalAlpha = Math.min(1, vida / 14);
  ctx.font = `${tamanho}px "Jersey 25", sans-serif`;
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = tamanho / 5.5;
  ctx.strokeStyle = '#1d1026';
  ctx.fillStyle = cor;
  const linhas = texto.split('\n');
  const meia = Math.max(...linhas.map((linha) => ctx.measureText(linha).width)) / 2 + 12;
  const meio = Math.round(Math.max(camera + meia, Math.min(camera + LARGURA - meia, x)));      // sem sair da tela
  linhas.forEach((linha, i) => {
    const altura = Math.round(y - (linhas.length - 1 - i) * tamanho * 0.86);
    ctx.strokeText(linha, meio, altura);
    ctx.fillText(linha, meio, altura);
  });
  ctx.restore();
}

// Setinha colorida sobre cada lutador, útil quando os dois escolhem o mesmo.
/** @param {Lutador} lutador */
function marcar(lutador) {
  const { cor } = lutador;
  if (!lutador.vivo || lutador.preso || lutador.sumiu || lutador.comemorando > 0) return;
  const x = Math.round(lutador.x);
  const y = Math.round(lutador.y) - (lutador.golpe?.agarra ? 284 : 206) - (valeRegra('cabecao') ? 104 : 0);      // o gigante é mais alto
  ctx.fillStyle = '#1d1026';
  ctx.fillRect(x - 15, y - 3, 30, 12);
  ctx.fillRect(x - 9, y + 6, 18, 9);
  ctx.fillStyle = cor;
  ctx.fillRect(x - 12, y, 24, 6);
  ctx.fillRect(x - 6, y + 6, 12, 6);
}

// Um quadro do desenho de PROJETEIS, com o meio em x, y.
/** @param {Projetil} projetil */
function desenharQuadro({ imagem, quadros }, quadro, x, y, escala, lado = 1) {
  const largura = imagem.width / quadros;
  ctx.save();
  ctx.translate(Math.round(x / 2) * 2, Math.round(y / 2) * 2);
  ctx.scale(lado * escala, escala);
  ctx.drawImage(imagem, (quadro % quadros) * largura, 0, largura, imagem.height, -largura / 2, -imagem.height / 2, largura, imagem.height);
  ctx.restore();
}

// Golpe que sai voando com desenho próprio. Some quando acerta ou quando chega ao alcance.
/** @param {Lutador} lutador */
function desenharProjetil(lutador) {
  const { golpe, flecha, lado, jaAcertou } = lutador;
  const { escala, peY } = lutador.ficha;
  if (flecha === 0 || (jaAcertou && !golpe.atravessa) || flecha >= golpe.alcance) return;
  const projetil = PROJETEIS[golpe.projetil];
  const x = lutador.x + lado * (flecha - golpe.voa) * escala;
  const y = lutador.y - (peY - (golpe.topo + golpe.base) / 2) * escala;
  if (projetil.reto) { desenharQuadro(projetil, flecha * 2 > golpe.alcance ? 1 : 0, x, y, 1); return; }
  for (let i = projetil.rastro ?? 0; i >= 0; i--) {              // as cópias de trás são menores e ficam no chão
    const tam = 1 - i * 0.13;
    if (i === 0 || i * 34 < flecha - 30) desenharQuadro(projetil, Math.floor(flecha / 22) + i, x - lado * i * 68, y + projetil.imagem.height * (1 - tam), escala * tam, lado);
  }
}

// Letrinhas subindo de quem está dormindo.
/** @param {Lutador} lutador */
function desenharSono(lutador) {
  if (!lutador.congelado || !lutador.dormindo) return;
  for (let i = 0; i < 2; i++) {
    const sobe = ((lutador.paralisado + i * 24) % 48) / 48;     // de 1 a 0
    ctx.globalAlpha = Math.min(1, sobe * 2);
    desenharQuadro(PROJETEIS.sono, i, lutador.x - lutador.lado * (16 + (1 - sobe) * 34), lutador.y - 150 - (1 - sobe) * 70, 0.8 + (1 - sobe) * 0.5);
  }
  ctx.globalAlpha = 1;
}

// Estrelas girando em volta da cabeça de quem teve a defesa quebrada.
/** @param {Lutador} lutador */
function desenharTontura(lutador) {
  if (!lutador.congelado || !lutador.tonto) return;
  for (let i = 0; i < 3; i++) {
    const giro = menosMovimento.matches ? i * 2.1 : lutador.paralisado / 6 + i * 2.1;
    const x = Math.round((lutador.x - lutador.lado * 14 + Math.cos(giro) * 40) / 2) * 2;
    const y = Math.round((lutador.y - 196 + Math.sin(giro) * 10) / 2) * 2;
    for (const [cor, folga] of /** @type {[string, number][]} */ ([['#1d1026', 2], ['#ffc13b', 0]])) {
      ctx.fillStyle = cor;
      ctx.fillRect(x - 10 - folga, y - 2 - folga, 20 + folga * 2, 4 + folga * 2);
      ctx.fillRect(x - 2 - folga, y - 10 - folga, 4 + folga * 2, 20 + folga * 2);
      ctx.fillRect(x - 5 - folga, y - 5 - folga, 10 + folga * 2, 10 + folga * 2);
    }
  }
}

// Flecha do especial: um feixe de luz sai da mão, vai até a ponta e afina com o tempo.
/** @param {Lutador} lutador */
function desenharFlecha(lutador) {
  const { golpe, flecha, lado } = lutador;
  const { escala, peY, acoes } = lutador.ficha;
  const SAIDA = 50;                   // onde fica o arco, em pixels da imagem
  if (!golpe?.voa || flecha <= SAIDA) return;
  const par = (n) => Math.round(n / 2) * 2;
  const y = par(lutador.y - (peY - (golpe.topo + golpe.base) / 2) * escala);
  const inicio = lutador.x + lado * SAIDA * escala;
  const comprimento = (flecha - SAIDA) * escala;
  const forca = 1 - (lutador.quadro - golpe.quadroAcerto) / (acoes.especial.quadros - golpe.quadroAcerto);
  const faixa = (de, tamanho, altura, cor) => {
    ctx.fillStyle = cor;
    ctx.fillRect(par(inicio + lado * de - (lado < 0 ? tamanho : 0)), y - par(altura / 2), par(tamanho), par(altura));
  };
  const ponta = Math.min(1, comprimento / 160) * (lutador.jaAcertou ? forca * 0.6 : 1);      // some depois de acertar, para não cobrir o outro
  // rastro de fogo: degraus que afinam para trás e tremem um pouco
  for (let i = 0; i < 9; i++) {
    const treme = menosMovimento.matches ? 0 : Math.sin(flecha / 9 + i * 2.1) * 5;
    const parte = comprimento * (1 - i * 0.085);
    faixa(comprimento - parte, parte, (18 + i * 5.5 + treme) * forca, i < 3 ? 'rgba(185, 90, 28, 0.3)' : 'rgba(242, 162, 50, 0.16)');
  }
  faixa(0, comprimento, 26 * forca, 'rgba(255, 214, 102, 0.6)');
  faixa(0, comprimento, 12 * forca + 2, '#fff0a8');
  faixa(comprimento * 0.25, comprimento * 0.75, 6 * forca, '#ffffff');
  // a ponta: flecha grande, com as abas para trás
  for (const [folga, cor] of /** @type {[number, string][]} */ ([[6, '#5a2f12'], [0, OURO[1]], [-9, OURO[0]]])) {
    for (let i = 0; i < 12; i++) {
      const alto = (54 - i * 4.6) * ponta + folga * 2 * ponta;
      const recuo = i < 3 ? (3 - i) * 6 * ponta : 0;       // abas
      if (alto > 0) faixa(comprimento - 22 + i * 5 - recuo - (folga > 0 ? 4 : 0), 6 + recuo + (folga > 0 ? 8 : 0), alto, cor);
    }
  }
}

function desenharCartas(agora) {
  $('cartas').querySelectorAll('.carta').forEach((carta, i) => {
    const ficha = PERSONAGENS[i];
    const escolhida = escolhas.j1.indice === i || (apareceJ2() && escolhas.j2.indice === i);
    const c = carta.querySelector('canvas').getContext('2d');
    const [largura, altura] = ficha.quadro;
    const desenhar = (x, lado, skin) => {
      // Uma roupa pintada na hora demora um pouco mais: até ela chegar, vale o retrato, parado.
      const { pintar, nome: roupa } = ficha.skins[skin];
      const retrato = pintar && !ficha.imagensDaSkin[skin] && retratosProntos.get(`${ficha.pasta}/${roupa}`);
      const nome = escolhida && !retrato ? 'correr' : 'parado';
      const acao = ficha.acoes[nome];
      const quadro = Math.floor(agora / (acao.ritmo * PASSO)) % acao.quadros;
      c.save();
      c.translate(x, 95);
      c.scale(lado * ficha.olhaPara * ficha.escala / 2, ficha.escala / 2);
      c.drawImage(retrato || imagemDa(ficha, nome, skin), quadro * largura, 0, largura, altura, -ficha.centroX, -ficha.peY, largura, altura);
      c.restore();
    };
    c.imageSmoothingEnabled = false;
    c.clearRect(0, 0, 126, 98);
    if (apareceJ2() && escolhas.j1.indice === i && escolhas.j2.indice === i) {
      desenhar(32, 1, roupas.j1[i]);  // os dois no mesmo lutador: um de frente para o outro
      desenhar(94, -1, roupas.j2[i]);
    } else {
      desenhar(60, 1, roupas[quemMostra(i)][i]);
    }
  });
}

/* ==================== ciclo principal ==================== */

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

/* ==================== teclado e botões ==================== */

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
  const tela = telaAtual();
  if (esperando) {                  // trocando as teclas (teclas.js)
    evento.preventDefault();
    if (!evento.repeat) receberTecla(evento);
    return;
  }
  // Escrevendo um nome, as letras são só letras: quem anda são as setas, e o Enter vai para o próximo nome.
  if (evento.target instanceof HTMLInputElement && evento.target.type === 'text' && evento.code !== 'Escape') {
    const direcao = { ArrowUp: 'cima', ArrowDown: 'baixo' }[evento.code];
    const proximo = evento.target.nextElementSibling;
    if (direcao || evento.code === 'Enter') evento.preventDefault();
    if (evento.code === 'Enter' && proximo instanceof HTMLInputElement) proximo.focus();
    else if (direcao || evento.code === 'Enter') moverFoco(direcao ?? 'baixo');
    return;
  }

  if (evento.code === 'Escape' && !evento.repeat) {
    voltar();
    return;
  }
  if (evento.code === 'Home' && !evento.repeat) { atalhoDoInicio(); return; }
  if (evento.code === 'KeyM' && !evento.repeat) trocarSom();
  // Segurar Enter ou Espaço no fim da luta não pode acionar os botões.
  if (evento.repeat && (evento.code === 'Enter' || evento.code === 'Space')) evento.preventDefault();

  const tecla = teclado.mapa[evento.code] ?? (tela === 'luta' ? undefined : TECLAS_PADRAO[evento.code]);      // nos menus, as de sempre continuam valendo
  if (!tecla) return;
  mostrarToque(false);
  if (!['luta', 'selecao', 'cenario'].includes(tela)) {
    andarNosBotoes(evento, tecla[1]);
    return;
  }
  evento.preventDefault();
  if (evento.repeat) return;

  const [dono, comando] = tecla;
  const quem = donoDaTecla(dono);
  // Nos menus, W e S sobem e descem, e Espaço ou Enter confirmam.
  const direcao = NOS_MENUS[comando] ?? comando;
  const confirma = comando === 'defender';
  if (tela === 'selecao' && comando === 'soco') { trocarSkin(quem); return; }
  if (tela !== 'luta' && !confirma && !DIRECOES.includes(direcao)) return;
  if (tela === 'selecao') {
    if (!contraComputador) tecladoEmUso[quem] = true;
    if (confirma) confirmar(quem);
    else moverNaSelecao(quem, direcao);
  } else if (tela === 'cenario') {
    if (confirma) { if (!andarNoPreparo('confirmar')) confirmarLugar(); }
    else moverNoCenario(direcao);
  } else if (luta.fase === 'conversa') {
    if (!ANDAR.includes(comando)) pularFala();
  } else if (luta.fase === 'acabou') {
    apertouNoFim(quem, comando);
  } else if (luta.fase === 'lutando') {
    if (dono === 'j1' || dono === 'j2') usouAparelho(dono);
    luta[quem].comandos[comando] = SEGURADOS.includes(comando) ? true : MEMORIA_TECLA;
  }
});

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
