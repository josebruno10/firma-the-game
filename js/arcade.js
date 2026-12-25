// Modo arcade: a pessoa escolhe um larper e enfrenta todos os outros, um por vez, cada vez mais
// difíceis. Quem perde tenta de novo contra o mesmo adversário, quantas vezes quiser.
// A última luta é sempre contra o chefão, no segundo modo dele do começo ao fim.

MODOS.arcade = {
  escolheUm: true,
  escolheu: comecarSubida,
  voltar: () => abrirMenu('modos'),
  regras: () => [],
  cena: () => [],
  nivel: () => DIFICULDADES[degrauDeAgora().nivel],
  abertura: () => (degrauDeAgora().chefe ? 'Chefão!' : 'Preparar'),
  amigo: (time) => time === 1 || !degrauDeAgora().chefe,       // o chefão luta sozinho
  comecou() { if (degrauDeAgora().chefe) luta.j2.trocarDeModo(); },
  acabou: contarNoArcade,
  seguir: continuarArcade,
  get botoes() { return luta?.j1.venceu ? [] : ['trocar-amigo']; },
  sair: 'Sair da luta',
  aoSair: abrirEscada,
  deNovo: abrirArcade
};

// Vale o primeiro que não for a própria pessoa: quem joga com o Professor enfrenta o Zé de espada acesa.
const CHEFOES = [{ pasta: 'professor', lugar: 'sala' }, { pasta: 'ze', lugar: 'letreiro' }];

/** @typedef {{ indice: number, skin: number, lugar: number, nivel: number, chefe: boolean }} Degrau */

/** A subida de agora. Fica guardada se a pessoa voltar ao início. @type {{ quem: number, etapa: number, derrotas: number, passos: number, amigo: string, degraus: Degrau[] } | null} */
let subida = null;

/** Quem aparece na tela final. @type {{ quem: number, skin: number, desde: number, titulo: string, texto: string, frase: string } | null} */
let campeao = null;

/** @template T @param {T[]} lista @returns {T[]} */
const embaralhar = (lista) => lista.map((item) => ({ item, ordem: Math.random() })).sort((a, b) => a.ordem - b.ordem).map(({ item }) => item);

const degrauDeAgora = () => subida.degraus[subida.etapa];

function abrirArcade() {
  entrarNoModo('arcade');
  if (!subida) abrirSelecao();
  else if (subida.etapa === subida.degraus.length) abrirFinal();
  else abrirEscada();
}

// Os outros em ordem sorteada, cada um em um lugar, e o chefão no fim. A dificuldade vai da primeira à última.
function comecarSubida() {
  const quem = escolhas.j1.indice;
  const { pasta, lugar } = CHEFOES.find((c) => c.pasta !== PERSONAGENS[quem].pasta);
  const chefao = PERSONAGENS.findIndex((ficha) => ficha.pasta === pasta);
  const casa = CENARIOS.findIndex((c) => c.pasta === lugar);
  const outros = embaralhar(PERSONAGENS.map((_, i) => i).filter((i) => i !== quem && i !== chefao));
  const lugares = embaralhar(CENARIOS.map((_, i) => i).filter((i) => i !== casa));
  const degraus = outros.map((indice, i) => ({
    indice, chefe: false, lugar: lugares[i % lugares.length],
    skin: sortearRoupa(PERSONAGENS[indice]),
    nivel: Math.floor(i * DIFICULDADES.length / (outros.length + 1))
  }));
  degraus.push({ indice: chefao, chefe: true, lugar: casa, skin: skinPadrao(PERSONAGENS[chefao]), nivel: DIFICULDADES.length - 1 });
  subida = { quem, etapa: 0, derrotas: 0, passos: 0, amigo: ajudantes.j1, degraus };
  abrirEscada();
}

// Dá para mudar de amigo no meio da subida, sem recomeçar: pela escada ou depois de perder.
function trocarAmigoNoArcade() {
  ajudantes.j1 = subida.amigo;
  abrirAmigos();
}

function trocarNoArcade() {
  subida = null;
  abrirSelecao();
}

/* ==================== escada ==================== */

