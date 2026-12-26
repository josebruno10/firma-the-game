// Lugares da luta. Cada um é uma pasta em img/cenarios/ com camadas PNG,
// da mais distante para a mais próxima. Todas têm 640 x 288 (a tela mostra 512).
//
//   fundura -> quanto a camada anda com a câmera: 0 = parada, 1 = junto com o chão
//   vento   -> (opcional) velocidade com que a camada anda sozinha, como as nuvens
//
// Para animar uma camada, salve os quadros lado a lado na mesma imagem e use:
//   quadros -> quantos quadros a imagem tem
//   ritmo   -> quantos passos (1/60 s) cada um fica na tela. Menor = mais rápido
//   x, y    -> (opcional) posição, quando a imagem é só um pedaço do cenário
//   festa   -> (opcional) ritmo da segunda fileira da imagem, que aparece quando
//              alguém acerta um golpe
//   passa   -> (opcional) atravessa a tela da direita para a esquerda, como o ônibus: de quantos em quantos
//              segundos (cada) e quanto tempo leva. Precisa do x, que aqui não muda nada
//   turma   -> (opcional) onde ficam os amigos que estão assistindo (torcida.js): 'atras' ou na 'frente'
//              desta camada, e se são os de 'perto' ou de 'longe'. Cada lugar é o [x, y] dos pés, e eles
//              enchem os lugares na ordem em que aparecem aqui
//
// "tempo" diz onde aparecem a chuva, as janelas e as luzes da noite (explicado em js/cenario/clima.js).
//
// Um cenário simples pode ter uma camada só, com fundura 1.
/** @type {Cenario[]} */
const CENARIOS = [
  {
    nome: 'Letreiro', pasta: 'letreiro',
    tempo: { luzes: [[330, 96, 80, 0.35], [470, 96, 80, 0.35], [600, 96, 70, 0.35], [336, 186, 110, 0.8]] },
    camadas: [
      { arquivo: 'ceu', fundura: 0 },
      { arquivo: 'nuvens', fundura: 0.1, vento: 0.06 },
      { arquivo: 'predio', fundura: 0.35 },
      { arquivo: 'arvores', fundura: 0.55, quadros: 8, ritmo: 13 },
      {
        arquivo: 'letreiro', fundura: 0.8, quadros: 8, ritmo: 11,
        turma: { tamanho: 'perto', atras: [[262, 203], [300, 203], [338, 203], [226, 202], [376, 203]], frente: [[508, 212], [146, 214], [546, 214], [584, 212]] }
      },
      { arquivo: 'borboletas', fundura: 0.8, x: 466, y: 146, quadros: 48, ritmo: 6 },
      { arquivo: 'borboletas', fundura: 0.8, x: 88, y: 128, quadros: 48, ritmo: 7 },
      { arquivo: 'chao', fundura: 1 }
    ]
  },
  {
    nome: 'Fachada', pasta: 'fachada',
    tempo: { luzes: [[116, 90, 80, 0.45], [250, 90, 80, 0.45], [390, 90, 80, 0.45], [530, 90, 80, 0.45], [440, 152, 90, 0.45]] },
    camadas: [
      { arquivo: 'ceu', fundura: 0 },
      { arquivo: 'nuvens', fundura: 0.1, vento: 0.06 },
      { arquivo: 'predio', fundura: 0.45 },
      { arquivo: 'banco', fundura: 0.45, x: 114, y: 146, quadros: 8, ritmo: 24 },
      {
        arquivo: 'jardim', fundura: 0.7, quadros: 8, ritmo: 8,
        turma: { tamanho: 'perto', frente: [[262, 222], [226, 220], [298, 220], [334, 222], [190, 222], [524, 222], [560, 220], [150, 220], [596, 222]] }
      },
      { arquivo: 'chao', fundura: 1 }
    ]
  },
  {
    nome: 'Quadra', pasta: 'quadra',
    tempo: { ate: 'fora', escuro: 0.32, acendem: true, luzes: [[130, 40, 90, 0.65], [225, 24, 90, 0.65], [320, 18, 100, 0.65], [415, 24, 90, 0.65], [510, 40, 90, 0.65]] },
    camadas: [
      { arquivo: 'fora', fundura: 0.2 },
      { arquivo: 'ginasio', fundura: 0.65 },
      { arquivo: 'torcida', fundura: 0.65, x: 0, y: 130, quadros: 8, ritmo: 10, festa: 4 },
      { arquivo: 'frente', fundura: 0.65 },
      {
        arquivo: 'rede', fundura: 0.65, x: 308, y: 144, quadros: 8, ritmo: 14,
        turma: { tamanho: 'longe', frente: [[262, 207], [384, 207], [240, 208], [406, 208], [218, 207], [428, 207], [196, 208], [450, 208], [174, 207]] }
      },
      { arquivo: 'chao', fundura: 1 }
    ]
  },
  {
    nome: 'Pátio', pasta: 'patio',
    tempo: { ate: 'jardim', luzes: [[236, 84, 90, 0.9], [404, 84, 90, 0.9], [90, 84, 80, 0.9], [560, 84, 80, 0.9]] },
    camadas: [
      { arquivo: 'ceu', fundura: 0 },
      { arquivo: 'nuvens', fundura: 0.1, vento: 0.06 },
      { arquivo: 'predio', fundura: 0.35 },
      { arquivo: 'jardim', fundura: 0.55, quadros: 8, ritmo: 12 },
      { arquivo: 'chao', fundura: 1 },
      { arquivo: 'cobertura', fundura: 0.9 },
      {
        arquivo: 'gente', fundura: 0.9, x: 0, y: 104, quadros: 8, ritmo: 14, festa: 4,
        turma: { tamanho: 'perto', atras: [[262, 222], [388, 222], [294, 220], [356, 220], [420, 222], [326, 222], [70, 222], [560, 222], [116, 220]] }
      },
      { arquivo: 'cachorro', fundura: 1, x: 280, y: 200, quadros: 8, ritmo: 12, festa: 5 }
    ]
  },
  {
    nome: 'Sala de aula', pasta: 'sala',
    tempo: { janelas: [[5, 45, 78, 20], [597, 45, 5, 126]], goteiras: [250, 430], luzes: [[180, 14, 130, 0.7], [460, 14, 130, 0.7]] },
    camadas: [
      { arquivo: 'parede', fundura: 0.7 },
      { arquivo: 'recados', fundura: 0.7, x: 206, y: 34, quadros: 8, ritmo: 14 },
      { arquivo: 'ventilador', fundura: 0.7, x: 492, y: 56, quadros: 8, ritmo: 2 },
      { arquivo: 'chao', fundura: 1 },
      {
        arquivo: 'turma', fundura: 0.9, x: 0, y: 104, quadros: 8, ritmo: 11, festa: 4,
        turma: { tamanho: 'perto', atras: [[300, 214], [336, 216], [264, 216], [372, 214], [228, 214], [408, 216], [444, 214], [192, 216], [112, 214]] }
      },
      { arquivo: 'carteiras', fundura: 0.9 }
    ]
  },
  {
    nome: 'Biblioteca', pasta: 'biblioteca',
    tempo: { janelas: [], goteiras: [150, 356, 500], luzes: [[96, 14, 110, 0.5], [300, 14, 110, 0.5], [500, 14, 110, 0.5]] },
    camadas: [
      { arquivo: 'parede', fundura: 0.5 },
      { arquivo: 'estantes', fundura: 0.7 },
      { arquivo: 'chao', fundura: 1 },
      {
        arquivo: 'gente', fundura: 0.9, x: 0, y: 70, quadros: 8, ritmo: 16, festa: 7,
        turma: { tamanho: 'perto', atras: [[304, 214], [340, 216], [268, 216], [376, 214], [228, 214], [420, 214], [108, 214], [520, 214], [66, 214]] }
      },
      { arquivo: 'mesas', fundura: 0.9 },
      { arquivo: 'telas', fundura: 0.9, x: 55, y: 144, quadros: 8, ritmo: 20 },
      { arquivo: 'telas', fundura: 0.9, x: 549, y: 144, quadros: 8, ritmo: 27 }
    ]
  },
  {
    nome: 'Laboratório', pasta: 'laboratorio',
    tempo: { janelas: [], goteiras: [250, 420], luzes: [[96, 8, 110, 0.6], [320, 8, 110, 0.6], [544, 8, 110, 0.6]] },
    camadas: [
      { arquivo: 'parede', fundura: 0.6 },
      { arquivo: 'cortina', fundura: 0.6, x: 202, y: 54, quadros: 8, ritmo: 16 },
      { arquivo: 'chao', fundura: 1 },
      {
        arquivo: 'mesas', fundura: 0.9,
        turma: { tamanho: 'perto', atras: [[302, 215], [340, 216], [264, 216], [378, 215], [414, 215], [146, 214], [504, 214], [82, 214], [564, 214]] }
      },
      { arquivo: 'telas', fundura: 0.9, x: 28, y: 137, quadros: 8, ritmo: 16, festa: 9 },       // na festa, travam com a tela azul
      { arquivo: 'cadeiras', fundura: 0.9 }
    ]
  },
  {
    nome: 'Ponto de ônibus', pasta: 'ponto',
    tempo: { luzes: [[320, 60, 110, 0.85], [320, 130, 90, 0.85], [130, 126, 50, 0.35], [536, 120, 60, 0.35]] },
    camadas: [
      { arquivo: 'ceu', fundura: 0 },
      { arquivo: 'nuvens', fundura: 0.1, vento: 0.06 },
      { arquivo: 'casas', fundura: 0.35 },
      { arquivo: 'mato', fundura: 0.65, quadros: 8, ritmo: 12 },
      { arquivo: 'abrigo', fundura: 0.85 },
      {
        arquivo: 'gente', fundura: 0.85, x: 0, y: 104, quadros: 8, ritmo: 14, festa: 4,
        turma: { tamanho: 'perto', frente: [[214, 222], [428, 222], [186, 221], [456, 221], [130, 222], [512, 222], [102, 221], [540, 221], [320, 223]] }
      },
      { arquivo: 'chao', fundura: 1 },
      { arquivo: 'onibus', fundura: 0.95, x: 0, y: 112, quadros: 4, ritmo: 3, passa: { cada: 26, leva: 4.5 } }
    ]
  }
];

