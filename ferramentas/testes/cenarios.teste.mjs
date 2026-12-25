// Os cenários: tamanho, bordas, o ônibus, as cartas e a velocidade.
import { abrirJogo, dormir } from './base/jogo.mjs';

const { noJogo, testar, tecla, foto, fim } = await abrirJogo({ site: true });

await noJogo(() => {
  localStorage.clear();
  som.ligado = false;
});
await testar(
  'uma carta para cada lugar e a surpresa',
  () => $('lugares').children.length === CENARIOS.length + 1 || $('lugares').children.length
);
await testar(
  'os antigos continuam na mesma posição',
  () =>
    CENARIOS.slice(0, 9)
      .map((c) => c.pasta)
      .join() === 'letreiro,fachada,quadra,patio,sala,biblioteca,laboratorio,refeitorio,ponto'
);
await testar('quadros batem com a imagem', () => {
  const r = [];
  for (const c of CENARIOS)
    for (const { arquivo, imagem, quadros = 1, festa, x } of c.camadas) {
      if (!imagem?.width || imagem.width % quadros || (festa && imagem.height % 2)) r.push(c.pasta + '/' + arquivo);
      if (x === undefined && (imagem.width / quadros !== 640 || imagem.height / (festa ? 2 : 1) !== 288))
        r.push(c.pasta + '/' + arquivo + ' tamanho');
    }
  return r.length === 0 || r;
});
await testar('nada vazio na tela, com a câmera nas pontas', () => {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 576;
  const x = c.getContext('2d', { willReadFrequently: true });
  const r = [];
  for (const l of CENARIOS)
    for (const cam of [-128, -60, 0, 60, 128])
      for (const festa of [false, true]) {
        x.clearRect(0, 0, 1024, 576);
        desenharCenario(x, l, cam, 1234, festa, TODA_A_TURMA);
        const d = x.getImageData(0, 0, 1024, 576).data;
        let s = 0;
        for (let i = 3; i < d.length; i += 4) if (d[i] < 255) s++;
        if (s) r.push([l.pasta, cam, festa, s]);
      }
  return r.length === 0 || r;
});
await testar('o ônibus só aparece no fim de cada volta', () => {
  const ponto = CENARIOS.find((c) => c.pasta === 'ponto');
  const o = ponto.camadas.at(-1);
  const lista = [];
  const falso = {
    drawImage: (...a) => {
      if (a[0] === o.imagem) lista.push(a[5]);
    }
  };
  const soBus = { ...ponto, camadas: [ponto.camadas[0], o] };
  const onde = (ms) => {
    lista.length = 0;
    desenharCenario(falso, soBus, 0, ms);
    return lista[0] ?? null;
  };
  const p = [0, 700, 15000, 21400, 21600, 23000, 24500, 25990, 26010, 51000].map(onde);
  const largura = (o.imagem.width / 4) * 2;
  return (
    (p[0] === null &&
      p[1] === null &&
      p[2] === null &&
      p[3] === null &&
      p[4] > 1024 &&
      p[5] < p[4] &&
      p[6] < p[5] &&
      p[7] <= -largura &&
      p[8] === null &&
      p[9] !== null) ||
    p
  );
});
await testar('mesmo com a câmera na ponta, ele entra e sai por fora da tela', () => {
  const ponto = CENARIOS.find((c) => c.pasta === 'ponto');
  const o = ponto.camadas.at(-1);
  const lista = [];
  const falso = {
    drawImage: (...a) => {
      if (a[0] === o.imagem) lista.push(a[5]);
    }
  };
  const soBus = { ...ponto, camadas: [ponto.camadas[0], o] };
  const onde = (ms, cam) => {
    lista.length = 0;
    desenharCenario(falso, soBus, cam, ms);
    return lista[0];
  };
  const w = o.imagem.width / 2;
  return (onde(21520, 128) >= 1010 && onde(25995, -128) <= -w + 14) || [onde(21520, 128), onde(25995, -128), w];
});
// as cartas
await noJogo(() => {
  irAoInicio();
  $('dois-jogadores').click();
});
await dormir(150);
await noJogo(() => {
  abrirCenarios();
});
await dormir(250);
await foto('cartas');
await testar('fileiras de cinco', () => {
  const c = [...$('lugares').children].map((e) => e.getBoundingClientRect());
  const y = [...new Set(c.map((r) => Math.round(r.top)))];
  return (y.length === Math.ceil(c.length / 5) && c.filter((r) => Math.round(r.top) === y[0]).length === 5) || y;
});
await testar('tudo dentro da tela', () => {
  const q = $('jogo')?.getBoundingClientRect() ?? document.body.getBoundingClientRect();
  const r = [...document.querySelectorAll('.tela--cenario *')]
    .filter((e) => e.getClientRects().length)
    .map((e) => [e.tagName, e.getBoundingClientRect()])
    .filter(([, r]) => r.left < q.left - 1 || r.right > q.right + 1 || r.top < q.top - 1 || r.bottom > q.bottom + 1)
    .map(([t, r]) => [t, r.top | 0, r.bottom | 0]);
  return r.length === 0 || r.slice(0, 5);
});
await testar('nomes em uma linha, dentro da carta', () => {
  const r = [...document.querySelectorAll('.lugar strong')]
    .filter(
      (e) =>
        e.scrollWidth > e.clientWidth + 1 || e.getBoundingClientRect().height > parseFloat(getComputedStyle(e).fontSize) * 1.5
    )
    .map((e) => e.textContent);
  return r.length === 0 || r;
});
await noJogo(() => {
  marcarLugar(0);
});
for (let i = 0; i < 4; i++) await tecla('KeyD');
await testar('direita quatro vezes', () => lugarEscolhido === 4 || lugarEscolhido);
await tecla('KeyS');
await testar('para baixo, na mesma coluna', () => lugarEscolhido === 9 || lugarEscolhido);
await tecla('KeyA');
await testar('esquerda: o ponto', () => CENARIOS[lugarEscolhido].pasta === 'ponto' || lugarEscolhido);
await foto('cartas2');
await tecla('Space');
await dormir(200);
await testar('luta no ponto', () => (telaAtual() === 'luta' && cenario.pasta === 'ponto') || [telaAtual(), cenario.pasta]);
// uma luta curta em cada um, com fotos
await noJogo(() => {
  window.laco = requestAnimationFrame;
  window.requestAnimationFrame = () => 0;
  window.nova = (a, b, c) => {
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
for (const [c, a, b, ms] of [
  [6, 8, 1, 1500],
  [7, 3, 2, 1500],
  [8, 0, 5, 1500]
]) {
  await noJogo(
    (a, b, c, ms) => {
      nova(a, b, c);
      passos(20);
      luta.festa = 0;
      desenharLuta(ms);
    },
    a,
    b,
    c,
    ms
  );
  await dormir(70);
  await foto(`${c}a`);
  await noJogo((ms500) => {
    luta.festa = 200;
    luta.j1.x = 80;
    luta.j2.x = 420;
    passos(60);
    luta.festa = 200;
    desenharLuta(ms500);
  }, ms + 500);
  await dormir(70);
  await foto(`${c}b`);
  await noJogo((ms900) => {
    luta.j1.x = 640;
    luta.j2.x = 950;
    passos(80);
    luta.festa = 0;
    desenharLuta(ms900);
  }, ms + 900);
  await dormir(70);
  await foto(`${c}c`);
}
await noJogo(() => {
  nova(6, 4, 8);
  passos(20);
  luta.festa = 0;
  desenharLuta(23600);
});
await dormir(70);
await foto('bus');
// em uma folha que o próprio processador pinta, senão a conta muda com o computador ter ou não placa de vídeo
await testar('desenha sem demorar', async () => {
  const folha = document.createElement('canvas');
  folha.width = LARGURA;
  folha.height = ALTURA;
  const c = folha.getContext('2d', { willReadFrequently: true });
  const r = [];
  for (const lugar of CENARIOS) {
    const tempos = [];
    for (let i = 0; i < 40; i++) {
      const comeco = performance.now();
      desenharCenario(c, lugar, 0, 21000 + i * 30, true, TODA_A_TURMA);
      tempos.push(performance.now() - comeco);
      if (i % 10 === 9) await new Promise((pronto) => setTimeout(pronto, 4));
    }
    const meio = tempos.sort((a, b) => a - b)[20];
    if (meio > 16) r.push([lugar.pasta, meio]);
  }
  return r.length === 0 || r;
});
await noJogo(() => {
  window.requestAnimationFrame = laco;
  requestAnimationFrame(ciclo);
});

await fim();
