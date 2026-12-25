// A foto da vitória: no fim da luta e na festa do campeão, um botão monta a imagem com quem ganhou, quem
// perdeu e a frase. No celular ela vai direto para o grupo; no computador, dá para copiar ou salvar.
// Só existe no site: com o jogo aberto da pasta, o navegador não deixa tirar uma imagem do desenho.

const FOTO = { lado: 1152, faixa: 262, chao: 838, pixel: 6 };      // pixels da imagem; pixel = o tamanho de cada ponto dos lutadores
const POSE = 1;                     // o quadro da comemoração que sai na foto
const NA_PILHA = 6;                 // quantos caídos cabem, um em cima do outro
const DEITADO = 5;                  // o quadro da derrota em que a pessoa já está no chão

/** A foto na tela. @type {{ arquivo: File | null, titulo: string, volta: string } | null} */
let foto = null;

/** @param {{ ficha: Ficha }[]} gente */
const nomesDe = (gente) => gente.map(({ ficha }) => ficha.nome).join(' e ');
const semFrase = (frase) => !frase || frase === SEM_NOME;

// Empate não tem foto, e cada modo pode dizer que esta luta não merece uma.
const temFoto = () => !NO_COMPUTADOR && luta.venceu > 0 && noModo('foto')() !== null;

function tirarFoto() {
  const volta = telaAtual();
  const folha = /** @type {HTMLCanvasElement} */ ($('foto-folha'));
  const titulo = volta === 'campeao' ? fotografarFesta(folha) : fotografarLuta(folha);
  const esta = foto = { arquivo: null, titulo, volta };
  folha.toBlob((dados) => { if (dados) esta.arquivo = new File([dados], 'firma.png', { type: 'image/png' }); });
  folha.setAttribute('aria-label', titulo);
  const manda = noToque() && navigator.canShare?.({ files: [new File([], 'firma.png', { type: 'image/png' })] });
  $('foto-mandar').hidden = !manda;
  $('foto-copiar').hidden = Boolean(manda) || !('ClipboardItem' in window);
  mostrarTela('foto');
  /** @type {HTMLElement} */ (document.querySelector('.tela--foto button:not([hidden])')).focus();
}

function fecharFoto() {
  mostrarTela(foto.volta);
  $(foto.volta === 'campeao' ? 'campeao-foto' : 'fotografar').focus();
}

/* ==================== os desenhos ==================== */

/** @param {CanvasRenderingContext2D} c @param {{ ficha: Ficha, skin: number }} quem @param {number} lado para onde olha */
function posar(c, { ficha, skin }, acao, quadro, x, y, lado) {
  const pronto = quadroPronto(ficha, acao, quadro, skin);
  const { largura, altura } = pronto;
  const k = FOTO.pixel * ficha.escala / 2;
  c.save();
  c.translate(x, y);
  c.scale(lado * ficha.olhaPara * k, k);
  c.drawImage(pronto.imagem, pronto.quadro * largura, 0, largura, altura, -pronto.centroX, -pronto.peY, largura, altura);
  c.restore();
}

function sombrear(c, x, y, largura) {
  c.fillStyle = 'rgba(29, 16, 38, 0.4)';
  c.fillRect(x - largura / 2, y - 12, largura, 24);
}

/** O que a foto da luta mostra. Cada modo pode trocar uma parte, com foto(). @returns {CenaDaFoto} */
function montarCena() {
  const [vencedor, perdedor] = quemRepresenta();
  const time = (/** @type {Lutador} */ dono) => [dono, ...doTime(dono.time).filter((lutador) => lutador !== dono)];
  const [emPe, caidos] = [time(vencedor), time(perdedor)];
  const titulo = contraComputador && vencedor.time === 1 ? tituloEmUso() : '';
  return {
    emPe, caidos, cor: vencedor.cor,
    titulo: `${nomesDe(emPe)} ${emPe.length > 1 ? 'venceram' : 'venceu'}!`,
    texto: [titulo, `contra ${nomesDe(caidos)}`, cenario.nome, emSegundos(tempoDaLuta())].filter(Boolean).join(' · '),
    frase: confrontoDe(vencedor.ficha, perdedor.ficha)?.vitoria?.[vencedor.ficha.pasta] ?? '',
    ...noModo('foto')()
  };
}

