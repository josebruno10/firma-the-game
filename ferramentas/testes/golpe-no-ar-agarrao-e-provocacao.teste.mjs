// Golpe no ar, agarrão e provocação.
import { abrirJogo } from './base/jogo.mjs';

const { noJogo, testar, conferir, fim } = await abrirJogo();

await noJogo(() => {
  window.requestAnimationFrame = () => 0;
  som.ligado = false;
  window.nova = (a, b, d) => {
    contraComputador = false;
    modo = 'livre';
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
  window.passos = (n) => {
    for (let i = 0; i < n; i++) passo();
  };
  window.ate = (c, m = 200) => {
    for (let i = 0; i < m; i++) {
      if (c()) return i;
      passo();
    }
    return -1;
  };
  window.N = PERSONAGENS.length;
  window.idx = (p) => PERSONAGENS.findIndex((x) => x.pasta === p);
  window.perto = (l) => espacoEntre(l.j1, l.j2) + 20;
  window.chuta = (i, j, g = 'chute', def = false) => {
    const l = nova(i, j, 190);
    l.j2.x = 300 + ((l.j1.velocidade * l.j1.pulo * 2) / GRAVIDADE) * 0.95;
    l.j2.comandos.defender = def;
    l.j1.comandos.pular = 5;
    l.j1.comandos.direita = true;
    passos(1);
    ate(() => l.j1.vy > 2 && l.j2.x - l.j1.x < 130, 60);
    l.j1.comandos[g] = 4;
    return l;
  };
});
// ---- golpe no ar
await testar('voadora acerta, com todos e em todos', () => {
  const r = [];
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      const l = chuta(i, j);
      const v = l.j2.vida;
      passos(2);
      const a = l.j1.acao;
      ate(() => l.j1.noChao, 60);
      const d = v - l.j2.vida;
      const e = Math.max(1, Math.round(PERSONAGENS[i].golpes.voadora.dano * (PERSONAGENS[j].fraqueza ?? 1)));      // no Lucas, chute dói mais
      if (a !== 'voadora' || d !== e) r.push([PERSONAGENS[i].pasta, PERSONAGENS[j].pasta, a, d, e]);
    }
  return r.length === 0 || r.slice(0, 8);
});
await testar('soco no ar também vira voadora e o próprio continua o mesmo', () => {
  const a = chuta(0, 1, 'soco');
  passos(1);
  const b = chuta(0, 1, 'atacar');
  passos(1);
  return (a.j1.acao === 'voadora' && b.j1.acao === 'atacar') || [a.j1.acao, b.j1.acao];
});
await testar('um por pulo', () => {
  const l = chuta(3, 1);
  const v = l.j2.vida;
  for (let i = 0; i < 40 && !l.j1.noChao; i++) {
    l.j1.comandos.chute = l.j1.comandos.soco = 5;
    passo();
  }
  return v - l.j2.vida === Math.round(l.j1.ficha.golpes.voadora.dano) || v - l.j2.vida;
});
await testar('cai, amortece e fica livre', () => {
  const l = nova(1, 2, 400);
  l.j1.comandos.pular = 5;
  passos(20);
  l.j1.comandos.chute = 5;
  passos(2);
  const a = ate(() => l.j1.noChao, 60);
  const q = l.j1.quadro;
  const b = ate(() => l.j1.livre, 40);
  return (q === 3 && b >= 5 && b <= 12) || [a, q, b];
});
await testar('segura o chute até cair', () => {
  const l = nova(1, 2, 400);
  l.j1.comandos.pular = 5;
  passos(12);
  l.j1.comandos.chute = 5;
  passos(16);
  return (l.j1.acao === 'voadora' && l.j1.quadro === 2 && !l.j1.noChao) || [l.j1.acao, l.j1.quadro];
});
await testar('emenda no chão', () => {
  const r = [];
  for (let i = 0; i < N; i++) {
    const l = chuta(i, 1);
    l.j1.comandos.direita = false;
    for (let k = 0; k < 50; k++) {
      if (l.j1.noChao || l.j1.y > CHAO - 30) l.j1.comandos.soco = 4;
      passo();
    }
    r.push(Math.max(l.combos[0].golpes, l.j2.apanhou));
  }
  return r.every((x) => x >= 2) || r;
});
await testar('defesa segura a voadora e abre o contra-ataque', () => {
  const l = chuta(0, 1, 'chute', true);
  const v = l.j2.vida;
  ate(() => l.j2.contra > 0, 60);
  return (l.j2.vida === v && l.j2.chance === 'defesa') || [v - l.j2.vida, l.j2.contra];
});
await testar('esquiva na hora desvia da voadora', () => {
  let d = 0;
  for (let q = 0; q < 30; q++) {
    const l = chuta(0, 1);
    const v = l.j2.vida;
    passos(q);
    l.j2.comandos.esquivar = 2;
    passos(1);
    if (ate(() => l.j2.chance === 'esquiva' && l.j2.contra > 0, 40) >= 0 && l.j2.vida === v) d++;
  }
  return d >= 4 || d;
});
await testar('voadora não pega quem está abaixado longe do chão', () => {
  const l = nova(0, 1, 100);
  l.j2.comandos.abaixar = true;
  l.j1.comandos.pular = 5;
  passos(16);
  l.j1.comandos.chute = 5;
  passos(6);
  return l.j2.vida === l.j2.vidaCheia || l.j1.y;
});
// ---- agarrão
await testar('agarra quem defende: todas as duplas, nos dois modos', () => {
  const r = [];
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++)
      for (const m of [0, 1]) {
        const l = nova(i, j, 300);
        if (m) {
          l.j1.trocarDeModo();
          l.j2.trocarDeModo();
        }
        l.j2.x = 300 + perto(l);
        l.j2.comandos.defender = true;
        passos(2);
        const v = l.j2.vida;
        l.j1.comandos.agarrar = 5;
        const a = ate(() => l.agarrao !== null, 20);
        const b = ate(() => l.j2.vida < v, 80);
        const e = Math.max(1, Math.round(l.j1.ficha.golpes.agarrar.dano * (l.j2.ficha.resiste ?? 1)));      // o gigachad absorve
        l.j2.comandos.defender = false;
        const x = l.j2.x;
        const c = ate(() => l.j1.livre && l.j2.livre && l.j2.noChao, 260);
        if (
          a < 0 ||
          b < 0 ||
          c < 0 ||
          v - l.j2.vida !== e ||
          l.j2.preso ||
          l.j1.agarrando ||
          l.j2.x <= l.j1.x ||
          l.j2.x - 300 < 200
        )
          r.push([PERSONAGENS[i].pasta, PERSONAGENS[j].pasta, m, a, b, c, v - l.j2.vida, e, l.j2.x]);
      }
  return r.length === 0 || r.slice(0, 6);
});
await testar('de longe erra e fica parado', () => {
  const l = nova(1, 2, 200);
  l.j1.comandos.agarrar = 5;
  passos(12);
  const a = l.agarrao === null && l.j1.acao === 'agarrar';
  let k = 0;
  while (!l.j1.livre && k++ < 90) passo();
  return (a && k >= 16 && k <= 40) || [a, k];
});
// o que o outro está fazendo quando o agarrão chega, e que livra ele
await noJogo(() => {
  window.LIVRES = {
    pulando(l) {
      l.j2.comandos.pular = 5;
      passos(3);
    },
    esquivando(l) {
      l.j2.comandos.esquivar = 5;
      l.j2.vx = 0;
      passos(1);
      l.j2.vx = 0;
    },
    apanhando: (l) => l.j2.mudarAcao('dano', true),
    'preso na defesa'(l) {
      l.j2.comandos.defender = true;
      passos(1);
      l.j2.travado = 20;
    },
    protegido(l) {
      l.j2.protecao = 60;
    },
    deitado: (l) => l.j2.deitar(1, 0)
  };
});
for (const como of ['pulando', 'esquivando', 'apanhando', 'preso na defesa', 'protegido', 'deitado'])
  await testar(
    `não pega quem está ${como}`,
    (como) => {
      const l = nova(1, 2, 90);
      LIVRES[como](l);
      l.j2.x = 300 + 90;
      l.j1.comandos.agarrar = 5;
      passos(9);
      return (l.agarrao === null && l.j2.vida === l.j2.vidaCheia) || [l.j2.acao, l.j2.y];
    },
    como
  );
