// Quem não luta aparece no fundo, comemora, e quem foi chamado deixa o lugar vazio.
import { abrirJogo, dormir } from './base/jogo.mjs';

const { noJogo, testar, foto, fim } = await abrirJogo();

await noJogo(() => {
  localStorage.clear();
  som.ligado = false;
  window.laco = requestAnimationFrame;
  window.requestAnimationFrame = () => 0;
  window.nova = (a, b, c = 0) => {
    entrarNoModo('livre', false);
    escolhas.j1.indice = a;
    escolhas.j2.indice = b;
    cenario = CENARIOS[c];
    comecarLuta();
    acabarConversa();
    luta.computadores = [];
    luta.fase = 'lutando';
    luta.passos = 200;
    $('aviso').textContent = '';
  };
  window.passos = (k) => {
    for (let i = 0; i < k; i++) passo();
  };
});
await testar('uma linha por pessoa, na ordem', () =>
  Object.values(TORCIDA).every(
    ({ imagem, largura, altura }) => imagem.width === largura * 8 && imagem.height === altura * PERSONAGENS.length
  )
);
await testar('todo cenário tem lugar para todos', () => {
  const r = CENARIOS.map((c) =>
    c.camadas.reduce((s, { turma }) => s + (turma?.atras?.length ?? 0) + (turma?.frente?.length ?? 0), 0)
  );
  return r.every((x) => x >= PERSONAGENS.length) || r;
});
await testar('quem luta não torce', () => {
  nova(0, 2);
  return (
    luta.torcida.length === PERSONAGENS.length - 2 &&
    !luta.torcida.includes(0) &&
    !luta.torcida.includes(2) &&
    new Set(luta.torcida).size === luta.torcida.length
  );
});
await testar('a ordem muda', () => {
  const vistas = new Set();
  for (let i = 0; i < 12; i++) {
    nova(0, 2);
    vistas.add(luta.torcida.join());
  }
  return vistas.size > 6;
});
await testar('dois iguais: todos os outros', () => {
  nova(3, 3);
  return luta.torcida.length === PERSONAGENS.length - 1;
});
await testar('quem foi chamado sai do lugar e volta', () => {
  nova(0, 2);
  luta.amigos[1] = { ficha: PERSONAGENS[6], usado: false };
  luta.j1.comandos.chamar = 3;
  passos(2);
  const a = quemTorce().filter((x) => x === -1).length;
  const b = quemTorce().includes(6);
  passos(400);
  return (a === 1 && !b && quemTorce().includes(6)) || [a, b];
});
await testar('na dupla, o parceiro também não torce', () => {
  entrarNoModo('dupla');
  duplas.j1 = [
    { indice: 0, skin: 0 },
    { indice: 1, skin: 0 }
  ];
  duplas.j2 = [
    { indice: 2, skin: 0 },
    { indice: 3, skin: 0 }
  ];
  cenario = CENARIOS[0];
  comecarLuta();
  return (luta.torcida.length === PERSONAGENS.length - 4 && [0, 1, 2, 3].every((i) => !luta.torcida.includes(i))) || luta.torcida;
});
for (let c = 0; c < 6; c++) {
  await noJogo(
    (c, valor1, valor2, valor3) => {
      nova(c, valor1, valor2);
      passos(20);
      luta.festa = 0;
      desenharLuta(valor3);
    },
    [0, 4, 6, 2, 3, 7][c],
    [2, 5, 8, 1, 8, 0][c],
    c,
    1000 + c * 333
  );
  await dormir(80);
  await foto(`${c}a`);
  await noJogo(
    (valor0) => {
      luta.festa = 200;
      desenharLuta(valor0);
    },
    2000 + c * 333
  );
  await dormir(80);
  await foto(`${c}b`);
}
await testar('desenha sem demorar', () => {
  nova(0, 2, 3);
  luta.festa = 200;
  const T = performance.now();
  for (let i = 0; i < 120; i++) desenharLuta(i * 16);
  const ms = (performance.now() - T) / 120;
  return ms < 16 || ms;
});
await noJogo(() => {
  window.requestAnimationFrame = laco;
  requestAnimationFrame(ciclo);
  irAoInicio();
  abrirMenu('modos');
});
await dormir(400);
await foto('m');
await noJogo(() => {
  $('dois-jogadores').click();
});
await dormir(150);
await noJogo(() => {
  abrirCenarios();
});
await dormir(300);
await foto('n');

await fim();