const ZOOM_CENARIO = 2;       // cada pixel do desenho vira 2 x 2 na tela

function carregarCenarios() {
  return Promise.all(CENARIOS.flatMap((cenario) => cenario.camadas.map((camada) =>
    carregarImagem(`img/cenarios/${cenario.pasta}/${camada.arquivo}.png`).then((img) => { camada.imagem = img; })
  )));
}

// Quanto do cenário sobra de cada lado da tela, em pixels da arena.
/** @param {Cenario} cenario */
function sobraDo(cenario) {
  const inteiras = cenario.camadas.filter((camada) => camada.x === undefined);
  const chao = inteiras[inteiras.length - 1];
  return (chao.imagem.width / (chao.quadros ?? 1) * ZOOM_CENARIO - LARGURA) / 2;
}

// camera: 0 = centro, negativo = para a esquerda. Desenha em uma área de 1024 x 576.
/**
 * @param {CanvasRenderingContext2D} ctx
 * @param {Cenario} cenario
 * @param {number} camera
 * @param {number} agora relógio em milissegundos
 * @param {boolean} [emFesta] a torcida está comemorando?
 * @param {number[]} [torcida] quem ocupa cada lugar: a posição em PERSONAGENS, ou -1 para o lugar vazio
 * @param {ReadonlySet<NomeDaCena>} [clima] noite, chuva... em qualquer mistura (clima.js)
 */
