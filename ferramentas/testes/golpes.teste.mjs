// Alcance e efeito dos golpes, o empurrão, os cantos e o fim da luta.
import { abrirJogo } from './base/jogo.mjs';

const { noJogo, testar, fim } = await abrirJogo();

await noJogo(() => {
  som.ligado = false;
  window.requestAnimationFrame = () => 0;
  contraComputador = false;
  window.nova = (a, b, d = 150, meio = 512) => {
    cenario = CENARIOS[1];
    escolhas.j1.indice = a;
    escolhas.j2.indice = b;
    comecarLuta();
    acabarConversa();
    luta.fase = 'lutando';
    luta.passos = 200;
    luta.computadores = [];
    luta.j1.x = meio - d / 2;
    luta.j2.x = meio + d / 2;
    return luta;
  };
  window.passos = (k) => {
    for (let i = 0; i < k; i++) passo();
  };
  window.ate = (f, m = 400) => {
    for (let i = 0; i < m; i++) {
      if (f()) return i;
      passo();
    }
    return -1;
  };
});
await testar('staccato: 5 acertos e empurra no fim', () => {
  const l = nova(2, 0, 150);
  l.j1.comandos.atacar = 5;
  const v = l.j2.vida;
  const x = l.j2.x;
  let mx = 0;
  ate(() => {
    mx = Math.max(mx, l.j1.acertos);
    return l.j1.acertos === 4;
  });
  const meio = l.j2.x - x;
  ate(() => l.j1.acertos === 5);
  passos(40);
  return (
    (mx >= 4 && l.j1.acertos === 5 && v - l.j2.vida >= 9 && v - l.j2.vida <= 12 && meio < 25 && l.j2.x - x - meio > 35) || [
      mx,
      v - l.j2.vida,
      meio,
      l.j2.x - x
    ]
  );
});
await testar('staccato: do limite do alcance pega os 5', () => {
  const l = nova(2, 0, 188);
  l.j1.comandos.atacar = 5;
  passos(70);
  return l.j1.acertos === 5 || [l.j1.acertos, l.j2.x - l.j1.x];
});
await testar('staccato: defendido conta uma vez', () => {
  const l = nova(2, 0, 150);
  l.j2.comandos.defender = true;
  passos(3);
  l.j1.comandos.atacar = 5;
  const v = l.j2.vida;
  passos(60);
  return (l.j1.acertos === 1 && v === l.j2.vida) || [l.j1.acertos, v - l.j2.vida];
});
await testar('staccato: emenda no forte', () => {
  const l = nova(2, 0, 150);
  l.j1.comandos.atacar = 5;
  ate(() => l.j1.acertos === 2);
  l.j1.comandos.forte = 8;
  return ate(() => l.j1.acao === 'forte', 20) >= 0;
});
for (const [nome, d] of [
  ['perto', 90],
  ['medio', 160],
  ['longe', 245]
])
  await testar(
    'ricochete ' + nome + ': passa para tras e bate 2x',
    (d) => {
      const l = nova(2, 0, d);
      const v = l.j2.vida;
      const x0 = l.j1.x;
      l.j1.comandos.forte = 5;
      let recuou = 0;
      let alto = 0;
      ate(() => {
        recuou = Math.max(recuou, x0 - l.j1.x);
        alto = Math.max(alto, CHAO - l.j1.y);
        return l.j1.acertos === 2;
      });
      const lado = l.j1.x > l.j2.x && l.j1.lado === -1;
      passos(70);
      return (
        (lado && recuou > 15 && alto > 100 && v - l.j2.vida === 16 && l.j1.noChao && l.j1.acao === 'parado') || [
          lado,
          recuou,
          alto,
          v - l.j2.vida,
          l.j1.acao
        ]
      );
    },
    d
  );
