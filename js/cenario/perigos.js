// Perigos do cenário: só aparecem se a pessoa ligar "Perigos" na tela do lugar (preparo.js). Cada lugar tem
// um, que pega os dois lutadores do mesmo jeito. Ele avisa antes, dá para defender, e não nocauteia ninguém:
// no pior caso, a pessoa fica com 1 de vida.
//
//   jeito  -> como ele se mexe:
//             'cai'    do teto ou da árvore, com a sombra avisando no chão. Saia de baixo
//             'rola'   pelo chão, de um lado ao outro. Pule
//             'quica'  atravessa a tela pulando. Passe por baixo ou defenda
//             'voa'    na altura da cabeça. Abaixe
//             'choque' fica parado no chão, avisa e dá um choque. Saia de cima ou pule
//   letras -> os quadros do desenho, uma letra por pixel (as cores estão em TINTAS)
//   zoom   -> quantos pixels da tela vale cada um
//   dano, veloz, quantos, som -> o que cada nome diz

const PERIGO_A_CADA = [420, 780];   // passos entre um e outro: de 7 a 13 segundos
const AVISO_DO_PERIGO = 60;         // passos de aviso antes de ele vir

const TINTAS = {
  k: '#1d1026', b: '#ffffff', c: '#d7d3e0', z: '#8b8a9c', v: '#c9303f', V: '#8f1f2e', a: '#f2b93b', A: '#c9862a', g: '#4f9a3a', G: '#35702a',
  m: '#8a5430', M: '#5f3820', o: '#ef7d2a', O: '#bb5518', q: '#2f6fd0', Q: '#1f4a96', r: '#f29cb0', p: '#565366', y: '#fff0a8', t: '#7fc4e8', T: '#4a93c4'
};

/** Uma letra por pixel vira um desenho pronto. O ponto é transparente. @param {string[]} linhas @returns {HTMLCanvasElement} */
function pintarLetras(linhas) {
  const folha = document.createElement('canvas');
  folha.width = Math.max(...linhas.map((linha) => linha.length));
  folha.height = linhas.length;
  const c = folha.getContext('2d');
  linhas.forEach((linha, y) => [...linha].forEach((letra, x) => {
    if (!TINTAS[letra]) return;
    c.fillStyle = TINTAS[letra];
    c.fillRect(x, y, 1, 1);
  }));
  return folha;
}

const CORPO_DO_CACHORRO = [
  '..................kk....',
  '.kk..............kkkkk..',
  '.kbk............kkkkkkk.',
  '..kbk...........kkkbkkkk',
  '..kbkkkkkkkkkkkkkkkkkkbk',
  '...kbbbbbbbbbbbgkkkkbbkk',
  '...kbbcbbbmmbbbgakkbbkk.',
  '...kbbbbbbmmbbbbgkkkkk..',
  '...kbbbbbbbbbbbbbk......',
  '...kbbbbkkkkbbbbbk......'
];

