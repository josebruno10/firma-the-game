// Vitor: Mr. Css, o constrangimento, a div centralizada e as setas da vitória.
import { abrirJogo } from './base/jogo.mjs';
import { prepararLuta } from './base/luta.mjs';

const { noJogo, testar, fim } = await abrirJogo();
await prepararLuta(noJogo);

/* ==================== Mr. Css ==================== */

await noJogo(() => {
  window.comMrCss = () => {
    const l = nova(V, 2, 300);
    const v = l.j2.vida;
    l.j1.energia = 100;
    l.j1.comandos.especial = 5;
    return { l, v };
  };
});
await testar('Mr. Css: não tira vida e constrange 5 s', () => {
  const { l, v } = comMrCss();
  const k = ate(() => l.j2.constrangido > 0);
  return (
    (k > 0 && l.j2.vida === v && l.j2.constrangido === 300 && l.j1.maximo === 300 && l.j1.energia === 0) || [
      k,
      v - l.j2.vida,
      l.j2.constrangido,
      l.j1.maximo
    ]
  );
});
await testar('Mr. Css: a arte entra no meio', () => {
  const { l, v } = comMrCss();
  passos(3);
  const antes = $('corte1').classList.contains('ativo') || l.congelar > 0;
  const k = ate(() => $('corte1').classList.contains('ativo'));
  return (!antes && l.j1.quadro === 10 && l.congelar === 54) || [antes, l.j1.quadro, l.congelar];
});
await testar('Mr. Css: aparece nas costas, colado', () => {
  const { l, v } = comMrCss();
  ate(() => l.j1.quadro === 10 && l.congelar > 0);
  return (l.j1.x - l.j2.x === 50 && l.j1.lado === -1 && l.j2.lado === -1) || [l.j1.x - l.j2.x, l.j1.lado, l.j2.lado];
});
await testar('Mr. Css: o outro não se vira antes do susto e a sombra segue', () => {
  const { l, v } = comMrCss();
  ate(() => l.j1.quadro === 11);
  l.j2.comandos.esquerda = true;
  passos(10);
  return (l.j2.lado === -1 && Math.abs(l.j1.x - l.j2.x - 50) < 8) || [l.j2.lado, l.j1.x - l.j2.x];
});
await testar('Mr. Css: na parede cabe atrás', () =>
  [60, 970].every((x) => {
    const l = nova(V, 2, 300);
    l.j2.x = x;
    l.j1.x = x > 500 ? x - 250 : x + 250;
    passos(2);
    l.j1.energia = 100;
    l.j1.comandos.especial = 5;
    ate(() => l.j1.quadro === 10 && l.congelar > 0);
    const d = Math.abs(l.j1.x - l.j2.x);
    return (
      d >= 49 &&
      l.j1.x >= MARGEM - mundo.sobra &&
      l.j1.x <= LARGURA - MARGEM + mundo.sobra &&
      Math.sign(l.j2.x - l.j1.x) === l.j1.lado
    );
  })
);
await testar('Mr. Css: a arte é a do outro, com a roupa dele', () => {
  nova(V, 2, 300);
  const a = $('corte1').querySelector('img').src;
  escolhas.j2.indice = 6;
  roupas.j2[6] = 6;
  comecarLuta();
  const b = $('corte1').querySelector('img').src;
  const c = $('corte2').querySelector('img').src;
  roupas.j2[6] = skinPadrao(PERSONAGENS[6]);
  return (
    (a.endsWith('img/carol/arte-medo.svg') &&
      b.endsWith('img/gabz/vinho/arte-medo.svg') &&
      c.endsWith('img/gabz/vinho/arte.svg')) || [a, b, c]
  );
});
await testar('Mr. Css: defesa e pulo não adiantam', () =>
  ['defender', 'pular'].every((c) => {
    const l = nova(V, 2, 300);
    l.j1.energia = 100;
    l.j1.comandos.especial = 5;
    ate(() => l.j1.quadro === 11);
    for (let i = 0; i < 40; i++) {
      l.j2.comandos[c] = c === 'defender' ? true : 5;
      passo();
    }
    return l.j2.constrangido > 0;
  })
);
await testar('Mr. Css: esquiva na hora escapa, cedo ou tarde não', () => {
  const r = [];
  for (let q = 50; q < 90; q++) {
    const l = nova(V, 2, 300);
    l.j1.energia = 100;
    l.j1.comandos.especial = 5;
    let fez = false;
    for (let i = 0; i < 260; i++) {
      if (!fez && l.congelar <= 0 && l.j1.acao === 'especial' && l.j1.quadro * 5 + l.j1.contador === q) {
        l.j2.comandos.esquivar = 2;
        fez = true;
      }
      passo();
    }
    r.push(l.j2.constrangido === 0 ? 'D' : 'x');
  }
  const s = r.join('');
  const d = s.split('D').length - 1;
  return (/^x+D+x+$/.test(s) && d >= 8 && d <= 12) || s;
});
await testar('Mr. Css: quem esquiva pode responder', () => {
  const { l, v } = comMrCss();
  ate(() => l.j1.quadro === 13);
  l.j2.comandos.esquivar = 3;
  ate(() => l.j2.contra > 0, 20);
  return (l.j2.chance === 'esquiva' && l.j1.maximo === 0) || [l.j2.chance];
});
await testar('Mr. Css: ninguém acerta ele antes do susto', () => {
  const { l, v } = comMrCss();
  let vulneravel = 0;
  for (let i = 0; i < 200 && l.j2.constrangido === 0; i++) {
    passo();
    if (l.j1.acao === 'especial' && !l.j1.intocavel && l.j2.constrangido === 0) vulneravel++;
  }
  return vulneravel === 0 || vulneravel;
});

