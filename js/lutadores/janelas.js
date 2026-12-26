// Janelas de terminal que abrem em cima de um lutador: "claude, resuma!", "erro 404"...
// Os desenhos estão em JANELAS (habilidades.js) e vêm de ferramentas/alunos/projeteis.py.

/** @param {NomeJanela} nome @param {Lutador} lutador */
function abrirJanela(nome, lutador, passos = 90) {
  luta.janelas = luta.janelas.filter((j) => j.lutador !== lutador);      // uma por vez
  luta.janelas.push({ nome, lutador, passos, idade: 0 });
}

function moverJanelas() {
  for (const j of luta.janelas) j.idade++;
  luta.janelas = luta.janelas.filter((j) => j.idade < j.passos);
}

function desenharJanela({ nome, lutador, passos, idade }) {
  const { imagem, quadros, ritmo = 8 } = JANELAS[nome];
  const meia = imagem.width / quadros / 2;
  const meio = Math.max(camera + meia + 8, Math.min(camera + LARGURA - meia - 8, lutador.x));      // sempre inteira na tela
  const base = lutador.vivo ? lutador.y - 216 : CHAO - 96;
  const abre = menosMovimento.matches ? 1 : Math.min(1, (idade + 1) / 6, (passos - idade) / 6);
  const quadro = Math.min(quadros - 1, Math.floor(idade / ritmo));
  ctx.save();
  ctx.translate(Math.round(meio / 2) * 2, Math.round((base - imagem.height / 2) / 2) * 2);
  ctx.scale(1, abre);
  ctx.drawImage(imagem, quadro * meia * 2, 0, meia * 2, imagem.height, -meia, -imagem.height / 2, meia * 2, imagem.height);
  ctx.restore();
}

/* ==================== textão ==================== */

// O que o Zé escreve antes de pedir o resumo. Pode trocar as frases: cada item é uma linha da tela.
const TEXTAO = [
  'oi, tudo bem? então, faz tempo que eu queria te falar uma coisa',
  'mas eu fiquei com vergonha e acabei escrevendo um textão',
  "const coragem = await respirarFundo();",
  'eu sei que ninguém lê textão, só que esse aqui é importante',
  "if (vocêSorriu) { meuCoração.push('rosa'); }",
  'eu pensei em cada vírgula, e olha que eu nem uso vírgula',
  'while (true) { pensarEmVocê(); }   // não consigo parar',
  "erro na linha 8: borboletas no estômago",
  "git commit -m 'era para ser só uma mensagem curta'",
  'enfim, não sei nem como terminar isso aqui, então'
];
const ESCREVE = 20;                 // passos até a tela encher
const RESUME = 26;                  // passo em que as palavras começam a voar para a mão

/** @type {{ texto: string, x: number, y: number }[]} */
let palavrasDoTextao = [];

// Mede cada palavra uma vez só, com a letra já carregada.
function espalharTextao() {
  palavrasDoTextao = TEXTAO.flatMap((linha, i) => {
    let x = 44 + (i % 3) * 22;
    return linha.split(' ').map((texto) => {
      const palavra = { texto, x, y: 132 + i * 36 };
      x += ctx.measureText(`${texto} `).width;
      return palavra;
    });
  });
}

// O texto enche a tela atrás dos lutadores, depois todas as palavras se juntam na mão e viram a rosa.
/** @param {Lutador} lutador */
function desenharTextao(lutador) {
  const { golpe, quadro, contador, lado } = lutador;
  if (!golpe?.textao || quadro < 2 || quadro >= golpe.quadroAcerto) return;
  const { ritmo } = lutador.ficha.acoes[lutador.acao];
  const passos = (quadro - 2) * ritmo + contador;
  const total = (golpe.quadroAcerto - 2) * ritmo;
  const mao = { x: lutador.x + lado * 78, y: lutador.y - (lutador.ficha.peY - (golpe.topo + golpe.base) / 2) * lutador.ficha.escala };
  ctx.save();
  ctx.font = '37px "Jersey 25", sans-serif';
  if (!palavrasDoTextao.length) espalharTextao();
  palavrasDoTextao.forEach(({ texto, x, y }, i) => {
    if (passos < i / palavrasDoTextao.length * ESCREVE) return;
    const voa = Math.max(0, Math.min(1, (passos - RESUME - (i * 7 % 10) * 0.4) / (total - RESUME - 5)));
    if (voa === 1) return;
    const k = menosMovimento.matches ? 0 : voa * voa;             // com menos movimento, só some
    const deOnde = x + Math.round(camera / 2) * 2;
    ctx.globalAlpha = menosMovimento.matches ? 1 - voa : 1 - k * 0.5;
    ctx.fillStyle = voa > 0.25 ? '#ff8fae' : i % 9 === 0 ? '#ffe2c4' : '#86ef96';
    ctx.save();
    ctx.translate(deOnde + (mao.x - deOnde) * k, y + (mao.y - y) * k - Math.sin(voa * Math.PI) * 26);
    ctx.scale(1 - k * 0.75, 1 - k * 0.75);
    ctx.fillText(texto, 0, 0);
    ctx.restore();
  });
  ctx.restore();
  const cresce = Math.max(0, Math.min(1, (passos - RESUME - 2) / (total - RESUME - 2)));
  if (cresce > 0) desenharQuadro(PROJETEIS[golpe.projetil], Math.floor(passos / 3), mao.x, mao.y, lutador.ficha.escala * cresce, lado);
}