/** @type {Record<string, Perigo>} */
const PERIGOS = {
  letreiro: {
    nome: 'manga', jeito: 'cai', dano: 12, quantos: 3, zoom: 4, som: 'baque',
    letras: [['....gg.....', '...ggG.....', '..kkMkkk...', '.kaaaaook..', 'kayaaaoovk.', 'kaaaaaoovvk', 'kaaaaooovvk', '.kaaaoovvk.', '..kkoovkk..', '....kkk....']]
  },
  fachada: {
    nome: 'skate', jeito: 'rola', dano: 13, veloz: 10, zoom: 4, som: 'rodas',
    letras: [
      ['kk..................kk', 'kvk................kvk', '.kvvvvvvvvvvvvvvvvvvk.', '..kkkkkkkkkkkkkkkkkk..', '...kbk..........kbk...', '...kzk..........kzk...', '....k............k....'],
      ['kk..................kk', 'kvk................kvk', '.kvvvvvvvvvvvvvvvvvvk.', '..kkkkkkkkkkkkkkkkkk..', '...kzk..........kzk...', '...kbk..........kbk...', '....k............k....']
    ]
  },
  quadra: {
    nome: 'bola', jeito: 'quica', dano: 12, veloz: 7, zoom: 4, som: 'apito',
    letras: [
      ['....kkkkk....', '..kkbbkbbkk..', '.kbbbkkkbbbk.', '.kbbkkkkkbbk.', 'kbbbkkkkkbbbk', 'kkbbbkkkbbbkk', 'kkkbbbbbbbkkk', 'kkbbbbbbbbbkk', 'kbbkkbbbkkbbk', '.kbkkkbkkkbk.', '.kbbkkbkkbbk.', '..kkbbbbbkk..', '....kkkkk....'],
      ['....kkkkk....', '..kkkbbbkkk..', '.kbkkbbbkkbk.', '.kbbbbbbbbbk.', 'kbbbbkkkbbbbk', 'kkkbkkkkkbkkk', 'kkkbkkkkkbkkk', 'kkkbbkkkbbkkk', 'kbbbbbbbbbbbk', '.kbbbbbbbbbk.', '.kbbkkkkkbbk.', '..kkkkkkkkk..', '....kkkkk....']
    ]
  },
  patio: {
    nome: 'cachorro', jeito: 'rola', dano: 13, veloz: 9, zoom: 4, som: 'latido',
    letras: [
      [...CORPO_DO_CACHORRO, '..kbbk......kbkbbk......', '.kbbk........kbkkbbk....', 'kbbk..........kbk.kbbk..', 'kkk............kk..kkk..'],
      [...CORPO_DO_CACHORRO, '...kbkbk....kbkbk.......', '...kbkkbk..kbkkbk.......', '...kbk.kk.kbk.kbk.......', '...kkk....kkk.kkk.......'],
      [...CORPO_DO_CACHORRO, '....kbbkk..kkbbk........', '.....kkbbkkbbkk.........', '......kbbkkbbk..........', '.......kkkkkk...........']
    ]
  },
  sala: {
    nome: 'apagador', jeito: 'voa', dano: 11, veloz: 12, zoom: 4, som: 'vento',
    letras: [
      ['.kkkkkkkkkkkk.', 'kmmmmmmmmmmmmk', 'kMMMMMMMMMMMMk', 'kqqqqqqqqqqqqk', 'kQQQQQQQQQQQQk', '.kkkkkkkkkkkk.'],
      ['.kkkkkkkkkkkk.', 'kQQQQQQQQQQQQk', 'kqqqqqqqqqqqqk', 'kMMMMMMMMMMMMk', 'kmmmmmmmmmmmmk', '.kkkkkkkkkkkk.']
    ]
  },
  biblioteca: {
    nome: 'livro', jeito: 'cai', dano: 12, quantos: 3, zoom: 4, som: 'baque',
    letras: [
      ['kkkkkkkkkkkk', 'kvvvvvvvvvvk', 'kvyyyyyyyyvk', 'kvvvvvvvvvvk', 'kvvvaaaavvvk', 'kvvvvvvvvvvk', 'kVVVVVVVVVVk', 'kbcbcbcbcbck', 'kkkkkkkkkkkk'],
      ['kkkkkkkkkkkk', 'kggggggggggk', 'kgyyyyyyyygk', 'kggggggggggk', 'kgggaaaagggk', 'kggggggggggk', 'kGGGGGGGGGGk', 'kbcbcbcbcbck', 'kkkkkkkkkkkk'],
      ['kkkkkkkkkkkk', 'kqqqqqqqqqqk', 'kqyyyyyyyyqk', 'kqqqqqqqqqqk', 'kqqqaaaaqqqk', 'kqqqqqqqqqqk', 'kQQQQQQQQQQk', 'kbcbcbcbcbck', 'kkkkkkkkkkkk']
    ]
  },
  laboratorio: {
    nome: 'fio solto', jeito: 'choque', dano: 13, zoom: 4, som: 'choque',
    letras: [['....................kkkkk...', '..kkkk.......kkkk..kppppk...', '.kppppkk...kkppppkkpppppkaaa', 'kppkkpppkkkppkkkppppkkkpk...', 'pk...kkppppkk...kkkk..kpkaaa', '.......kkkk...........kkk...']]
  },
  ponto: {
    nome: 'poça do ônibus', jeito: 'rola', dano: 13, veloz: 11, zoom: 4, som: 'agua', antes: 'buzina',
    letras: [
      ['............tt.......', '......t...ttbbt..t...', '...t....ttbbttt......', '......ttbbtttt..t....', '.t..ttbttttTTt.......', '...tbttttTTTTTt...t..', '..ttttTTTTTTTTTtt....', '.tttTTTTTTTTTTTTTtt..', 'tTTTTTTTTTTTTTTTTTTTt'],
      ['..........t..........', '...t.....tbt....t....', '.......ttbbtt........', '..t..ttbbttttt....t..', '....tbbtttTTTt.......', '..ttbttTTTTTTTt......', '.ttttTTTTTTTTTTtt..t.', 'tttTTTTTTTTTTTTTTtt..', 'TTTTTTTTTTTTTTTTTTTTt']
    ]
  }
};