/* ==================== constrangido ==================== */

await testar('constrangido anda a 55%', () => {
  const l = nova(V, 2, 400);
  l.j2.comandos.direita = true;
  passos(3);
  const a = l.j2.vx;
  l.j2.constrangido = 300;
  passos(2);
  return Math.abs(l.j2.vx / a - 0.55) < 0.01 || l.j2.vx / a;
});
await testar('constrangido ataca 1,5x mais devagar', () => {
  const dura = (c, g) => {
    const l = nova(2, 0, 500);
    l.j1.constrangido = c;
    l.j1.comandos[g] = 5;
    passos(1);
    return ate(() => !l.j1.atacando, 300);
  };
  return (
    ['soco', 'chute', 'forte'].every((g) => {
      const r = dura(300, g) / dura(0, g);
      return r > 1.35 && r < 1.62;
    }) || ['soco', 'chute', 'forte'].map((g) => [dura(300, g), dura(0, g)])
  );
});
await testar('constrangido: cada golpe sai e toca uma vez só', () => {
  const conta = {};
  const real = tocar;
  tocar = (x, y) => {
    conta[x] = (conta[x] ?? 0) + 1;
  };
  try {
    const r = [];
    PERSONAGENS.forEach((f, i) => {
      for (const g of ['soco', 'atacar', 'forte', 'especial']) {
        const total = (c) => {
          for (const k in conta) delete conta[k];
          const l = nova(i, 2, 560);
          l.j2.protecao = 99999;
          l.j1.energia = 100;
          l.j1.constrangido = c;
          l.j1.comandos[g] = 5;
          passos(280);
          delete conta.quica;
          return JSON.stringify(conta);
        };
        const a = total(0);
        const b = total(290);
        if (a !== b) r.push([f.pasta, g, a, b]);
      }
    });
    return r.length === 0 || r.slice(0, 4);
  } finally {
    tocar = real;
  }
});
await testar('constrangido passa em 5 s', () => {
  const l = nova(V, 2, 300);
  l.j2.constrangido = 300;
  return ate(() => l.j2.constrangido === 0, 400) === 300;
});
await testar('constrangido: ricochete e salto terminam no chão', () => {
  const l = nova(2, 0, 200);
  l.j1.constrangido = 300;
  l.j1.comandos.forte = 5;
  passos(160);
  return (l.j1.noChao && !l.j1.atacando) || [l.j1.y, l.j1.acao];
});

