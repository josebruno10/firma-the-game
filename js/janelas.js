// Janelas de terminal que abrem em cima de um lutador: "claude, resuma!", "erro 404"...
// Os desenhos estão em JANELAS (habilidades.js) e vêm de ferramentas/gerar_alunos.py.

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
  const { imagem, quadros } = JANELAS[nome];
  const meia = imagem.width / quadros / 2;
  const meio = Math.max(camera + meia + 8, Math.min(camera + LARGURA - meia - 8, lutador.x));      // sempre inteira na tela
  const base = lutador.vivo ? lutador.y - 216 : CHAO - 96;
  const abre = menosMovimento.matches ? 1 : Math.min(1, (idade + 1) / 6, (passos - idade) / 6);
  const quadro = Math.min(quadros - 1, Math.floor(idade / 8));
  ctx.save();
  ctx.translate(Math.round(meio / 2) * 2, Math.round((base - imagem.height / 2) / 2) * 2);
  ctx.scale(1, abre);
  ctx.drawImage(imagem, quadro * meia * 2, 0, meia * 2, imagem.height, -meia, -imagem.height / 2, meia * 2, imagem.height);
  ctx.restore();
}
