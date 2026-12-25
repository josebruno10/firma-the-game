// Defesa, contra-ataque, esquiva, counter e as duas barras de vida.
import { abrirJogo } from './base/jogo.mjs';

const { noJogo, testar, conferir, fim } = await abrirJogo();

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
  window.ate = (f, m = 400) => {
    for (let i = 0; i < m; i++) {
      if (f()) return i;
      passo();
    }
    return -1;
  };
  window.passos = (k) => {
    for (let i = 0; i < k; i++) passo();
  };
});
await testar('defesa segura 100% dos rápidos', () =>
  ['soco', 'chute', 'atacar'].every((g) => {
    const l = nova(0, 1, 130);
    const v = l.j2.vida;
    l.j2.comandos.defender = true;
    passos(3);
    l.j1.comandos[g] = 5;
    passos(40);
    return l.j2.vida === v;
  })
);
await testar('rasteira também', () => {
  const l = nova(0, 1, 130);
  const v = l.j2.vida;
  l.j2.comandos.defender = true;
  l.j1.comandos.abaixar = true;
  passos(3);
  l.j1.comandos.chute = 5;
  passos(40);
  return l.j2.vida === v;
});
await testar('do especial passa pouco', () => {
  const l = nova(0, 1, 130);
  const v = l.j2.vida;
  l.j2.comandos.defender = true;
  passos(3);
  l.j1.energia = 100;
  l.j1.comandos.especial = 5;
  passos(140);
  const d = v - l.j2.vida;
  return (d > 0 && d <= 5) || d;
});
await testar('forte quebra e deixa tonto', () => {
  const l = nova(0, 1, 130);
  const v = l.j2.vida;
  l.j2.comandos.defender = true;
  passos(3);
  l.j1.comandos.forte = 5;
  let m = 0;
  let ton = false;
  for (let i = 0; i < 60; i++) {
    passo();
    m = Math.max(m, l.j2.paralisado);
    ton ||= l.j2.tonto;
  }
  return (
    (v - l.j2.vida === Math.round(l.j1.ficha.golpes.forte.dano) &&
      m === 45 &&
      ton &&
      $('golpe1').textContent === 'Quebrou a defesa!') || [v - l.j2.vida, m, ton, $('golpe1').textContent]
  );
});
await testar('forte em quem não defende não deixa tonto', () => {
  const l = nova(0, 1, 130);
  l.j1.comandos.forte = 5;
  let m = 0;
  for (let i = 0; i < 60; i++) {
    passo();
    m = Math.max(m, l.j2.paralisado);
  }
  return m === 0 || m;
});
await testar('tonto acaba sozinho', () => {
  const l = nova(0, 1, 130);
  l.j2.comandos.defender = true;
  passos(3);
  l.j1.comandos.forte = 5;
  ate(() => l.j2.tonto);
  l.j2.comandos.defender = false;
  const k = ate(() => l.j2.livre);
  return (k > 45 && k < 95) || k;
});
await testar('ricochete quebra a defesa e deixa tonto só no fim', () => {
  const l = nova(2, 0, 160);
  l.j2.comandos.defender = true;
  passos(3);
  l.j1.comandos.forte = 5;
  ate(() => l.j1.acertos === 1);
  const a = l.j2.tonto;
  ate(() => l.j1.acertos === 2);
  return (!a && l.j2.tonto && l.j2.paralisado === 45) || [a, l.j2.tonto, l.j2.paralisado];
});
for (const g of ['soco', 'chute', 'atacar'])
  await testar(
    'contra-ataque de ' + g + ' ganha de quem continua batendo',
    (g) =>
      PERSONAGENS.every((_, i) => {
        if (g === 'atacar' && PERSONAGENS[i].golpes.atacar.alcance === 0) return true;
        const l = nova(1, i, 130);
        l.j2.comandos.defender = true;
        passos(3);
        l.j1.comandos.soco = 5;
        if (ate(() => l.j2.travado > 0, 60) < 0) return false;
        const v2 = l.j2.vida;
        const v1 = l.j1.vida;
        passos(3);
        l.j1.comandos.chute = 8;
        l.j2.comandos[g] = 8;
        l.j2.comandos.defender = false;
        passos(45);
        return l.j1.vida < v1 && l.j2.vida === v2;
      }) ||
      PERSONAGENS.map((f, i) => {
        const l = nova(1, i, 130);
        l.j2.comandos.defender = true;
        passos(3);
        l.j1.comandos.soco = 5;
        ate(() => l.j2.travado > 0, 60);
        const v2 = l.j2.vida;
        const v1 = l.j1.vida;
        passos(3);
        l.j1.comandos.chute = 8;
        l.j2.comandos[g] = 8;
        l.j2.comandos.defender = false;
        passos(45);
        return f.pasta + (v1 - l.j1.vida) + '/' + (v2 - l.j2.vida);
      }).join(),
    g
  );
