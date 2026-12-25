// Kevyn (Soco 67, punho, Apagão Absoluto) e o Baiano acordado.
import { abrirJogo } from './base/jogo.mjs';

const { noJogo, testar, conferir, fim } = await abrirJogo();

await noJogo(() => {
  window.requestAnimationFrame = () => 0;
  som.ligado = false;
  window.K = 7;
  window.B = 3;
  window.nova = (a, b, d, x = 300) => {
    contraComputador = false;
    escolhas.j1.indice = a;
    escolhas.j2.indice = b;
    cenario = CENARIOS[0];
    comecarLuta();
    acabarConversa();
    luta.computadores = [];
    luta.fase = 'lutando';
    luta.passos = 200;
    $('aviso').textContent = '';
    luta.j1.x = x;
    luta.j2.x = x + d;
    luta.j1.desfaz = luta.j2.desfaz = 0;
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
  window.esp = (l, q = 'j1') => {
    l[q].energia = 100;
    l[q].comandos.especial = 5;
  };
});
// ---- Kevyn
await testar('6 e 7 alternam nos dois socos, acertando ou não', () => {
  const l = nova(K, 0, 500);
  const v = [];
  const solta = (c) => {
    l.j1.comandos[c] = 5;
    const a = l.j1.socos;
    ate(() => l.j1.socos > a, 60);
    v.push(l.numeros.at(-1).texto);
    passos(60);
  };
  ['soco', 'atacar', 'atacar', 'soco', 'soco', 'atacar'].forEach(solta);
  return v.join('') === '676767' || v.join('');
});
await testar('chute e rasteira não contam', () => {
  const l = nova(K, 0, 500);
  l.j1.comandos.chute = 5;
  passos(60);
  l.j1.comandos.abaixar = true;
  l.j1.comandos.chute = 5;
  passos(60);
  return l.j1.socos === 0 && l.numeros.length === 0;
});
await testar('número some e recomeça na outra luta', () => {
  const l = nova(K, 0, 500);
  l.j1.comandos.soco = 5;
  passos(20);
  const a = l.numeros.length;
  passos(60);
  const m = nova(K, 0, 500);
  return a === 1 && l.numeros.length === 0 && m.j1.socos === 0;
});
await testar('os outros não têm número', () =>
  PERSONAGENS.every((p, i) => {
    if (i === K) return true;
    const l = nova(i, 0, 500);
    l.j1.comandos.soco = 5;
    passos(20);
    return l.numeros.length === 0;
  })
);
await testar('soco 67 anda para a frente', () => {
  const l = nova(K, 0, 500);
  const x = l.j1.x;
  l.j1.comandos.atacar = 5;
  passos(40);
  return l.j1.x - x > 25 || l.j1.x - x;
});
await testar('punho quebra a defesa', () => {
  const l = nova(K, 0, 150);
  l.j2.comandos.defender = true;
  passos(3);
  l.j1.comandos.forte = 5;
  return ate(() => l.j2.tonto, 60) > 0;
});
await testar('punho demora: dá tempo de ver', () => {
  const l = nova(K, 0, 150);
  l.j1.comandos.forte = 5;
  const k = ate(() => l.j1.acertos > 0, 60);
  return (k >= 18 && k <= 24) || k;
});
await testar('apagão: escurece, suspende, despenca, escorrega e levanta', () => {
  const l = nova(K, 0, 420);
  const v = l.j2.vida;
  esp(l);
  let maisAlto = 0;
  let esc = 0;
  let x0;
  const k = ate(() => {
    esc = Math.max(esc, l.escuro);
    return l.j2.suspenso > 0;
  });
  const s = l.escuro;
  x0 = l.j2.x;
  let voo = 0;
  let deit = 0;
  for (let i = 0; i < 200; i++) {
    maisAlto = Math.max(maisAlto, CHAO - l.j2.y);
    if (l.j2.suspenso > 0) voo++;
    if (l.j2.deitado > 0) deit++;
    passo();
  }
  return (
    (k > 0 &&
      s >= 0.5 &&
      maisAlto > 90 &&
      deit >= 20 &&
      l.j2.x - x0 > 60 &&
      l.j2.noChao &&
      l.j2.livre &&
      l.escuro === 0 &&
      v - l.j2.vida === 23) || [k, s, maisAlto, voo, deit, l.j2.x - x0, l.j2.acao, l.escuro, v - l.j2.vida]
  );
});
await testar('apagão fica todo preto', () => {
  const l = nova(K, 0, 700);
  esp(l);
  let m = 0;
  ate(() => {
    m = Math.max(m, l.escuro);
    return false;
  }, 150);
  return m === 1 || m;
});
await testar('apagão pega quem abaixa e quem pula', () =>
  ['abaixar', 'pular'].every((c) => {
    const l = nova(K, 0, 420);
    const v = l.j2.vida;
    esp(l);
    for (let i = 0; i < 200; i++) {
      l.j2.comandos[c] = c === 'pular' ? 2 : true;
      passo();
    }
    return l.j2.vida < v;
  })
);
await testar('apagão dá para defender', () => {
  const l = nova(K, 0, 420);
  const v = l.j2.vida;
  l.j2.comandos.defender = true;
  passos(3);
  esp(l);
  let s = 0;
  for (let i = 0; i < 200; i++) {
    s = Math.max(s, l.j2.suspenso);
    passo();
  }
  const d = v - l.j2.vida;
  return (s === 0 && d === 5) || [s, d];
});
await testar('apagão dá para esquivar', () => {
  for (let q = 0; q < 70; q++) {
    const l = nova(K, 0, 420);
    const v = l.j2.vida;
    esp(l);
    let d = false;
    let m = -1;
    for (let k = 0; k < 220; k++) {
      if (l.congelar <= 0 && l.j1.acao === 'especial') m++;
      if (m === q) l.j2.comandos.esquivar = 2;
      passo();
      d ||= l.j2.contra > 0;
    }
    if (d) return l.j2.vida === v;
  }
  return false;
});
await testar('apagão não pega duas vezes', () =>
  PERSONAGENS.every((_, i) => {
    const l = nova(K, i, 300);
    const v = l.j2.vida;
    esp(l);
    passos(260);
    return v - l.j2.vida === 23;
  })
);
await testar('nocaute com apagão termina caído', () => {
  const l = nova(K, 0, 420);
  l.j2.vida = 5;
  esp(l);
  ate(() => l.fase === 'acabou');
  passos(95);
  return (
    (!l.j2.vivo && l.j2.acao === 'derrota' && l.j2.noChao && l.j2.quadro === 5 && l.escuro === 0) || [
      l.j2.acao,
      l.j2.y,
      l.j2.quadro,
      l.escuro
    ]
  );
});
await testar('apagão tirando a barra também derruba', () => {
  const l = nova(K, 0, 420);
  l.j2.vida = l.j2.vidaPorBarra + 4;
  esp(l);
  ate(() => l.j2.suspenso > 0);
  const b = l.j2.barras;
  passos(200);
  return b === 1 && l.j2.vida === l.j2.vidaPorBarra && l.j2.livre;
});
await testar('os dois Kevyns ao mesmo tempo', () => {
  const l = nova(K, K, 420);
  esp(l);
  esp(l, 'j2');
  passos(320);
  return (l.j1.livre && l.j2.livre && l.escuro === 0) || [l.j1.acao, l.j2.acao];
});
await testar('contra a rede do Baiano', () => {
  const l = nova(K, B, 420);
  esp(l);
  passos(260);
  return l.j2.livre && l.j2.noChao;
});
// ---- Baiano acordado
await noJogo(() => {
  window.bravo = (b, d, x) => {
    const l = nova(B, b, d, x);
    l.j1.trocarDeModo();
    return l;
  };
});
await testar('dormindo nada mudou', () => {
  const g = PERSONAGENS[B].golpes;
  return g.atacar.nome === 'Iguaria da Bahia' && g.forte.nome === 'Zzzzz' && g.especial.acorda === true;
});
await testar('fogo acerta 3 vezes de longe', () => {
  const l = bravo(0, 190);
  const v = l.j2.vida;
  l.j1.comandos.atacar = 5;
  let h = 0;
  passos(60);
  return (l.j1.acertos === 3 && v - l.j2.vida >= 8 && v - l.j2.vida <= 13) || [l.j1.acertos, v - l.j2.vida];
});
await testar(
  'fogo: abaixado escapa, defendendo não perde',
  () =>
    ['abaixar', 'defender']
      .map((c) => {
        const l = bravo(0, 200);
        const v = l.j2.vida;
        l.j2.comandos[c] = true;
        passos(3);
        l.j1.comandos.atacar = 5;
        passos(60);
        return v - l.j2.vida;
      })
      .join() === '0,0'
);
await testar('quiabo avança e quebra a defesa', () => {
  const l = bravo(0, 250);
  l.j2.comandos.defender = true;
  passos(3);
  const x = l.j1.x;
  l.j1.comandos.forte = 5;
  const k = ate(() => l.j2.tonto, 60);
  return (k > 0 && l.j1.x - x > 30) || [k, l.j1.x - x];
});
await testar(
  'gigante: agarra, 4 batidas, larga e levanta',
  () =>
    PERSONAGENS.every((_, i) => {
      const l = bravo(i, 150);
      const v = l.j2.vida;
      esp(l);
      const k = ate(() => l.j2.preso);
      if (k < 0) return false;
      let b = 0;
      let frente = 0;
      let tras = 0;
      let de = l.j2.preso.x;
      for (let j = 0; j < 400 && l.j1.segurando; j++) {
        const p = l.j2.preso;
        if (p) {
          if (p.x - l.j1.x > 80) frente++;
          if (p.x - l.j1.x < -80) tras++;
        }
        passo();
      }
      const caido = l.j2.deitado > 0;
      passos(90);
      return (
        frente > 3 &&
        tras > 3 &&
        caido &&
        l.j2.preso === null &&
        l.j2.livre &&
        l.j1.livre &&
        l.j1.acertos === 5 &&
        v - l.j2.vida >= 22 &&
        v - l.j2.vida <= 30
      );
    }) ||
    (() => {
      const l = bravo(0, 150);
      const v = l.j2.vida;
      esp(l);
      passos(260);
      return [l.j1.acertos, v - l.j2.vida, l.j1.acao, l.j2.acao];
    })()
);
await testar('gigante para o outro lado', () => {
  const l = nova(0, B, 150);
  l.j2.trocarDeModo();
  esp(l, 'j2');
  ate(() => l.j1.preso);
  ate(() => !l.j1.preso);
  const d = l.j1.x < l.j2.x;
  passos(90);
  return d && l.j1.livre;
});
await testar('gigante errou: não bate no ar', () => {
  const l = bravo(0, 600);
  esp(l);
  let q = [];
  for (let i = 0; i < 200; i++) {
    if (l.j1.acao === 'especial' && q.at(-1) !== l.j1.quadro) q.push(l.j1.quadro);
    passo();
  }
  return q.join() === '0,1,2,3,4,13,14,15' || q.join();
});
await testar('gigante: defender não adianta, e quem defendeu não fica tonto depois', () => {
  const l = bravo(0, 150);
  const v = l.j2.vida;
  l.j2.comandos.defender = true;
  passos(3);
  const defendia = l.j2.acao === 'defender';
  esp(l);
  const pegou = ate(() => l.j2.preso) >= 0;
  let tonto = false;
  for (let i = 0; i < 200; i++) { passo(); tonto ||= l.j2.tonto; }
  return (defendia && pegou && !tonto && v - l.j2.vida >= 22 && v - l.j2.vida <= 30) || [defendia, pegou, tonto, v - l.j2.vida];
});
await testar('gigante: quem está no ar escapa', () => {
  const l = bravo(0, 150);
  const v = l.j2.vida;
  esp(l);
  ate(() => l.congelar <= 0 && l.j1.quadro === 2);
  l.j2.comandos.pular = 3;
  let pegou = false;
  for (let i = 0; i < 160; i++) { passo(); pegou ||= !!l.j2.preso; }
  return (!pegou && l.j2.vida === v) || [pegou, v - l.j2.vida];
});
await testar('gigante: esquivar na hora salva', () => {
  let desviou = false;
  for (let q = 0; q < 50 && !desviou; q++) {
    const m = bravo(0, 150);
    const w = m.j2.vida;
    esp(m);
    let z = -1;
    for (let i = 0; i < 200; i++) {
      if (m.congelar <= 0 && m.j1.acao === 'especial') z++;
      if (z === q) m.j2.comandos.esquivar = 2;
      passo();
      if (m.j2.contra > 0) desviou = m.j2.vida === w;
    }
  }
  return desviou;
});
await testar('gigante na parede', () =>
  [
    [870, 100],
    [60, 120]
  ].every(([x, d]) => {
    const l = bravo(0, d, x);
    mundo.sobra = 0;
    esp(l);
    passos(40);
    let ok = true;
    ate(() => l.j2.preso);
    for (let i = 0; i < 150; i++) {
      passo();
      ok &&= Number.isFinite(l.j1.x + l.j2.x) && l.j2.x >= 45 && l.j2.x <= 979;
    }
    return ok && l.j2.noChao && l.j1.livre;
  })
);
await testar('gigante no nocaute', () => {
  const l = bravo(0, 150);
  l.j2.vida = 3;
  esp(l);
  ate(() => l.fase === 'acabou');
  passos(99);
  return (!l.j2.vivo && !l.j2.preso && l.j2.quadro === 5 && l.j2.acao === 'derrota') || [l.j2.acao, l.j2.quadro, !!l.j2.preso];
});
await testar('gigante tirando a barra para no fim dela', () => {
  const l = bravo(0, 150);
  l.j2.vida = l.j2.vidaPorBarra + 9;
  esp(l);
  passos(260);
  return (l.j2.vida === l.j2.vidaPorBarra && l.j2.livre && !l.j2.preso) || [l.j2.vida, l.j2.acao];
});
await testar('acordar troca a arte', () => {
  const l = nova(B, 0, 420);
  const a = $('corte1').querySelector('img').src;
  esp(l);
  ate(() => l.j1.ficha.subpasta);
  passo();
  const b = $('corte1').querySelector('img').src;
  return (a.endsWith('/arte.svg') && b.endsWith('/arte-acordado.svg')) || [a, b];
});
await testar('pausa no meio', () => {
  const l = bravo(0, 150);
  esp(l);
  ate(() => l.j2.preso);
  passos(12);
  pausar();
  const a = l.j2.preso.angulo;
  const z = telaAtual();
  mostrarTela('luta');
  passos(1);
  return z === 'pausa' && l.j2.preso !== null;
});
await testar('imagens de todas as skins', () => true);
const r = await noJogo(async () => {
  const r = [];
  const T = async (u, w, h) => {
    const im = new Image();
    im.src = u;
    try {
      await im.decode();
      if (w && (im.width !== w || im.height !== h)) r.push(u + im.width);
    } catch {
      r.push('sem ' + u);
    }
  };
  const e = [];
  for (const f of [PERSONAGENS[K], PERSONAGENS[B], PERSONAGENS[B].acordado])
    for (const s of f.skins) {
      for (const [a, x] of Object.entries(f.acoes))
        if (a !== 'esquivar') e.push(() => T(caminhoDaImagem(f, s.pasta ?? '', a), x.quadros * 256, 160));
      e.push(() => T(['img', f.pasta, s.pasta, f.arte].filter(Boolean).join('/')));
    }
  for (let q = 0; q < e.length; q += 20) await Promise.all(e.slice(q, q + 20).map((x) => x()));
  for (const p of Object.values(PROJETEIS)) if (!p.imagem?.naturalWidth) r.push(p.arquivo);
  return JSON.stringify([e.length, r]);
});
conferir('todas as imagens dos dois, em todas as roupas', r.endsWith('[]]'), r);

await fim();