/** @param {HTMLCanvasElement} folha @returns {string} o título */
function fotografarLuta(folha) {
  const { lado, faixa, chao } = FOTO;
  const cena = montarCena();
  Object.assign(folha, { width: lado, height: lado });
  const c = folha.getContext('2d');
  c.imageSmoothingEnabled = false;

  // o cenário com o dobro do tamanho, centralizado, e a turma comemorando
  c.save();
  c.translate((lado - LARGURA * 2) / 2, chao - 38 - CHAO * 2);
  c.scale(2, 2);
  desenharCenario(c, cenario, 0, 700, true, quemTorce(), luta.clima);
  c.restore();

  const { emPe, caidos } = cena;
  if (caidos.length > 2) {
    sombrear(c, 780, chao, 660);
    caidos.slice(-NA_PILHA).forEach((um, i) => posar(c, um, 'derrota', Math.min(DEITADO, um.ficha.acoes.derrota.quadros - 1), 780 + [0, 30, -24, 18, -30, 8][i], chao - i * 92, i % 2 ? 1 : -1));
  } else {
    caidos.slice().reverse().forEach((um, i) => {
      const y = chao - 20 + (caidos.length > 1 ? i * 44 - 22 : 0);
      sombrear(c, 768 - i * 40, y, 600);
      posar(c, um, 'derrota', um.ficha.acoes.derrota.quadros - 1, 768 - i * 40, y, -1);
    });
  }
  emPe.slice().reverse().forEach((um, i) => {
    const x = emPe.length === 1 ? 330 : [190, 420][i];
    const y = chao + (i === emPe.length - 1 ? 0 : -26);
    sombrear(c, x, y, 330);
    if (um.ficha.acoes.vitoria) posar(c, um, 'vitoria', POSE, x, y, 1);
    else posar(c, um, 'parado', 0, x, y, 1);
  });

  const sentado = emPe[0].ficha.acoes.vitoria?.sentado;
  if (!semFrase(cena.frase) && caidos.length <= 2) desenharBalao(c, cena.frase, sentado ? 960 : 1110, sentado ? 300 : 150, emPe.length > 1 ? 560 : 500);
  escreverComBorda(c, 'FIRMA, THE GAME', 42, 86, 66, '#fff0bd', '#dd5426');
  escreverFaixa(c, lado, lado - faixa, cena);
  return cena.titulo;
}

// A festa já está desenhada na arena, com a turma e a coroa: a foto é ela, com os textos embaixo.
/** @param {HTMLCanvasElement} folha */
function fotografarFesta(folha) {
  Object.assign(folha, { width: LARGURA * 2, height: ALTURA * 2 + FOTO.faixa });
  const c = folha.getContext('2d');
  c.imageSmoothingEnabled = false;
  desenharFinal(performance.now());
  c.drawImage(arena, 0, 0, LARGURA * 2, ALTURA * 2);
  const { titulo, texto, frase } = campeao;
  escreverComBorda(c, 'FIRMA, THE GAME', 60, 120, 96, '#fff0bd', '#dd5426');
  escreverFaixa(c, folha.width, ALTURA * 2, semFrase(frase) ? { titulo, texto, cor: '#ffc13b' } : { titulo, texto: `“${frase}”`, cor: '#ffc13b', miudo: `${texto} · ` });
  return titulo;
}

/* ==================== os textos ==================== */

const LETRA = '"Jersey 25", "Arial Narrow", sans-serif';

// O maior tamanho que cabe na largura, até o pedido.
function caber(c, texto, tamanho, largura) {
  c.font = `${tamanho}px ${LETRA}`;
  const cheio = c.measureText(texto).width;
  if (cheio > largura) c.font = `${Math.floor(tamanho * largura / cheio)}px ${LETRA}`;
}

function escreverComBorda(c, texto, x, y, tamanho, cor, sombra) {
  c.font = `${tamanho}px ${LETRA}`;
  c.textAlign = 'left';
  c.lineJoin = 'round';
  c.lineWidth = tamanho / 5;
  c.strokeStyle = '#1d1026';
  for (const dy of [tamanho / 11, 0]) c.strokeText(texto, x, y + dy);
  c.fillStyle = sombra;
  c.fillText(texto, x, y + tamanho / 11);
  c.fillStyle = cor;
  c.fillText(texto, x, y);
}

