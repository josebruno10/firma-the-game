// Desenha a luta inteira no canvas, de trás para a frente. Aqui nada muda de lugar: só é mostrado.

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
  ordem.forEach((lutador) => { if (lutador !== luta.final?.alvo) desenharLutador(lutador, ctx); });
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
