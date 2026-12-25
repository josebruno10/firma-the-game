// O Baiano dormindo na rede e acordado.
import { abrirJogo } from './base/jogo.mjs';

const { noJogo, testar, fim } = await abrirJogo();

await noJogo(() => {
  window.requestAnimationFrame = () => 0;
  som.ligado = false;
  window.nova = (a, b, d) => {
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
    luta.j1.x = 300;
    luta.j2.x = 300 + d;
    return luta;
  };
  window.passos = (k) => {
    for (let i = 0; i < k; i++) passo();
  };
});
await noJogo(() => {
  window.golpear = (comando, cada = () => {}) => {
    const l = nova(3, 0, 420);
    const v = l.j2.vida;
    let dormiu = 0;
    let defendeu = false;
    l.j1.comandos[comando] = 5;
    for (let i = 0; i < 80; i++) {
      cada(l, i, dormiu);
      passo();
      dormiu = Math.max(dormiu, l.j2.dormindo ? l.j2.paralisado : 0);
      if (l.j2.travado > 0) defendeu = true;
    }
    return { perdeu: v - l.j2.vida, dormiu, defendeu };
  };
});
await testar('acarajé acerta em pé', () => {
  const { perdeu, dormiu, defendeu } = golpear('atacar');
  return perdeu >= 5 || perdeu;
});
await testar('acarajé: quem abaixa escapa', () => {
  const { perdeu, dormiu, defendeu } = golpear('atacar', (l, i, dormiu) => {
    l.j2.comandos.abaixar = true;
  });
  return perdeu === 0 || perdeu;
});
for (const q of [8, 14, 20, 26, 32])
  await testar(
    'acarajé pega quem pula ' + q,
    (q) => {
      const { perdeu, dormiu, defendeu } = golpear('atacar', (l, i, dormiu) => {
        if (i === q) l.j2.comandos.pular = 5;
      });
      return perdeu > 0 || perdeu;
    },
    q
  );
