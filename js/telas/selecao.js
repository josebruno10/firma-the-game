// A tela "Escolha seu larper": as cartas, quem está marcado, a roupa, o ponto forte e o fraco.

const escolhas = {
  j1: { indice: 0, pronto: false },
  j2: { indice: 1, pronto: false }
};

// Roupa que cada jogador deixou em cada lutador (posição na lista de skins da ficha).
const roupas = { j1: PERSONAGENS.map(atualizarVisual), j2: PERSONAGENS.map(atualizarVisual) };      // quem tem um visual próprio já começa com ele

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
