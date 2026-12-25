// Vitor (flex, quadrado, giro, Mr. Css, div centralizada, setas) e as regras do arcade.
import { abrirJogo } from './base/jogo.mjs';

const { noJogo, testar, fim } = await abrirJogo();

await noJogo(() => {
  window.requestAnimationFrame = () => 0;
  som.ligado = false;
  window.V = PERSONAGENS.findIndex((p) => p.pasta === 'vitor');
  window.nova = (a, b, d) => {
    entrarNoModo('livre', false);
    escolhas.j1.indice = a;
    escolhas.j2.indice = b;
    cenario = CENARIOS[0];
    comecarLuta();
    acabarConversa();
    luta.fase = 'lutando';
    luta.passos = 200;
    luta.j1.x = 512 - d / 2;
    luta.j2.x = 512 + d / 2;
    return luta;
  };
  window.passos = (k) => {
    for (let i = 0; i < k; i++) passo();
  };
  window.ate = (f, m = 600) => {
    for (let i = 0; i < m; i++) {
      if (f()) return i;
      passo();
    }
    return -1;
  };
});
// ---- flex
await testar('primeiro aperto só liga: 10 s, sem quadrado e sem dano', () => {
  const l = nova(V, 2, 300);
  const v = l.j2.vida;
  l.j1.comandos.atacar = 5;
  passos(10);
  const f = l.j1.flex;
  passos(40);
  return (f >= 598 && f <= 600 && l.caixas.length === 0 && l.j2.vida === v) || [f, l.caixas.length];
});
await testar('flex dura 10 s', () => {
  const l = nova(V, 2, 300);
  l.j1.comandos.atacar = 5;
  ate(() => l.j1.flex > 0);
  const k = ate(() => l.j1.flex === 0, 900);
  return (k >= 595 && k <= 605) || k;
});
await testar('segundo aperto solta um quadrado', () => {
  const l = nova(V, 2, 300);
  l.j1.comandos.atacar = 5;
  passos(60);
  l.j1.comandos.atacar = 5;
  passos(20);
  return (l.caixas.length === 1 && l.caixas[0].dono === l.j1) || l.caixas.length;
});
await testar('um quadrado por vez', () => {
  const l = nova(V, 2, 300);
  l.j1.comandos.atacar = 5;
  for (let i = 0; i < 8; i++) {
    passos(45);
    l.j1.comandos.atacar = 5;
  }
  return l.caixas.length === 1 || l.caixas.length;
});
await testar('levar um golpe antes de ligar cancela', () => {
  const l = nova(V, 2, 120);
  l.j1.comandos.atacar = 5;
  passos(3);
  l.j1.sofrer({ tipo: 'soco', golpe: l.j2.ficha.golpes.soco, ultimo: true }, -1);
  passos(60);
  return l.j1.flex === 0 || l.j1.flex;
});
await testar('quadrado fica na arena e some', () => {
  const l = nova(V, 2, 300);
  l.j1.flex = 600;
  l.j2.protecao = 9999;
  l.j1.comandos.atacar = 5;
  passos(15);
  let fora = 0;
  let pulos = 0;
  let vy = 0;
  for (let i = 0; i < 420; i++) {
    const c = l.caixas[0];
    if (c) {
      if (c.x < camera + 61 || c.x > camera + LARGURA - 61 || c.y > CHAO - 61 || c.y < 0) fora++;
      if (c.vy < 0 && vy > 0) pulos++;
      vy = c.vy;
    }
    passo();
  }
  return (fora === 0 && pulos >= 5 && l.caixas.length === 0) || [fora, pulos, l.caixas.length];
});
await testar('quadrado some quando o flex acaba', () => {
  const l = nova(V, 2, 300);
  l.j2.protecao = 9999;
  l.j1.flex = 40;
  l.j1.comandos.atacar = 5;
  passos(15);
  const a = l.caixas.length;
  passos(60);
  return (a === 1 && l.caixas.length === 0) || [a, l.caixas.length];
});
await noJogo(() => {
  window.solta = () => {
    const l = nova(V, 2, 300);
    l.j1.flex = 600;
    const poe = (x, y = CHAO - CAIXA.lado / 2) => {
      l.caixas = [
        {
          classe: '.a',
          cor: '#8a63e0',
          dono: l.j1,
          golpe: l.j1.ficha.golpes.atacar.versoes[1],
          x,
          y,
          vx: 4,
          vy: 0,
          vida: 300,
          espera: 0,
          amassa: 0
        }
      ];
    };
    return { l, v1: l.j1.vida, v2: l.j2.vida, poe };
  };
  window.comDiv = (d) => {
    const l = nova(V, 2, d);
    l.j1.maximo = 300;
    l.j2.constrangido = 300;
    const v = l.j2.vida;
    l.j1.comandos.atacar = 5;
    return { l, v };
  };
});
await testar('quadrado acerta só o inimigo', () => {
  const { l, v1, v2, poe } = solta();
  poe(l.j1.x);
  passos(3);
  const a = l.j1.vida === v1;
  poe(l.j2.x);
  passos(2);
  return (a && v2 - l.j2.vida === l.j1.ficha.golpes.atacar.versoes[1].dano) || [a, v2 - l.j2.vida];
});
await testar('quadrado: defesa segura', () => {
  const { l, v1, v2, poe } = solta();
  l.j2.comandos.defender = true;
  passos(3);
  poe(l.j2.x);
  passos(4);
  return (l.j2.vida === v2 && l.j2.contra > 0) || [v2 - l.j2.vida, l.j2.contra];
});
await testar('quadrado: esquiva passa', () => {
  const { l, v1, v2, poe } = solta();
  l.j2.comandos.esquivar = 5;
  passos(2);
  poe(l.j2.x);
  passos(6);
  return l.j2.vida === v2;
});
await testar('quadrado no chão: pulo passa', () => {
  const { l, v1, v2, poe } = solta();
  l.j2.comandos.pular = 5;
  passos(18);
  poe(l.j2.x);
  l.caixas[0].vx = 0;
  passos(1);
  return (l.j2.vida === v2 && l.j2.y < CHAO - 124) || [l.j2.y];
});
await testar('quadrado empurra para o lado em que vai', () => {
  const { l, v1, v2, poe } = solta();
  poe(l.j2.x, CHAO - CAIXA.lado / 2 - 30);
  l.caixas[0].vx = -5;
  passos(1);
  const e = l.j2.vx;
  return e < 0 || e;
});
await testar('quadrado não mexe no golpe do vitor', () => {
  const { l, v1, v2, poe } = solta();
  l.j1.comandos.chute = 5;
  passos(3);
  poe(l.j2.x);
  passos(2);
  return (
    (v2 - l.j2.vida === l.j1.ficha.golpes.atacar.versoes[1].dano &&
      !l.j1.jaAcertou &&
      !l.j1.podeEmendar &&
      l.j1.acertos === 0) || [v2 - l.j2.vida, l.j1.jaAcertou, l.j1.podeEmendar, l.j1.acertos]
  );
});
await testar('quadrado enche a barra dos dois', () => {
  const { l, v1, v2, poe } = solta();
  poe(l.j2.x);
  passos(2);
  return (l.j1.energia > 5 && l.j2.energia >= 7) || [l.j1.energia, l.j2.energia];
});
await testar('quadrado não acerta quem está caído ou protegido', () => {
  const { l, v1, v2, poe } = solta();
  l.j2.protecao = 30;
  poe(l.j2.x);
  passos(5);
  return l.j2.vida === v2;
});
await testar('quadrado não bate depois do fim', () => {
  const { l, v1, v2, poe } = solta();
  l.fase = 'acabou';
  l.fim = l.passos;
  poe(l.j2.x);
  passos(5);
  return l.j2.vida === v2;
});
await testar('nocaute pelo quadrado', () => {
  const { l, v1, v2, poe } = solta();
  l.j2.vida = 3;
  poe(l.j2.x);
  passos(30);
  return (!l.j2.vivo && l.fase === 'acabou' && l.j1.venceu) || [l.j2.vida, l.fase];
});
await testar('defender o quadrado e responder não trava nada', () => {
  const { l, v1, v2, poe } = solta();
  l.j2.comandos.defender = true;
  passos(3);
  poe(l.j2.x);
  passos(3);
  l.j2.comandos.defender = false;
  l.j2.comandos.soco = 8;
  passos(60);
  return l.j2.livre && l.j2.noChao;
});
await testar('contra-ataque com o próprio liga na hora', () => {
  const l = nova(V, 2, 120);
  l.j1.comandos.defender = true;
  passos(3);
  l.j2.comandos.soco = 5;
  ate(() => l.j1.contra > 0, 60);
  l.j1.comandos.defender = false;
  const x = l.j1.x;
  l.j1.comandos.atacar = 8;
  passos(12);
  return l.j1.flex > 0 || [l.j1.flex, l.j1.acao];
});
// ---- giro
await testar('giro acerta e joga longe', () => {
  const l = nova(V, 2, 130);
  const v = l.j2.vida;
  l.j1.comandos.forte = 5;
  ate(() => l.j2.vida < v, 60);
  const vx = l.j2.vx;
  return (
    (v - l.j2.vida === 18 && vx === 19 && $('golpe1').textContent === 'Spinning back kick') || [
      v - l.j2.vida,
      vx,
      $('golpe1').textContent
    ]
  );
});
await testar('giro quebra a defesa', () => {
  const l = nova(V, 2, 130);
  l.j2.comandos.defender = true;
  passos(3);
  l.j1.comandos.forte = 5;
  return ate(() => l.j2.tonto, 60) > 0;
});
// ---- Mr. Css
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
// ---- constrangido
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
// ---- div centralizada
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
// ---- vitória e fim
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
// ---- arcade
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