/** @param {CanvasRenderingContext2D} c @param {{ titulo: string, texto: string, cor: string, miudo?: string }} textos miudo vem antes do endereço */
function escreverFaixa(c, largura, y, textos) {
  const { titulo, texto, cor, miudo = '' } = textos;
  c.fillStyle = '#1d1026';
  c.fillRect(0, y, largura, FOTO.faixa);
  c.fillStyle = cor;
  c.fillRect(0, y, largura, 8);
  c.textAlign = 'center';
  for (const [escrito, tamanho, altura, tinta] of /** @type {[string, number, number, string][]} */ ([
    [titulo, 124, 116, cor], [texto, 52, 176, '#fff0bd'], [miudo + ENDERECO_DO_JOGO.replace(/^https?:\/\/|\/$/g, ''), 38, 234, '#f39d5f']
  ])) {
    caber(c, escrito, tamanho, largura - 96);
    c.fillStyle = tinta;
    c.fillText(escrito, largura / 2, y + altura);
  }
}

// Balão de quadrinho com a frase de quem venceu, com a ponta virada para ele.
/** @param {number} direita onde o balão termina @param {number} topo */
function desenharBalao(c, frase, direita, topo, largura) {
  const tamanho = frase.length > 70 ? 42 : frase.length > 34 ? 50 : 60;
  c.font = `${tamanho}px ${LETRA}`;
  /** @type {string[]} */
  const linhas = [''];
  for (const palavra of frase.split(/\s+/)) {
    const junto = `${linhas.at(-1)} ${palavra}`.trim();
    if (linhas.at(-1) && c.measureText(junto).width > largura - 72) linhas.push(palavra);
    else linhas[linhas.length - 1] = junto;
  }
  const larga = Math.max(150, ...linhas.map((linha) => c.measureText(linha).width)) + 72;
  const alta = linhas.length * tamanho * 0.96 + 50;
  const x = direita - larga;
  const caixa = (folga, cor) => {
    c.fillStyle = cor;
    c.fillRect(x - folga, topo + 12 - folga, larga + folga * 2, alta - 24 + folga * 2);
    c.fillRect(x + 12 - folga, topo - folga, larga - 24 + folga * 2, alta + folga * 2);
    for (let i = 0; i < 6; i++) c.fillRect(x + 40 - i * 14 - folga, topo + alta + i * 10 - 10 - folga, 60 - i * 8 + folga * 2, 12 + folga * 2);
  };
  caixa(9, '#1d1026');
  caixa(0, '#ffffff');
  c.fillStyle = '#1d1026';
  c.textAlign = 'center';
  linhas.forEach((linha, i) => c.fillText(linha, x + larga / 2, topo + 16 + tamanho * 0.78 + i * tamanho * 0.96));
}

/* ==================== mandar, copiar e salvar ==================== */

async function mandarFoto() {
  if (!foto.arquivo) return;        // a imagem ainda está ficando pronta
  try {
    await navigator.share({ files: [foto.arquivo], text: `${foto.titulo} ${ENDERECO_DO_JOGO}` });
    conquistar('foto');
  } catch (erro) { if (erro.name !== 'AbortError') responder($('foto-mandar'), 'Não consegui mandar'); }
}

async function copiarFoto() {
  if (!foto.arquivo) return;
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': foto.arquivo })]);
    responder($('foto-copiar'), 'Copiada! Cole no grupo');
    conquistar('foto');
  } catch { responder($('foto-copiar'), 'Não consegui copiar'); }
}

function salvarFoto() {
  if (!foto.arquivo) return;
  const endereco = URL.createObjectURL(foto.arquivo);
  Object.assign(document.createElement('a'), { href: endereco, download: 'firma.png' }).click();
  setTimeout(() => URL.revokeObjectURL(endereco), 10000);
  responder($('foto-salvar'), 'Salva!');
  conquistar('foto');
}

$('fotografar').addEventListener('click', tirarFoto);
$('campeao-foto').addEventListener('click', tirarFoto);
$('foto-mandar').addEventListener('click', mandarFoto);
$('foto-copiar').addEventListener('click', copiarFoto);
$('foto-salvar').addEventListener('click', salvarFoto);
$('foto-voltar').addEventListener('click', fecharFoto);