await testar('contra-ataque não sai com o forte', () => {
  const l = nova(1, 0, 130);
  l.j2.comandos.defender = true;
  passos(3);
  l.j1.comandos.soco = 5;
  ate(() => l.j2.travado > 0, 60);
  l.j2.comandos.forte = 8;
  passo();
  return l.j2.acao === 'defender' || l.j2.acao;
});
await testar('sem defender antes não há contra-ataque', () => {
  const l = nova(1, 0, 130);
  l.j2.comandos.soco = 5;
  passos(2);
  return l.j2.resposta === '';
});
await testar('a chance passa', () => {
  const l = nova(1, 0, 130);
  l.j2.comandos.defender = true;
  passos(3);
  l.j1.comandos.soco = 5;
  ate(() => l.j2.contra > 0, 60);
  passos(40);
  return l.j2.contra === 0;
});
await noJogo(() => {
  window.esq = (q, dir = '', bate = '', d = 130) => {
    const l = nova(0, 1, d);
    l.j1.comandos.forte = 5;
    const v = l.j2.vida;
    const w = l.j1.vida;
    let desviou = false;
    let res = '';
    for (let i = 0; i < 110; i++) {
      if (i === q) {
        l.j2.comandos.esquivar = 2;
        if (dir) l.j2.comandos[dir] = true;
      }
      if (i === q + 3 && dir) l.j2.comandos[dir] = false;
      if (l.j2.contra > 0) {
        if (!desviou && bate) l.j2.comandos[bate] = 8;
        desviou = true;
      }
      passo();
      if (l.j2.resposta) res = l.j2.resposta;
    }
    return { desviou, perdeu: v - l.j2.vida, tirou: w - l.j1.vida, res };
  };
});
// D: desviou, x: apanhou, um para cada momento em que dá para apertar a esquiva
const momentos = await noJogo(() =>
  [...Array(34)]
    .map((_, q) => esq(q))
    .map(({ desviou, perdeu }) => (desviou ? 'D' : perdeu ? 'x' : '-'))
    .join('')
);
const janela = momentos.replace(/[^D]/g, '').length;
conferir(
  'a esquiva só vale na hora certa, e tarde demais não adianta',
  janela >= 7 && janela <= 14 && momentos.endsWith('x'),
  momentos
);
await testar('esquiva na hora: não perde vida', () => {
  const q = [...Array(34).keys()].filter((q) => esq(q).desviou);
  return q.every((k) => esq(k).perdeu === 0);
});
await testar(
  'esquivar para cima do outro também vale',
  () => [...Array(34).keys()].filter((q) => esq(q, 'esquerda').desviou).length >= 6
);
for (const g of ['soco', 'chute', 'atacar', 'forte'])
  await testar(
    'counter de ' + g + ' alcanca e bate mais',
    (g) =>
      PERSONAGENS.every((p, i) => {
        const l = nova(0, i, 130);
        l.j1.comandos.forte = 5;
        passos(15);
        l.j2.comandos.esquivar = 2;
        if (ate(() => l.j2.contra > 0, 20) < 0) return false;
        const w = l.j1.vida;
        l.j2.comandos[g] = 8;
        passos(80);
        const base = p.golpes[g];
        return w - l.j1.vida >= Math.floor(base.dano * (base.vezes > 2 ? 3.3 : (base.vezes ?? 1)) * 1.3);
      }) ||
      PERSONAGENS.map((p, i) => {
        const l = nova(0, i, 130);
        l.j1.comandos.forte = 5;
        passos(15);
        l.j2.comandos.esquivar = 2;
        const k = ate(() => l.j2.contra > 0, 20);
        const w = l.j1.vida;
        l.j2.comandos[g] = 8;
        passos(80);
        return p.pasta + k + ':' + (w - l.j1.vida);
      }).join(),
    g
  );