await testar('soco ganha do agarrão se sair junto', () => {
  const l = nova(1, 2, 100);
  l.j1.comandos.agarrar = 5;
  l.j2.comandos.soco = 5;
  passos(14);
  return (l.agarrao === null && l.j1.vida < l.j1.vidaCheia) || [l.agarrao !== null, l.j1.vida];
});
await testar('escapa em qualquer momento da janela e não depois', () => {
  const r = [];
  for (let q = 1; q < 34; q++) {
    const l = nova(1, 2, 95);
    const v = l.j2.vida;
    l.j1.comandos.agarrar = 5;
    ate(() => l.agarrao !== null, 20);
    for (let k = 1; k < q && l.agarrao; ) {
      if (l.congelar <= 0) k++;
      passo();
    }
    l.j2.comandos.agarrar = 2;
    passos(1);
    if (l.congelar > 0 && l.agarrao) {
      l.j2.comandos.agarrar = 2;
      passos(8);
    }
    const esc = l.agarrao === null && l.j2.vida === v;
    passos(120);
    r.push(esc && l.j2.vida === v && l.j1.livre && l.j2.livre ? 'E' : 'x');
  }
  const s = r.join('');
  return /^E{18,24}x+$/.test(s) || s;
});
await testar('escapou: os dois se afastam e ninguém perde vida', () => {
  const l = nova(1, 2, 95);
  l.j1.comandos.agarrar = 5;
  ate(() => l.agarrao !== null, 20);
  passos(8);
  l.j2.comandos.agarrar = 5;
  passos(3);
  const g = $('golpe2').textContent;
  passos(50);
  return (
    (g === 'Escapou!' && l.j1.vida === l.j1.vidaCheia && l.j2.vida === l.j2.vidaCheia && l.j2.x - l.j1.x > 150) || [
      g,
      l.j2.x - l.j1.x
    ]
  );
});
await testar('os dois juntos: escapam', () => {
  const l = nova(1, 2, 95);
  l.j1.comandos.agarrar = l.j2.comandos.agarrar = 5;
  passos(8);
  return (
    (l.agarrao === null && l.j1.acao === 'dano' && l.j2.acao === 'dano' && l.j1.vida === l.j1.vidaCheia) || [l.j1.acao, l.j2.acao]
  );
});
await testar('joga para trás', () => {
  const r = [];
  for (let i = 0; i < N; i++) {
    const l = nova(i, 2, 95);
    l.j1.x = 500;
    l.j2.x = 500 + perto(l);
    l.j1.comandos.agarrar = 5;
    ate(() => l.agarrao !== null, 20);
    l.j1.comandos.esquerda = true;
    ate(() => l.agarrao === null, 90);
    l.j1.comandos.esquerda = false;
    const lado = l.j1.lado;
    ate(() => l.j2.livre, 200);
    if (l.j2.x >= l.j1.x || lado !== -1) r.push([i, l.j1.x, l.j2.x, lado]);
  }
  return r.length === 0 || r;
});
await testar('na parede, para os dois lados', () => {
  const r = [];
  for (const X of [60, LARGURA - 60 - 0])
    for (const tecla of ['', 'esquerda', 'direita']) {
      const l = nova(1, 2, 95);
      const s = X < 500 ? 1 : -1;
      l.j1.x = limitarX(X - s * 999);
      l.j2.x = l.j1.x + s * 80;
      passos(1);
      l.j1.comandos.agarrar = 5;
      const a = ate(() => l.agarrao !== null, 20);
      if (tecla) l.j1.comandos[tecla] = true;
      ate(() => l.agarrao === null, 90);
      l.j1.comandos.esquerda = l.j1.comandos.direita = false;
      const c = ate(() => l.j2.livre && l.j1.livre, 260);
      const fora = [l.j1.x, l.j2.x].some((x) => x !== limitarX(x) || Number.isNaN(x));
      if (a < 0 || c < 0 || fora) r.push([X, tecla, a, c, l.j1.x, l.j2.x]);
    }
  return r.length === 0 || r;
});
await testar('tempo acaba com o outro na mão', () => {
  const r = [];
  for (const q of [3, 20, 26, 33, 37]) {
    const l = nova(1, 2, 95);
    l.j1.comandos.agarrar = 5;
    ate(() => l.agarrao !== null, 20);
    passos(5);
    passos(q);
    l.tempo = 1;
    passos(110);
    r.push(l.fase === 'acabou' && !l.agarrao && l.j2.preso === null && l.j2.noChao && !l.j1.agarrando && l.j1.acao !== 'agarrar');
  }
  return r.every(Boolean) || r;
});
await testar('nocaute no agarrão', () => {
  const l = nova(1, 2, 95);
  l.j2.vida = 4;
  l.j1.comandos.agarrar = 5;
  ate(() => !l.j2.vivo, 120);
  passos(90);
  return (l.fase === 'acabou' && l.j1.venceu && l.j2.noChao && l.j2.acao === 'derrota') || [l.fase, l.j2.acao];
});
await testar('Ctrl + Z do Zé escapa da queda', () => {
  const l = nova(1, 0, 95);
  l.j2.vida = l.j2.vidaPorBarra + 3;
  passos(60);
  l.j1.comandos.agarrar = 5;
  const a = ate(() => l.j2.voltando, 120);
  passos(150);
  return (a >= 0 && l.j2.livre && l.j2.noChao && l.j2.preso === null && l.j2.barras === 2) || [a, l.j2.acao, l.j2.barras];
});
await testar('perder a barra no agarrão', () => {
  const l = nova(1, 2, 95);
  l.j2.vida = l.j2.vidaPorBarra + 3;
  l.j1.comandos.agarrar = 5;
  ate(() => l.j2.perdeuBarra, 120);
  const g = $('golpe1').textContent;
  passos(200);
  return (g === 'Tirou uma barra!' && l.j2.livre && l.j2.barras === 1) || [g, l.j2.barras];
});
await testar('ninguém atrapalha quem agarra', () => {
  const l = nova(0, idx('vitor'), 200);
  l.j2.flex = 500;
  l.j2.comandos.atacar = 5;
  passos(60);
  l.j1.x = 300;
  l.j2.x = 390;
  for (const c of l.caixas) {
    c.x = 345;
    c.y = 400;
    c.vx = 0;
  }
  l.j1.comandos.agarrar = 5;
  const a = ate(() => l.agarrao !== null, 20);
  const v = l.j1.vida;
  for (let k = 0; k < 30 && l.agarrao; k++) {
    for (const c of l.caixas) {
      c.x = 345;
      c.y = 430;
    }
    passo();
  }
  return a < 0 || l.j1.vida === v || [a, v - l.j1.vida];
});
await testar('agarrar não entra em combo', () => {
  const l = nova(1, 2, 100);
  l.j1.comandos.soco = 5;
  ate(() => l.j1.podeEmendar, 30);
  l.j1.comandos.agarrar = 8;
  passos(3);
  return l.j1.acao === 'soco' || l.j1.acao;
});
await testar('professor com trava também consegue', () => {
  const l = nova(idx('professor'), 2, 95);
  l.j1.comandos.agarrar = 5;
  ate(() => l.agarrao !== null, 20);
  const c = ate(() => l.j1.livre && l.j1.descanso === 0, 300);
  return c > 0 || c;
});
// ---- provocação
await testar('provocar inteiro enche a barra', () => {
  const r = [];
  for (let i = 0; i < N; i++) {
    const l = nova(i, 2, 500);
    l.j1.comandos.provocar = 5;
    passos(1);
    const a = l.j1.acao;
    const k = ate(() => l.j1.acao !== 'provocar', 90);
    const g = TALENTOS[PERSONAGENS[i].talento].energia ?? 1;
    if (a !== 'provocar' || k < 50 || k > 58 || Math.abs(l.j1.energia - 20 * g) > 0.01) r.push([i, a, k, l.j1.energia]);
  }
  return r.length === 0 || r;
});
await testar('apanhou no meio: não ganha', () => {
  const l = nova(1, 2, 110);
  l.j1.comandos.provocar = 5;
  passos(5);
  l.j2.comandos.chute = 5;
  passos(60);
  const g = $('golpe1').textContent;
  return (l.j1.vida < l.j1.vidaCheia && g !== 'Provocou!' && l.j1.energia < 15) || [g, l.j1.energia];
});
await testar('não provoca no ar nem batendo', () => {
  const l = nova(1, 2, 500);
  l.j1.comandos.pular = 5;
  passos(4);
  l.j1.comandos.provocar = 8;
  passos(4);
  const a = l.j1.acao;
  ate(() => l.j1.livre && l.j1.noChao, 80);
  l.j1.comandos.provocar = 0;
  l.j1.comandos.forte = 5;
  passos(3);
  l.j1.comandos.provocar = 8;
  passos(3);
  return (a === 'pular' && l.j1.acao === 'forte') || [a, l.j1.acao];
});
await testar('frase de quem tem frase', () => {
  const r = {};
  for (const p of PERSONAGENS) {
    const l = nova(idx(p.pasta), 2, 500);
    mostrarTela('luta');
    l.j1.comandos.provocar = 5;
    passos(2);
    r[p.pasta] = l.numeros[0]?.texto ?? '';
  }
  return PERSONAGENS.every((p) => VOZES[p.pasta]?.includes('escolha') || r[p.pasta] === (p.falas?.escolha ?? '')) || r;
});
// ---- computador
const taxa = await noJogo(() => {
  const r = [];
  for (let q = 0; q < 4; q++) {
    let e = 0;
    for (let k = 0; k < 150; k++) {
      const l = nova(1, 2, 95);
      contraComputador = true;
      l.computadores = [new Computador(l.j2, DIFICULDADES[q])];
      l.computadores[0].espera = 999;
      l.j1.comandos.agarrar = 5;
      l.j2.comandos = { ...l.j2.comandos };
      ate(() => l.agarrao !== null, 20);
      ate(() => l.agarrao === null, 90);
      if (l.j2.vida === l.j2.vidaCheia) e++;
    }
    r.push(Math.round(e / 1.5));
  }
  return r;
});
conferir('quanto mais difícil, mais o computador escapa do agarrão', taxa[0] < 25 && taxa[3] > 45 && taxa[3] < 85, taxa);
const usa = await noJogo(() => {
  const r = [];
  for (let q = 0; q < 4; q++) {
    let g = 0;
    let v = 0;
    let p = 0;
    for (let k = 0; k < 14; k++) {
      const l = nova(k % N, (k + 1) % N, 400);
      l.computadores = [new Computador(l.j2, DIFICULDADES[q])];
      contraComputador = true;
      let a = null;
      let ac = '';
      for (let s = 0; s < 2400 && l.fase === 'lutando'; s++) {
        l.j1.comandos.defender = true;
        passo();
        if (l.agarrao && !a) g++;
        a = l.agarrao;
        if (l.j2.acao !== ac) {
          ac = l.j2.acao;
          if (ac === 'voadora') v++;
          if (ac === 'provocar') p++;
        }
      }
    }
    r.push([g, v, p]);
  }
  return r;
});
conferir(
  'o computador agarra quem só defende, em todos os níveis',
  usa.every(([agarrou]) => agarrou > 0),
  usa
);

await fim();