// Todos os adversários em fila: os vencidos, o de agora e, no escuro, os que faltam.
function abrirEscada() {
  luta = null;
  calar();
  const { degraus, etapa, derrotas } = subida;
  $('escada').replaceChildren(...degraus.map(criarDegrau));
  const { indice, skin, lugar, nivel, chefe } = degraus[etapa];
  carregarSkin(PERSONAGENS[indice], skin);
  cenario = CENARIOS[lugar];        // o lugar já aparece atrás
  $('arcade-titulo').textContent = chefe ? 'Última luta: o chefão' : `Luta ${etapa + 1} de ${degraus.length}`;
  $('arcade-texto').textContent = `${nomeInteiro(PERSONAGENS[indice])} · ${CENARIOS[lugar].nome} · ${DIFICULDADES[nivel].nome}${derrotas ? ` · Derrotas: ${derrotas}` : ''}`;
  $('arcade-amigo').textContent = `Amigo: ${PERSONAGENS.find(({ pasta }) => pasta === subida.amigo)?.nome ?? 'surpresa'}`;
  mostrarDica('dica-arcade');
  mostrarTela('arcade');
  $('arcade-lutar').focus();
}

/** @param {Degrau} degrau */
function criarDegrau({ indice, skin, chefe }, i) {
  const comum = PERSONAGENS[indice];
  const ficha = /** @type {Ficha} */ (chefe ? comum.acordado : comum);
  const estado = i < subida.etapa ? 'vencido' : i === subida.etapa ? 'agora' : 'depois';
  const carta = document.createElement('div');
  carta.className = `degrau degrau--${estado}${chefe ? ' degrau--chefe' : ''}`;
  carta.innerHTML = `<canvas width="96" height="96"></canvas><strong style="--letras:${ficha.nome.length}">${estado === 'depois' ? '?' : ficha.nome}</strong>`;
  desenharRetrato(carta.querySelector('canvas'), ficha, skin, estado === 'depois');
  return carta;
}

function lutarNoArcade() {
  const { indice, skin, lugar } = degrauDeAgora();
  escolhas.j1.indice = subida.quem;
  ajudantes.j1 = subida.amigo;
  escolhas.j2.indice = indice;
  roupas.j2[indice] = skin;
  cenario = CENARIOS[lugar];
  comecarLuta();
}

/* ==================== resultado ==================== */

// Anota a luta que acabou e devolve o que está escrito no botão de seguir.
function contarNoArcade() {
  subida.passos += TEMPO_DE_LUTA * 60 - luta.tempo;
  if (luta.j2.venceu) subida.derrotas++;
  if (!luta.j1.venceu) return 'Tentar de novo';
  subida.etapa++;
  return subida.etapa === subida.degraus.length ? 'Ver o final' : 'Próxima luta';
}

function continuarArcade() {
  if (luta.j1.venceu) { abrirArcade(); return; }
  lutarNoArcade();
  acabarConversa();                 // já se falaram
}

/* ==================== final ==================== */

const minutos = (segundos) => `${Math.floor(segundos / 60)}:${String(segundos % 60).padStart(2, '0')}`;

// O melhor tempo de cada larper fica guardado no navegador. Devolve o que havia antes.
function guardarRecorde(pasta, segundos) {
  const recordes = lerGuardado('firma-arcade', {});
  const antes = recordes[pasta];
  if (!(antes <= segundos)) guardar('firma-arcade', { ...recordes, [pasta]: segundos });
  return antes;
}

function abrirFinal() {
  const { quem, passos, derrotas } = subida;
  const { nome, pasta } = PERSONAGENS[quem];
  const segundos = Math.round(passos / 60);
  const antes = guardarRecorde(pasta, segundos);
  subida = null;
  conquistar('zerador');
  mostrarCampeao(quem, roupas.j1[quem], `${nome} zerou a Firma!`, `Tempo: ${minutos(segundos)} · Derrotas: ${derrotas}${
    antes === undefined ? '' : antes <= segundos ? ` · Recorde: ${minutos(antes)}` : ` · Novo recorde! Antes era ${minutos(antes)}`}`, FINAIS[pasta]);
  falar('j1', PERSONAGENS[quem], 'final');
}