function desenharCenario(ctx, cenario, camera, agora, emFesta = false, torcida = [], clima = CEU_LIMPO) {
  const naTela = ctx;
  let vaga = 0;
  let noCeu = true;
  const ultimaDeFora = cenario.tempo?.ate ?? (fechado(cenario) ? cenario.camadas[0].arquivo : '');
  const molha = clima.has('chuva') && !cenario.tempo?.ate && !fechado(cenario);      // sem telhado: a turma abre o guarda-chuva
  const emPixel = (v) => Math.round(v / ZOOM_CENARIO) * ZOOM_CENARIO;
  for (const { arquivo, imagem, fundura, vento, passa, quadros = 1, ritmo = 10, festa, x, y = 0, turma } of cenario.camadas) {
    if (arquivo === 'cachorro' && cachorroCorrendo()) continue;      // é ele que está atrapalhando a luta (perigos.js)
    if (noCeu && !PEDE_CEU.includes(arquivo)) {      // acabou o céu: entram a lua, os raios e, de noite, a folha escura
      noCeu = false;
      if (cenario.camadas[0].arquivo === arquivo) { /* lugar fechado: não tem céu */ }
      else {
        if (clima.has('noite')) desenharCeuDaNoite(ctx, agora);
        else if (clima.has('chuva') || clima.has('raios')) fecharCeu(ctx);
        if (clima.has('raios')) desenharRaioNoCeu(ctx);
        if (clima.has('noite')) { noEscuro.clearRect(0, 0, LARGURA, ALTURA); ctx = noEscuro; }
      }
    }
    const torcer = (/** @type {[number, number][]} */ lugares = []) => {
      for (const [px, py] of lugares) {
        const quem = torcida[vaga++] ?? -1;
        if (quem >= 0) desenharTorcedor(ctx, quem, turma.tamanho, emPixel(px * ZOOM_CENARIO - sobraDo(cenario) - camera * fundura), py * ZOOM_CENARIO, px < 320 ? 1 : -1, agora, emFesta, molha, clima.has('vento'));
      }
    };
    torcer(turma?.atras);
    // Tamanho de um quadro na imagem e na tela.
    const w = imagem.width / quadros;
    const h = imagem.height / (festa ? 2 : 1);
    const largura = w * ZOOM_CENARIO;
    const altura = h * ZOOM_CENARIO;

    const comemorando = festa && emFesta;
    const quadro = Math.floor(agora / ((comemorando ? festa : ritmo) * PASSO)) % quadros;
    const desenhar = (px) => ctx.drawImage(
      imagem,
      quadro * w, comemorando ? h : 0, w, h,
      emPixel(px), y * ZOOM_CENARIO, largura, altura
    );

    if (passa) {
      // no fim de cada volta do relógio, sai de trás de uma borda da tela e some atrás da outra
      const falta = (passa.cada - agora / 1000 % passa.cada) / passa.leva;
      const fora = sobraDo(cenario);
      if (falta < 1) desenhar(falta * (LARGURA + largura + fora * 2) - largura - fora - camera * fundura);
      continue;
    }
    const inicio = x === undefined ? (LARGURA - largura) / 2 : x * ZOOM_CENARIO - sobraDo(cenario);
    let px = inicio - camera * fundura;
    if (vento) {
      px -= (agora * vento * (clima.has('vento') ? 5 : 1) / 10) % largura;
      desenhar(px + largura);
    }
    desenhar(px);
    torcer(turma?.frente);
    if (arquivo === ultimaDeFora && clima.size > 0) pintarLaFora(ctx, cenario, clima, camera, agora, fundura);
  }
  if (clima.size === 0) return;
  if (clima.has('noite')) {
    ctx.save();
    ctx.globalCompositeOperation = 'source-atop';      // só em cima do que foi desenhado
    ctx.fillStyle = noiteDe(cenario);
    ctx.fillRect(-20, -20, LARGURA + 40, ALTURA + 40);
    ctx.restore();
    if (ctx !== naTela) naTela.drawImage(folhaDaNoite, 0, 0);
  }
  pintarPorCima(naTela, cenario, clima, camera, agora);
}