/* ==================== div centralizada ==================== */

await testar('div: pega de qualquer lugar da arena', () =>
  [90, 400, 850].every((d) => {
    const { l, v } = comDiv(d);
    const k = ate(() => l.centraliza?.bateu > 0, 200);
    return k > 0 && v - l.j2.vida === 28 && l.j1.maximo === 0;
  })
);
await testar('div: demora 20 passos, tempo de esquivar', () => {
  const { l, v } = comDiv(300);
  passos(1);
  const k = ate(() => l.centraliza !== null, 100);
  return (k >= 18 && k <= 22) || k;
});
await testar('div: esquiva na hora escapa e gasta', () => {
  const { l, v } = comDiv(300);
  ate(() => l.j1.quadro === 4);
  l.j2.comandos.esquivar = 5;
  passos(30);
  return (l.j2.vida === v && l.centraliza === null && l.j1.maximo === 0) || [v - l.j2.vida, l.j1.maximo];
});
await testar('div: defesa não segura', () => {
  const { l, v } = comDiv(300);
  l.j2.comandos.defender = true;
  passos(80);
  return v - l.j2.vida >= 28 || v - l.j2.vida;
});
await testar('div: bate no meio da tela e cai no chão', () => {
  const { l, v } = comDiv(600);
  ate(() => l.centraliza?.bateu > 0, 200);
  const x = l.j2.x;
  const m = camera + 512;
  const alto = l.j2.y;
  ate(() => l.j2.noChao && l.j2.livre, 300);
  return (Math.abs(x - m) < 12 && alto < CHAO - 60 && l.j2.noChao) || [x - m, alto, l.j2.acao];
});
await testar('div: texto na tela', () => {
  const { l, v } = comDiv(300);
  ate(() => l.centraliza?.bateu > 0, 200);
  const real = ctx.strokeText;
  const vi = [];
  ctx.strokeText = function (a, ...r) {
    vi.push(a);
    return real.call(this, a, ...r);
  };
  desenharLuta(0);
  ctx.strokeText = real;
  return vi.includes('div centralizada') || vi;
});
await testar('div: uma vez por especial, depois volta o flex', () => {
  const { l, v } = comDiv(300);
  passos(200);
  l.j1.comandos.atacar = 5;
  passos(15);
  return l.j1.flex > 0 && l.centraliza === null;
});
await testar('div: nada acerta o outro no caminho', () => {
  const { l, v } = comDiv(500);
  ate(() => l.centraliza !== null, 100);
  passos(5);
  return l.j2.intocavel && l.j2.preso !== null;
});
await testar('div: nocaute', () => {
  const { l, v } = comDiv(300);
  l.j2.vida = 5;
  passos(260);
  return (l.j2.acao === 'derrota' && l.j2.noChao && l.fase === 'acabou' && l.j1.venceu) || [l.j2.acao, l.j2.y, l.fase];
});
await testar('div: tempo acaba no caminho e ninguém fica no ar', () => {
  const { l, v } = comDiv(300);
  ate(() => l.centraliza !== null, 100);
  passos(8);
  l.tempo = 1;
  passos(120);
  return (l.fase === 'acabou' && l.j2.noChao && l.j2.preso === null && l.centraliza === null) || [l.fase, l.j2.y, l.j2.preso];
});
await testar('div contra Ctrl + Z do Zé', () => {
  const l = nova(V, 0, 300);
  l.j1.maximo = 300;
  passos(60);
  l.j2.vida = 145;
  l.j1.comandos.atacar = 5;
  ate(() => l.j2.voltando, 200);
  passos(200);
  return (l.j2.noChao && l.j2.preso === null && !l.j2.despenca && l.j2.livre) || [l.j2.y, l.j2.acao, l.j2.despenca];
});
await testar('Ctrl + Z tira o constrangimento', () => {
  const l = nova(V, 0, 300);
  passos(60);
  l.j2.constrangido = 300;
  l.j2.vida = 145;
  l.j2.sofrer({ tipo: 'forte', golpe: l.j1.ficha.golpes.forte, ultimo: true }, 1);
  return l.j2.voltando && l.j2.constrangido === 0;
});
await testar('div em quem está em qualquer estado', () => {
  const r = [];
  for (const e of ['pular', 'abaixar', 'atacar', 'forte', 'especial'])
    PERSONAGENS.forEach((f, i) => {
      const l = nova(V, i, 260);
      l.j1.maximo = 300;
      l.j2.energia = 100;
      l.j1.comandos.atacar = 5;
      passos(8);
      l.j2.comandos[e] = e === 'abaixar' ? true : 5;
      passos(420);
      l.j2.comandos.abaixar = false;
      passos(60);
      if (!l.j2.noChao || l.j2.preso || l.centraliza || !Number.isFinite(l.j2.x) || (!l.j2.livre && l.j2.vivo))
        r.push([f.pasta, e, l.j2.acao, l.j2.y]);
    });
  return r.length === 0 || r;
});