/** Os desenhos já pintados. @type {Map<string, HTMLCanvasElement[]>} */
const perigosPintados = new Map();
function quadrosDoPerigo(pasta) {
  if (!perigosPintados.has(pasta)) perigosPintados.set(pasta, PERIGOS[pasta].letras.map(pintarLetras));
  return perigosPintados.get(pasta);
}

const esperaDoPerigo = () => PERIGO_A_CADA[0] + Math.floor(acaso() * (PERIGO_A_CADA[1] - PERIGO_A_CADA[0]));

// Chamada quando a luta é criada.
function prepararPerigos() {
  luta.perigos = noModo('cena')().includes('perigos') && PERIGOS[cenario.pasta] ? { pasta: cenario.pasta, espera: esperaDoPerigo(), soltos: [] } : null;
}

/** O cachorro do Pátio levantou e está correndo: o que dorme no cenário some. */
const cachorroCorrendo = () => luta?.perigos?.pasta === 'patio' && luta.perigos.soltos.length > 0;

function soltarPerigo() {
  const { pasta, soltos } = luta.perigos;
  const { jeito, veloz = 0, quantos = 1, antes } = PERIGOS[pasta];
  const alvos = luta.todos.filter(({ visita, vivo }) => !visita && vivo);
  const sentido = acaso() < 0.5 ? 1 : -1;
  const ponta = LARGURA / 2 + camera - sentido * (LARGURA / 2 + 120);      // logo fora da tela
  for (let i = 0; i < quantos; i++) {
    const perto = limitarX(sortear(alvos).x + (acaso() - 0.5) * (i === 0 ? 60 : 460));
    const onde = {
      cai: { x: perto, y: -60, vx: 0, vy: 0 }, choque: { x: perto, y: CHAO, vx: 0, vy: 0 },
      rola: { x: ponta, y: CHAO, vx: veloz * sentido, vy: 0 }, voa: { x: ponta, y: CHAO - 148, vx: veloz * sentido, vy: 0 },
      quica: { x: ponta, y: CHAO - 260, vx: veloz * sentido, vy: 0 }
    }[jeito];
    soltos.push({ ...onde, quadro: i, passos: -AVISO_DO_PERIGO - i * 16, pegou: [], fim: 0 });
  }
  tocar(antes ?? 'perigo');
}

/** @param {PerigoSolto} perigo @returns {{ esquerda: number, direita: number, topo: number, base: number }} */
function areaDoPerigo({ x, y }) {
  const { jeito, zoom } = PERIGOS[luta.perigos.pasta];
  const [{ width, height }] = quadrosDoPerigo(luta.perigos.pasta);
  const [meia, alto] = [width * zoom / 2 * 0.8, height * zoom];
  if (jeito === 'choque') return { esquerda: x - 74, direita: x + 74, topo: CHAO - 30, base: CHAO };
  if (jeito === 'rola') return { esquerda: x - meia, direita: x + meia, topo: CHAO - alto * 0.7, base: CHAO };
  return { esquerda: x - meia, direita: x + meia, topo: y - alto / 2, base: y + alto / 2 };
}

const DURA_O_CHOQUE = 46;