await testar('ricochete para a esquerda também', () => {
  const l = nova(0, 2, 160);
  const v = l.j1.vida;
  l.j2.comandos.forte = 5;
  ate(() => l.j2.acertos === 2);
  return (l.j2.x < l.j1.x && l.j2.lado === 1 && v - l.j1.vida === 16) || [l.j2.x, l.j1.x, v - l.j1.vida];
});
await testar('ricochete longe demais erra sem travar', () => {
  const l = nova(2, 0, 600);
  l.j1.comandos.forte = 5;
  const v = l.j2.vida;
  passos(120);
  return (l.j2.vida === v && l.j1.acao === 'parado' && l.j1.noChao) || [l.j1.acao];
});
for (const m of [-1, 1])
  await testar(
    'ricochete no canto ' + m,
    (m) => {
      const l = nova(2, 0, 150);
      const b = m > 0 ? LARGURA - MARGEM + mundo.sobra : MARGEM - mundo.sobra;
      l.j2.x = b;
      l.j1.x = b - m * 150;
      const v = l.j2.vida;
      l.j1.comandos.forte = 5;
      passos(150);
      return (
        (v - l.j2.vida === 16 &&
          l.j1.noChao &&
          Math.abs(l.j1.x - l.j2.x) >= 69 &&
          [l.j1.x, l.j2.x].every((x) => x >= MARGEM - mundo.sobra - 1 && x <= LARGURA - MARGEM + mundo.sobra + 1)) || [
          v - l.j2.vida,
          l.j1.x,
          l.j2.x
        ]
      );
    },
    m
  );
await testar('ricochete quebra a defesa', () => {
  const l = nova(2, 0, 160);
  l.j2.comandos.defender = true;
  passos(3);
  const v = l.j2.vida;
  l.j1.comandos.forte = 5;
  passos(90);
  return v - l.j2.vida === 16 || v - l.j2.vida;
});
await testar('ricochete: esquiva escapa', () => {
  const l = nova(2, 0, 160);
  const v = l.j2.vida;
  l.j1.comandos.forte = 5;
  ate(() => l.j1.quadro === 4);
  l.j2.comandos.esquivar = 5;
  l.j2.comandos.direita = true;
  passos(12);
  l.j2.comandos.direita = false;
  passos(70);
  return v - l.j2.vida < 16 || v - l.j2.vida;
});
await testar('ricochete: atingida no ar cai normal', () => {
  const l = nova(2, 0, 160);
  l.j1.comandos.forte = 5;
  ate(() => l.j1.quadro === 3 && !l.j1.noChao);
  l.j1.sofrer({ tipo: 'chute', golpe: l.j2.ficha.golpes.chute, ultimo: true }, -1);
  passos(120);
  return (l.j1.noChao && l.j1.acao === 'parado') || [l.j1.acao, l.j1.y];
});
await testar('ricochete: nocaute no primeiro acerto', () => {
  const l = nova(2, 0, 160);
  l.j2.vida = 5;
  l.j1.comandos.forte = 5;
  passos(300);
  return (l.fase === 'acabou' && l.j1.noChao) || [l.fase];
});
await testar('glissando paralisa e atravessa', () => {
  const l = nova(2, 0, 600);
  l.j1.energia = 100;
  l.j1.comandos.especial = 5;
  const v = l.j2.vida;
  ate(() => l.j2.paralisado > 0);
  return (l.j2.paralisado > 40 && v - l.j2.vida === 20) || [l.j2.paralisado, v - l.j2.vida];
});
await testar('glissando: abaixado escapa', () => {
  const l = nova(2, 0, 600);
  l.j2.comandos.abaixar = true;
  passos(3);
  l.j1.energia = 100;
  l.j1.comandos.especial = 5;
  const v = l.j2.vida;
  passos(160);
  return v === l.j2.vida;
});
await testar('gabz: 3 mordidas seguem iguais', () => {
  const l = nova(6, 0, 120);
  l.j1.energia = 100;
  l.j1.comandos.especial = 5;
  const v = l.j2.vida;
  ate(() => l.j1.acertos === 3);
  return (l.j1.acertos === 3 && v - l.j2.vida === 19 && l.j2.sangrando > 0) || [l.j1.acertos, v - l.j2.vida];
});
await testar('empurrão dos outros golpes não mudou', () => {
  const l = nova(0, 1, 130);
  l.j1.comandos.chute = 5;
  ate(() => l.j1.acertos === 1);
  return Math.abs(l.j2.vx - 6) < 0.01 || l.j2.vx;
});
await testar('baiano: o outro para na beira da rede', () => {
  const l = nova(3, 0, 300);
  l.j2.comandos.esquerda = true;
  passos(90);
  return Math.abs(Math.abs(l.j1.x - l.j2.x) - 91) < 6 || l.j2.x - l.j1.x;
});
await testar('os outros continuam chegando a 70', () => {
  const l = nova(1, 0, 300);
  l.j2.comandos.esquerda = true;
  passos(90);
  return Math.abs(Math.abs(l.j1.x - l.j2.x) - 70) < 6 || l.j2.x - l.j1.x;
});
for (const g of ['soco', 'chute', 'atacar', 'forte', 'especial'])
  await testar(
    'baiano acerta: ' + g,
    (g) => {
      const l = nova(3, 0, 150);
      l.j1.energia = 100;
      const v = l.j2.vida;
      l.j1.comandos[g] = 5;
      passos(140);
      return l.j2.vida < v;
    },
    g
  );