// A festa do fim do arcade, que também serve para o torneio.
/** @param {number} quem posição em PERSONAGENS @param {{ frase: string, lugar?: string }} [final] a frase e o lugar da festa dele (falas.js) */
function mostrarCampeao(quem, skin, titulo, texto, final = { frase: '' }) {
  const { frase, lugar } = final;
  luta = null;
  calar();
  campeao = { quem, skin, desde: performance.now(), titulo, texto, frase };
  cenario = CENARIOS.find(({ pasta }) => pasta === lugar) ?? CENARIOS[0];
  palco.append($('legenda'));       // a luta que acabou levou a legenda para a tela dela
  legendar({ time: 1, ficha: PERSONAGENS[quem] }, frase);
  $('campeao-foto').hidden = NO_COMPUTADOR;
  $('campeao-titulo').textContent = titulo;
  $('campeao-texto').textContent = texto;
  tocar('lutem');
  mostrarTela('campeao');
  $('campeao-de-novo').focus();
}

const CONFETE = ['#ffc13b', '#5fdcd3', '#9be36a', '#e03a5a', '#8f6be0', '#fff0bd'];

// A turma inteira reunida na frente do IF, com quem venceu no meio, de coroa.
function desenharFinal(agora) {
  desenharCenario(ctx, cenario, 0, agora, true);
  const { quem, skin, desde } = campeao;
  const outros = PERSONAGENS.map((_, i) => i).filter((i) => i !== quem);
  outros.splice(Math.ceil(outros.length / 2), 0, quem);
  const espaco = Math.min(124, (LARGURA - 110) / (outros.length - 1));
  const lugarDe = (i) => LARGURA / 2 + (i - (outros.length - 1) / 2) * espaco;
  const meio = outros.indexOf(quem);
  // quem está nas pontas é desenhado antes, para o meio ficar na frente
  const ordem = outros.map((_, i) => i).sort((a, b) => Math.abs(b - meio) - Math.abs(a - meio));
  for (const i of ordem) {
    const ficha = PERSONAGENS[outros[i]];
    const acao = ficha.acoes.vitoria && !ficha.setas ? 'vitoria' : 'parado';
    const { quadros, ritmo } = ficha.acoes[acao];
    const [largura, altura] = ficha.quadro;
    const lado = i <= meio ? 1 : -1;
    const pulo = i === meio && agora ? Math.abs(Math.sin(agora / 190)) * 16 : 0;
    ctx.fillStyle = 'rgba(29, 16, 38, 0.4)';
    ctx.fillRect(lugarDe(i) - 46, CHAO - 4, 92, 9);
    ctx.save();
    ctx.translate(Math.round(lugarDe(i)), CHAO - Math.round(pulo));
    ctx.scale(lado * ficha.olhaPara * ficha.escala, ficha.escala);
    ctx.drawImage(imagemDa(ficha, acao, i === meio ? skin : undefined), (Math.floor(agora / (ritmo * PASSO)) + i * 3) % quadros * largura, 0, largura, altura, -ficha.centroX, -ficha.peY, largura, altura);
    ctx.restore();
    if (i === meio) desenharCoroa(lugarDe(i), CHAO - 216 - pulo);
  }
  if (!agora) return;               // com menos movimento, sem confete
  for (let i = 0; i < 70; i++) {
    const y = ((performance.now() - desde) * (0.07 + i % 7 * 0.012) + i * 97) % (ALTURA + 40) - 20;
    ctx.fillStyle = CONFETE[i % CONFETE.length];
    ctx.fillRect(Math.round((i * 173 % LARGURA + Math.sin(agora / 400 + i) * 14) / 2) * 2, Math.round(y / 2) * 2, i % 3 ? 8 : 6, (Math.floor(agora / 120) + i) % 3 ? 8 : 4);
  }
}

function desenharCoroa(x, y) {
  const meio = Math.round(x / 2) * 2;
  const alto = Math.round(y / 2) * 2;
  for (const [cor, folga] of /** @type {[string, number][]} */ ([['#1d1026', 4], ['#ffc13b', 0]])) {
    ctx.fillStyle = cor;
    ctx.fillRect(meio - 24 - folga, alto + 12 - folga, 48 + folga * 2, 14 + folga * 2);
    for (const [dx, sobe] of [[-24, 0], [-4, -8], [16, 0]]) ctx.fillRect(meio + dx - folga, alto + sobe - folga, 8 + folga * 2, 14 - sobe + folga * 2);
  }
  ctx.fillStyle = '#e03a5a';
  for (const dx of [-14, -2, 10]) ctx.fillRect(meio + dx, alto + 17, 4, 4);
}