await testar('acarajé dá para defender', () => {
  const { perdeu, dormiu, defendeu } = golpear('atacar', (l, i, dormiu) => {
    l.j2.comandos.defender = true;
  });
  return (defendeu && perdeu <= 2) || [defendeu, perdeu];
});
await testar('sono faz dormir', () => {
  const { perdeu, dormiu, defendeu } = golpear('forte');
  return (dormiu >= 60 && perdeu > 0) || [dormiu, perdeu];
});
await testar('sono: defender não adianta', () => {
  const { perdeu, dormiu, defendeu } = golpear('forte', (l, i, dormiu) => {
    l.j2.comandos.defender = true;
  });
  return dormiu >= 60 || [dormiu, perdeu];
});
await testar('sono: abaixar não adianta', () => {
  const { perdeu, dormiu, defendeu } = golpear('forte', (l, i, dormiu) => {
    l.j2.comandos.abaixar = true;
  });
  return dormiu >= 60 || [dormiu, perdeu];
});
await testar('sono: esquivar não adianta', () => {
  const { perdeu, dormiu, defendeu } = golpear('forte', (l, i, dormiu) => {
    const perto = l.j1.flecha * 2 > l.j2.x - l.j1.x - 110;
    if (perto && !dormiu) {
      l.j2.comandos.esquerda = true;
      l.j2.comandos.esquivar = 5;
    }
  });
  return dormiu >= 60 || [dormiu, perdeu];
});
await testar('pular na hora escapa do sono', () => {
  const salvos = [];
  for (let q = 14; q <= 44; q += 2)
    if (
      golpear('forte', (l, i) => {
        if (i === q) l.j2.comandos.pular = 5;
      }).perdeu === 0
    )
      salvos.push(q);
  return salvos.length >= 6 || salvos;
});
await testar('sono não pega no meio do combo', () => {
  const l = nova(3, 0, 110);
  l.j2.apanhou = 2;
  l.j2.mudarAcao('dano', true);
  const r = l.j2.sofrer({ tipo: 'forte', golpe: l.j1.ficha.golpes.forte, ultimo: true }, 1);
  return !l.j2.dormindo && l.j2.paralisado === 0;
});
await testar('acorda batendo', () => {
  const l = nova(3, 0, 300);
  l.j1.comandos.forte = 5;
  passos(50);
  const a = l.j2.dormindo && l.j2.congelado;
  l.j2.sofrer({ tipo: 'soco', golpe: l.j1.ficha.golpes.soco, ultimo: true }, 1);
  return (a && !l.j2.congelado) || [a, l.j2.paralisado];
});
await testar('acorda sozinho', () => {
  const l = nova(3, 0, 300);
  l.j1.comandos.forte = 5;
  passos(50);
  let k = 0;
  while (!l.j2.livre && k++ < 300) passo();
  return k < 110 || k;
});
await testar('especial acorda', () => {
  const l = nova(3, 0, 420);
  const f0 = l.j1.ficha;
  const vel = l.j1.velocidade;
  l.j1.energia = 100;
  l.j1.comandos.especial = 5;
  const v = l.j2.vida;
  passos(160);
  return (
    (l.j1.ficha === f0.acordado && l.j1.velocidade > vel * 1.35 && v - l.j2.vida >= 18 && l.j1.acao === 'parado') || [
      l.j1.acao,
      l.j1.velocidade,
      v - l.j2.vida
    ]
  );
});
await testar('acorda mesmo errando', () => {
  const l = nova(3, 0, 420);
  l.j1.energia = 100;
  l.j1.comandos.especial = 5;
  for (let i = 0; i < 160; i++) {
    if (i > 56 && i < 62) l.j2.comandos.esquivar = 5;
    passo();
  }
  return l.j1.ficha.subpasta === 'acordado';
});
await testar('especial dá para defender', () => {
  const l = nova(3, 0, 420);
  l.j1.energia = 100;
  l.j1.comandos.especial = 5;
  const v = l.j2.vida;
  for (let i = 0; i < 160; i++) {
    l.j2.comandos.defender = true;
    passo();
  }
  return (v - l.j2.vida <= 6 && l.j1.ficha.subpasta === 'acordado') || v - l.j2.vida;
});
await testar('bate mais forte acordado', () => {
  const f = PERSONAGENS[3];
  const s = (x) => x.golpes.soco.dano;
  return (s(f) < COMUNS.soco.dano && s(f.acordado) > COMUNS.soco.dano) || [s(f), s(f.acordado)];
});
await testar('gigante acordado', () => {
  const l = nova(3, 0, 150);
  l.j1.trocarDeModo();
  l.j1.energia = 100;
  l.j1.comandos.especial = 5;
  const v = l.j2.vida;
  passos(260);
  return (v - l.j2.vida >= 20 && l.j1.acao === 'parado') || v - l.j2.vida;
});
await testar('revanche volta a dormir', () => {
  const l = nova(3, 0, 420);
  l.j1.trocarDeModo();
  const m = nova(3, 0, 420);
  return m.j1.ficha.subpasta === undefined;
});
await testar('espelho', () => {
  const l = nova(3, 3, 420);
  l.j1.energia = l.j2.energia = 100;
  l.j1.comandos.especial = 5;
  passos(200);
  l.j2.comandos.especial = 5;
  passos(200);
  return l.j1.ficha.subpasta === 'acordado' && l.j2.ficha.subpasta === 'acordado';
});
await testar('imagens', () => {
  const f = PERSONAGENS[3];
  return (
    ([f, f.acordado].every((x) => Object.values(x.acoes).every((a) => a.imagem.naturalWidth / 256 >= a.quadros)) &&
      Object.values(PROJETEIS).every((p) => p.imagem.naturalWidth > 0)) ||
    [f, f.acordado].flatMap((x) =>
      Object.entries(x.acoes)
        .filter(([, a]) => a.imagem.naturalWidth / 256 < a.quadros)
        .map(([k]) => k)
    )
  );
});
await testar('boneco do tutorial da Carol', () => {
  escolhas.j1.indice = 2;
  (entrarNoModo('tutorial'), comecarTutorial());
  const p = luta.j2.ficha.pasta;
  irAoInicio();
  return p !== 'baiano' || p;
});

await fim();