for (const g of ['soco', 'chute', 'atacar', 'forte', 'especial'])
  await testar(
    'todos alcançam o baiano: ' + g,
    (g) =>
      PERSONAGENS.every((_, i) => {
        const l = nova(i, 3, 125);
        l.j1.energia = 100;
        const v = l.j2.vida;
        l.j1.comandos[g] = 5;
        passos(150);
        return l.j2.vida < v || l.j2.constrangido > 0 || l.j1.flex > 0;
      }),
    g
  );
await testar('baiano: rasteira pega e a defesa segura', () => {
  const l = nova(3, 0, 140);
  l.j1.comandos.abaixar = true;
  passos(2);
  l.j1.comandos.chute = 5;
  const v = l.j2.vida;
  passos(40);
  const a = l.j2.vida < v;
  const m = nova(3, 0, 150);
  m.j1.comandos.defender = true;
  passos(3);
  m.j2.comandos.chute = 5;
  const w = m.j1.vida;
  passos(40);
  return (a && w === m.j1.vida) || [a, w - m.j1.vida];
});
await testar('nomes na tela', () => {
  const l = nova(2, 3, 150);
  l.j1.comandos.forte = 5;
  ate(() => l.j1.acertos === 1);
  return (
    ($('golpe1').textContent.includes('Ricochete') && $('nome2').textContent.includes('O Baiano')) || [
      $('golpe1').textContent,
      $('nome2').textContent
    ]
  );
});
await testar('derrota e vitória', () => {
  const l = nova(2, 3, 150);
  l.j2.vida = 1;
  l.j1.comandos.soco = 5;
  passos(400);
  return (
    (telaAtual() === 'fim' && $('resultado').textContent === 'Carol (J1) venceu') || [telaAtual(), $('resultado').textContent]
  );
});
await testar(
  'todo desenho cabe: golpes e folhas batem',
  () =>
    PERSONAGENS.every(
      (f) =>
        Object.entries(f.acoes).every(
          ([k, a]) => a.imagem.naturalWidth === a.quadros * f.quadro[0] && a.imagem.naturalHeight === f.quadro[1]
        ) && Object.entries(f.golpes).every(([k, g]) => g.quadroAcerto + (g.vezes ?? 1) <= f.acoes[k].quadros)
    ) ||
    PERSONAGENS.flatMap((f) =>
      Object.entries(f.acoes)
        .filter(([k, a]) => a.imagem.naturalWidth !== a.quadros * f.quadro[0])
        .map(([k]) => f.pasta + ' ' + k)
    )
);

await fim();
