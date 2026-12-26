// A Forma Suprema do Professor e os corações que ele joga quando vence.

/* ==================== Forma Suprema ==================== */

// O raio tirou os bugs dele também: daqui em diante, tudo roda em Go.
/** @param {Lutador} lutador */
function anunciarForma(lutador) {
  const { nome, grito } = lutador.ficha.forma;
  escrever(lutador, nome);
  luta.numeros.push({ texto: grito, cor: TONS.go[3], x: lutador.x, y: lutador.y - 200, vida: 120, sobe: 0.2, tamanho: 44 });
  tocar('forma');
  if (menosMovimento.matches) return;
  luta.tremor = 10;
  for (let i = 0; i < 16; i++) soltarSimbolo(lutador, Math.cos(i / 8 * Math.PI) * 6, Math.sin(i / 8 * Math.PI) * 5 - 1, 90);
}

function soltarSimbolo({ x, y, ficha }, vx, vy, altura) {
  const codigos = CODIGOS[ficha.tom];
  luta.simbolos.push({
    texto: codigos[Math.floor(Math.random() * codigos.length)], cor: Math.random() < 0.4 ? TONS.verde[2] : TONS.go[Math.random() < 0.5 ? 1 : 2],
    x, y: y - altura, vx, vy, vida: 46, tamanho: 20 + Math.floor(Math.random() * 3) * 5
  });
}

// Em Go, códigos sobem dos dois lados do corpo o tempo todo, por trás dele.
/** @param {Lutador} lutador */
function soltarSimbolos(lutador) {
  if (!lutador.ficha.forma || !lutador.vivo || lutador.perdeu || lutador.preso || menosMovimento.matches || luta.passos % 11) return;
  const lado = Math.random() < 0.5 ? -1 : 1;
  soltarSimbolo({ ...lutador, x: lutador.x + lado * (42 + Math.random() * 44) }, 0, -1.6, 10 + Math.random() * 120);
}

function moverSimbolos() {
  for (const s of luta.simbolos) { s.x += s.vx; s.y += s.vy; s.vx *= 0.95; s.vida--; }
  luta.simbolos = luta.simbolos.filter((s) => s.vida > 0);
  if (luta.letreiro && ++luta.letreiro.passos > 58) luta.letreiro = null;
}

function desenharSimbolo({ texto, cor, x, y, vida, tamanho }) {
  ctx.globalAlpha = Math.min(1, vida / 16);
  escreverNaTela(texto, emPar(x), emPar(y), tamanho, cor);
  ctx.globalAlpha = 1;
}

/* ==================== corações da vitória ==================== */

const DESENHO_DO_CORACAO = ['.XX..XX.', 'XooXXXXX', 'XoXXXXXX', 'XXXXXXXX', '.XXXXXX.', '..XXXX..', '...XX...'];
const CORES_DO_CORACAO = ['#e03a5a', '#ff7d9c', '#d8303f'];
/** @type {Map<string, HTMLCanvasElement>} */
const coracoesProntos = new Map();

// O coração em pixel, com contorno escuro. Cada cor é pintada uma vez só.
function coracaoDe(cor) {
  if (!coracoesProntos.has(cor)) {
    const folha = Object.assign(document.createElement('canvas'), { width: 10, height: 9 });
    const c = folha.getContext('2d');
    const pintar = (tinta, folga) => DESENHO_DO_CORACAO.forEach((linha, y) => [...linha].forEach((ponto, x) => {
      if (ponto === '.') return;
      c.fillStyle = tinta ?? (ponto === 'o' ? '#ffffff' : cor);
      c.fillRect(x + 1 - folga, y + 1, 1 + folga * 2, 1);
      if (folga) c.fillRect(x + 1, y, 1, 3);
    }));
    pintar('#1d1026', 1);
    pintar(null, 0);
    coracoesProntos.set(cor, folha);
  }
  return coracoesProntos.get(cor);
}

// Joga corações para um lado e para o outro, no ritmo do desenho. Tem para todo mundo, até para quem perdeu.
/** @param {Lutador} lutador */
function jogarCoracoes(lutador) {
  if (lutador.acao !== 'vitoria' || !lutador.ficha.coracoes) return;
  for (const c of luta.coracoes) {
    c.vida--;
    c.x += c.vx + Math.sin(c.vida / 9 + c.fase) * 1.3;
    c.y += c.vy;
    c.vy += 0.075;
    c.tamanho += c.cresce;
  }
  luta.coracoes = luta.coracoes.filter((c) => c.vida > 0 && c.y < ALTURA + 60);
  if (lutador.contador !== 0 || (lutador.quadro !== 2 && lutador.quadro !== 6)) return;
  const para = lutador.lado * (lutador.quadro === 2 ? 1 : -1);
  if (++lutador.comemorando <= 6) tocar('coracao');
  for (let i = 0; i < (menosMovimento.matches ? 2 : 9); i++) {
    luta.coracoes.push({
      x: lutador.x + para * 66, y: lutador.y - 158, vx: para * (1.5 + Math.random() * 8), vy: -2.5 - Math.random() * 5.5, fase: Math.random() * 6, vida: 140,
      tamanho: 3 + Math.floor(Math.random() * 3), cresce: Math.random() < 0.25 ? 0.05 : 0, cor: CORES_DO_CORACAO[i % 3]
    });
  }
}

function desenharCoracao({ x, y, vida, tamanho, cor }) {
  const [largura, alto] = [emPar(tamanho * 10), emPar(tamanho * 9)];
  ctx.globalAlpha = Math.min(1, vida / 20);
  ctx.drawImage(coracaoDe(cor), emPar(x - largura / 2), emPar(y - alto / 2), largura, alto);
  ctx.globalAlpha = 1;
}