/* ==================== vitória e fim ==================== */

await testar('vence sentado, com as setas, e tudo do css desliga', () => {
  const l = nova(V, 2, 130);
  l.j1.flex = 500;
  l.j2.constrangido = 200;
  l.j2.vida = 2;
  l.j1.comandos.soco = 5;
  passos(90);
  return (
    (l.j1.acao === 'vitoria' && l.j1.comemorando > 20 && l.j1.flex === 0 && l.j2.constrangido === 0 && l.caixas.length === 0) || [
      l.j1.acao,
      l.j1.comemorando,
      l.j1.flex
    ]
  );
});
await testar(
  // quem pediu na ficha. Se chegar uma ficha nova com comemoração, ponha a pasta aqui
  'só quem pediu tem comemoração',
  () =>
    PERSONAGENS.filter((f) => f.acoes.vitoria)
      .map((f) => f.pasta)
      .join() === 'ze,vitor,lucas,gabz,professor' ||
    PERSONAGENS.filter((f) => f.acoes.vitoria)
      .map((f) => f.pasta)
      .join()
);
await testar(
  'falas dele em todas as duplas',
  () =>
    CONFRONTOS.filter((c) => c.entre.includes('vitor')).every(
      (c) => c.vitoria.vitor === 'Moggado' && /^Uhhhhh, eu sou [oa] /.test(c.derrota.vitor)
    ) && CONFRONTOS.filter((c) => c.entre.includes('vitor')).length === PERSONAGENS.length
);
await testar('aaiii aparece no golpe forte', () => {
  const l = nova(2, V, 130);
  mostrarTela('luta');
  l.j1.comandos.chute = 5;
  const real = Math.random;
  Math.random = () => 0.1;
  ate(() => l.numeros.length > 0, 60);
  Math.random = real;
  return l.numeros.some((x) => x.texto === 'aaiii') || l.numeros;
});
await testar('vitor x vitor: os dois ao mesmo tempo', () => {
  const l = nova(V, V, 300);
  for (const q of ['j1', 'j2']) {
    l[q].energia = 100;
    l[q].comandos.especial = 5;
  }
  passos(400);
  for (const q of ['j1', 'j2']) l[q].comandos.atacar = 5;
  passos(300);
  return (l.j1.noChao && l.j2.noChao && l.j1.livre && l.j2.livre && !l.centraliza) || [l.j1.acao, l.j2.acao];
});

await fim();