// Chamada a cada passo da luta.
function moverPerigos() {
  const { perigos } = luta;
  if (!perigos) return;
  if (luta.fase === 'lutando' && !luta.corte && --perigos.espera <= 0) { perigos.espera = esperaDoPerigo(); soltarPerigo(); }
  const { jeito, som: barulho } = PERIGOS[perigos.pasta];
  for (const p of perigos.soltos) {
    if (++p.passos < 0) continue;
    if (p.passos === 0 && ['rola', 'voa', 'choque'].includes(jeito)) tocar(barulho);
    if (p.fim > 0) { p.fim--; continue; }
    if (jeito === 'cai' || jeito === 'quica') p.vy += jeito === 'cai' ? 0.9 : 0.6;
    p.x += p.vx;
    p.y += p.vy;
    const alto = quadrosDoPerigo(perigos.pasta)[0].height * PERIGOS[perigos.pasta].zoom / 2;
    if (jeito === 'quica' && p.y > CHAO - alto) { p.y = CHAO - alto; p.vy = -15.5; tocar('quica'); }
    if (luta.fase === 'lutando') for (const lutador of luta.todos) pegarNoPerigo(p, lutador);
    if (jeito === 'cai' && p.y > CHAO + 6 - alto) { p.y = CHAO + 6 - alto; p.vy = 0; p.fim = 70; baque(p.x); }
    if (jeito === 'choque' && p.passos >= DURA_O_CHOQUE) p.fim = 1;
  }
  perigos.soltos = perigos.soltos.filter((p) => p.passos < 0 || (p.fim !== 1 && Math.abs(p.x - camera - LARGURA / 2) < LARGURA / 2 + 160));
}

/** @param {PerigoSolto} perigo @param {Lutador} lutador */
function pegarNoPerigo(perigo, lutador) {
  if (lutador.visita || !lutador.vivo || perigo.pegou.includes(lutador) || lutador.intocavel || lutador.acao === 'esquivar' || lutador.preso || luta.agarrao) return;
  const area = areaDoPerigo(perigo);
  const { corpo } = lutador;
  if (area.direita < corpo.esquerda || area.esquerda > corpo.direita || area.base < corpo.topo || area.topo > corpo.base) return;
  perigo.pegou.push(lutador);
  const { dano: forte, jeito, nome } = PERIGOS[luta.perigos.pasta];
  const direcao = perigo.vx ? Math.sign(perigo.vx) : lutador.x < perigo.x ? -1 : 1;
  const golpe = /** @type {Golpe} */ ({ nome, dano: Math.min(forte, lutador.vida - 1), quadroAcerto: 0, alcance: 0, topo: 0, base: 0, descanso: 0, joga: 9 });
  if (golpe.dano < 1) { lutador.levarSusto(direcao); escrever(lutador, `Ai, ${nome}!`); return; }      // com 1 de vida, só assusta
  const seguidos = lutador.apanhou;
  const { defendeu, dano } = lutador.sofrer({ tipo: 'atacar', golpe, ultimo: true, area }, direcao);
  lutador.apanhou = seguidos;       // não conta no combo de ninguém
  if (luta.conta && ehDaPessoa(lutador)) { luta.conta.levou += dano; luta.conta.seguidos = 0; }
  if (defendeu) { tocar('defesa'); if (jeito !== 'choque') perigo.vx *= -0.6; }
  else {
    escrever(lutador, `Ai, ${nome}!`);
    tocar(jeito === 'choque' ? 'choque' : 'chute');
    vibrar(quemE(lutador), 0.5, 160);
    luta.festa = 60;
    if (!menosMovimento.matches) luta.tremor = Math.max(luta.tremor, 8);
    luta.congelar = Math.max(luta.congelar, 5);
  }
  for (let i = 0; i < 10; i++) {
    luta.faiscas.push({
      x: lutador.x, y: Math.max(area.topo, corpo.topo + 20), cores: jeito === 'choque' ? ['#ffffff', '#ffe36b', '#5fdcd3'] : ['#fff0bd', '#ffc13b', '#dd5426'],
      vx: -5 + Math.random() * 10, vy: -5 + Math.random() * 4, vida: 14 + Math.random() * 12, tamanho: 6
    });
  }
  atualizarPlacar();
}

