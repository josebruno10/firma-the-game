// As regras do arcade: ordem das lutas, nível, recorde e tela final.
import { abrirJogo } from './base/jogo.mjs';
import { prepararLuta } from './base/luta.mjs';

const { noJogo, testar, fim } = await abrirJogo();
await prepararLuta(noJogo);

/* ==================== arcade ==================== */

await testar('arcade: todos os outros, sem repetir, com o nível subindo', () => {
  for (let k = 0; k < 30; k++) {
    entrarNoModo('arcade');
    const eu = k % PERSONAGENS.length;
    escolhas.j1.indice = eu;
    comecarSubida();
    const d = subida.degraus;
    const N = PERSONAGENS.length - 1;
    if (
      d.length !== N ||
      new Set(d.map((x) => x.indice)).size !== N ||
      d.some((x) => x.indice === eu) ||
      d[0].nivel !== 0 ||
      d[N - 1].nivel !== 3 ||
      d.some((x, i) => i && x.nivel < d[i - 1].nivel) ||
      new Set(d.slice(0, 6).map((x) => x.lugar)).size !== Math.min(6, CENARIOS.length - 1)
    )
      return d;
  }
  return true;
});
await testar('arcade: usa o nível do degrau e não muda o guardado', () => {
  dificuldade = 1;
  entrarNoModo('arcade');
  escolhas.j1.indice = 2;
  comecarSubida();
  subida.etapa = subida.degraus.length - 2;
  const degrau = subida.degraus[subida.etapa];
  lutarNoArcade();
  return (
    degrau.nivel === 3 &&
    luta.computadores[0].nivel === DIFICULDADES[3] &&
    dificuldade === 1 &&
    cenario === CENARIOS[degrau.lugar] &&
    luta.j1.ficha === PERSONAGENS[2]
  );
});
await noJogo(() => {
  window.acabarCom = (quem) => {
    acabarConversa();
    luta.fase = 'lutando';
    luta.passos = 200;
    luta.tempo -= 600;
    luta[quem].vida = 0;
    luta[quem === 'j1' ? 'j2' : 'j1'].vida = 50;
    ateOFim();
  };
});
await testar('arcade: perder repete o mesmo, vencer passa', () => {
  entrarNoModo('arcade');
  escolhas.j1.indice = 2;
  comecarSubida();
  lutarNoArcade();
  acabarCom('j1');
  const a = [telaAtual(), $('revanche').textContent, subida.etapa, subida.derrotas, $('trocar').hidden, $('outro-nivel').hidden];
  const quem = luta.j2.fichaDoComeco;      // quem ganhou pode ter mudado de modo
  continuarArcade();
  const b = luta.j2.ficha === quem && luta.fase !== 'conversa';
  acabarCom('j2');
  const c = [$('revanche').textContent, subida.etapa];
  continuarArcade();
  return (
    (JSON.stringify(a) === '["fim","Tentar de novo",0,1,true,true]' &&
      b &&
      c.join() === 'Próxima luta,1' &&
      telaAtual() === 'arcade') || [a, b, c, telaAtual()]
  );
});
await testar('arcade: empate não passa nem conta derrota', () => {
  entrarNoModo('arcade');
  escolhas.j1.indice = 2;
  comecarSubida();
  lutarNoArcade();
  acabarConversa();
  luta.fase = 'lutando';
  luta.j1.vida = luta.j2.vida = 0;
  ateOFim();
  return (
    (subida.etapa === 0 && subida.derrotas === 0 && $('revanche').textContent === 'Tentar de novo') || [
      subida.etapa,
      subida.derrotas
    ]
  );
});
await testar('arcade: zerar mostra tempo e guarda recorde', () => {
  localStorage.removeItem('firma-arcade');
  entrarNoModo('arcade');
  escolhas.j1.indice = 2;
  comecarSubida();
  const lutas = subida.degraus.length;
  for (let i = 1; i <= lutas; i++) {
    lutarNoArcade();
    acabarCom('j2');
    if (i < lutas) continuarArcade();
  }
  const b = $('revanche').textContent;
  continuarArcade();
  const x = $('campeao-texto').textContent;
  const [, minutos, segundos] = /^Tempo: (\d+):(\d\d) · Derrotas: 0$/.exec(x) ?? [];
  const tempo = Number(minutos) * 60 + Number(segundos);
  // acabarCom gasta dez segundos do relógio em cada luta
  return (
    (b === 'Ver o final' &&
      telaAtual() === 'campeao' &&
      subida === null &&
      tempo >= lutas * 10 - 10 &&
      tempo < lutas * 10 + 10 &&
      JSON.parse(localStorage.getItem('firma-arcade')).carol >= lutas * 10 - 10) || [b, telaAtual(), x]
  );
});
await testar('arcade: recorde melhor e pior', () => {
  localStorage.setItem('firma-arcade', '{"carol":60}');
  const faz = (s) => {
    entrarNoModo('arcade');
    subida = { quem: 2, etapa: 7, derrotas: 0, passos: s * 60, degraus: [] };
    abrirFinal();
    return $('campeao-texto').textContent;
  };
  const pior = faz(90);
  const melhor = faz(45);
  return (
    (pior.includes('Recorde: 1:00') &&
      melhor.includes('Novo recorde! Antes era 1:00') &&
      JSON.parse(localStorage.getItem('firma-arcade')).carol === 45) || [pior, melhor]
  );
});
await testar('arcade: sair e voltar continua de onde parou', () => {
  entrarNoModo('arcade');
  escolhas.j1.indice = 2;
  comecarSubida();
  subida.etapa = 3;
  irAoInicio();
  const fora = modo === 'arcade';
  escolhas.j1.indice = 5;
  abrirArcade();
  return (
    (!fora &&
      telaAtual() === 'arcade' &&
      subida.etapa === 3 &&
      escolhas.j1.indice !== undefined &&
      $('arcade-titulo').textContent === `Luta 4 de ${PERSONAGENS.length - 1}`) || [fora, telaAtual(), subida.etapa]
  );
});
await testar('arcade: tela final desenha com todos', () =>
  PERSONAGENS.every((_, i) => {
    campeao = { quem: i, desde: performance.now() };
    desenharFinal(0);
    desenharFinal(5000);
    return true;
  })
);
await testar('luta normal depois do arcade volta ao normal', () => {
  irAoInicio();
  subida = null;
  contraComputador = true;
  escolhas.j1.indice = 2;
  escolhas.j2.indice = 4;
  comecarLuta();
  acabarConversa();
  luta.fase = 'lutando';
  luta.j2.vida = 0;
  ateOFim();
  const r = [
    $('revanche').textContent,
    $('trocar').hidden,
    $('outro-nivel').hidden,
    luta.computadores[0].nivel === DIFICULDADES[dificuldade]
  ];
  return JSON.stringify(r) === '["Revanche",false,false,true]' || r;
});

await fim();