await testar('esquiva à toa tem espera', () => {
  const l = nova(0, 1, 400);
  l.j2.comandos.esquivar = 5;
  passos(20);
  l.j2.comandos.esquivar = 5;
  passos(3);
  const a = l.j2.acao;
  ate(() => l.j2.descansoEsquiva === 0);
  l.j2.comandos.esquivar = 5;
  passos(2);
  return (a !== 'esquivar' && l.j2.acao === 'esquivar') || [a, l.j2.acao];
});
await testar('esquiva do especial inteiro', () =>
  [0, 1, 4, 6, 7].every((i) => {
    for (let q = 0; q < 95; q++) {
      const l = nova(i, 1, 120);
      l.j1.energia = 100;
      l.j1.comandos.especial = 5;
      const v = l.j2.vida;
      let d = false;
      for (let k = 0; k < 200; k++) {
        if (l.j1.acao === 'especial' && l.congelar <= 0 && l.j1.quadro * l.j1.ficha.acoes.especial.ritmo + l.j1.contador === q)
          l.j2.comandos.esquivar = 2;
        passo();
        d ||= l.j2.contra > 0;
      }
      if (d) return l.j2.vida === v;
    }
    return false;
  })
);
await testar('duas barras: o golpe para no fim da primeira', () => {
  const l = nova(0, 1, 130);
  const b = l.j2.vidaPorBarra;
  l.j2.vida = b + 5;
  l.j1.comandos.forte = 5;
  ate(() => l.j1.acertos === 1);
  atualizarPlacar();
  return (
    (l.j2.vida === b &&
      l.j2.barras === 1 &&
      l.j2.perdeuBarra &&
      $('vida2').parentElement.dataset.barras === '1' &&
      $('vida2').style.transform === 'scaleX(1)' &&
      $('golpe1').textContent === 'Tirou uma barra!') || [
      l.j2.vida,
      b,
      l.j2.barras,
      $('vida2').style.transform,
      $('golpe1').textContent
    ]
  );
});
await testar('perder a barra protege', () => {
  const l = nova(0, 1, 130);
  const b = l.j2.vidaPorBarra;
  l.j2.vida = b + 5;
  l.j1.comandos.chute = 5;
  ate(() => l.j1.acertos === 1);
  const v = l.j2.vida;
  for (let i = 0; i < 70; i++) {
    l.j1.comandos.soco = 5;
    l.j1.comandos.direita = true;
    passo();
  }
  return l.j2.vida === v || v - l.j2.vida;
});
await testar('acaba só na segunda barra', () => {
  const l = nova(0, 1, 130);
  l.j2.vida = 3;
  l.j1.comandos.soco = 5;
  passos(30);
  return !l.j2.vivo && l.fase === 'acabou';
});
await testar('roubo de vida não devolve barra', () => {
  const l = nova(6, 0, 130);
  l.j1.vida = l.j1.vidaPorBarra - 1;
  l.j1.absorver(100);
  return l.j1.vida === l.j1.vidaPorBarra || l.j1.vida;
});
await testar('todas as vidas são inteiras', () =>
  PERSONAGENS.every((_, i) => {
    const l = nova(i, 0);
    return Number.isInteger(l.j1.vidaPorBarra) && l.j1.barras === 2 && l.tempo === 7200;
  })
);

await fim();