// O computador também vê o perigo chegando. Devolve o que ele deve fazer, ou undefined.
/** @param {Lutador} lutador @returns {'pular' | 'abaixar' | 'defender' | undefined} */
function fugaDoPerigo(lutador) {
  if (!luta.perigos) return undefined;
  const { jeito } = PERIGOS[luta.perigos.pasta];
  const vem = luta.perigos.soltos.find((p) => p.fim === 0 && !p.pegou.includes(lutador) && (jeito === 'choque' ? p.passos > -24 && Math.abs(p.x - lutador.x) < 110
    : jeito === 'cai' ? p.passos > -10 && Math.abs(p.x - lutador.x) < 70
      : p.passos >= 0 && (lutador.x - p.x) * p.vx > 0 && Math.abs(p.x - lutador.x) < Math.abs(p.vx) * 20 + 60));
  if (!vem) return undefined;
  return jeito === 'rola' || jeito === 'choque' ? 'pular' : jeito === 'voa' ? 'abaixar' : 'defender';
}

/* ==================== desenho ==================== */

/** @param {number} x @param {number} y */
function desenharAviso(x, y) {
  if (Math.floor(luta.passos / 8) % 2 && !menosMovimento.matches) return;
  for (const [cor, folga] of /** @type {[string, number][]} */ ([['#1d1026', 4], ['#ffc13b', 0]])) {
    ctx.fillStyle = cor;
    ctx.fillRect(x - 5 - folga, y - 34 - folga, 10 + folga * 2, 22 + folga * 2);
    ctx.fillRect(x - 5 - folga, y - 6 - folga, 10 + folga * 2, 8 + folga * 2);
  }
}

// No chão da luta, com a câmera já aplicada.
function desenharPerigos() {
  if (!luta.perigos) return;
  const { pasta, soltos } = luta.perigos;
  const { jeito, zoom } = PERIGOS[pasta];
  const quadros = quadrosDoPerigo(pasta);
  for (const p of soltos) {
    const imagem = quadros[(jeito === 'cai' ? p.quadro : Math.floor(Math.max(0, p.passos) / 6)) % quadros.length];
    const [w, h] = [imagem.width * zoom, imagem.height * zoom];
    const naBorda = Math.max(camera + 40, Math.min(camera + LARGURA - 40, p.x));
    if (p.passos < 0 && jeito !== 'choque') desenharAviso(naBorda, jeito === 'cai' ? CHAO - 6 : jeito === 'rola' ? CHAO - 20 : p.y + 20);
    if (jeito === 'cai' && p.fim === 0) {                 // a sombra cresce enquanto ele cai
      const meia = Math.round((14 + Math.min(1, Math.max(0, p.passos + AVISO_DO_PERIGO) / 90) * 30) / 2) * 2;
      ctx.fillStyle = 'rgb(29 16 38 / 0.45)';
      ctx.fillRect(Math.round(p.x) - meia, CHAO + 2, meia * 2, 8);
    }
    if (p.passos < 0 && jeito !== 'choque') continue;
    ctx.save();
    ctx.globalAlpha = p.fim > 0 && p.fim < 20 ? p.fim / 20 : 1;
    ctx.translate(Math.round(p.x / 2) * 2, Math.round((jeito === 'rola' ? CHAO + 8 - h / 2 : jeito === 'choque' ? CHAO + 14 - h / 2 : p.y) / 2) * 2);
    if (p.vx < 0) ctx.scale(-1, 1);
    if (jeito === 'cai' && p.fim === 0) ctx.rotate(Math.floor(p.passos / 5) * Math.PI / 4);
    ctx.drawImage(imagem, -w / 2, -h / 2, w, h);
    ctx.restore();
    if (jeito === 'choque') desenharChoque(p);
  }
}

// Antes, umas faíscas na ponta do fio; na hora, o chão inteiro em volta.
/** @param {PerigoSolto} perigo */
function desenharChoque({ x, passos }) {
  if (passos < 0) { desenharAviso(x, CHAO - 26); }
  const largo = passos < 0 ? 18 : 74;
  const quantos = passos < 0 ? 3 : 12;
  for (let i = 0; i < quantos; i++) {
    const onde = passos < 0 ? x + 56 : x - largo + (i + 0.5) * largo * 2 / quantos;
    const alto = 8 + (i * 7 + Math.floor(luta.passos / 3) * 5) % (passos < 0 ? 14 : 34);
    ctx.fillStyle = (i + Math.floor(luta.passos / 3)) % 3 ? '#ffe36b' : '#ffffff';
    ctx.fillRect(Math.round((onde + (i * 13 + Math.floor(luta.passos / 3) * 7) % 14 - 7) / 2) * 2, CHAO + 4 - alto, 4, alto);
  }
}
