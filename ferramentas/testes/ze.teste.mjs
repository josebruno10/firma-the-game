// Zé: rosas, Claude, resuma!, a Chama de Rosas, o Bug, a Declaração e as pétalas no chão.
import { abrirJogo } from './base/jogo.mjs';

const { noJogo, testar, fim } = await abrirJogo();

await noJogo(() => {
  window.requestAnimationFrame = () => 0;
  som.ligado = false;
  window.passos = (k) => {
    for (let i = 0; i < k; i++) passo();
  };
  window.nova = (a, b, d = 200) => {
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
    luta.j1.x = 512 - d / 2;
    luta.j2.x = 512 + d / 2;
    return luta;
  };
});
await testar('imagens', () => {
  const f = PERSONAGENS[0];
  return (
    ([f, f.acordado].every((x) => Object.values(x.acoes).every((a) => a.imagem.naturalWidth / 256 === a.quadros)) &&
      [...Object.values(PROJETEIS), ...Object.values(JANELAS)].every((p) => p.imagem.naturalWidth % p.quadros === 0)) ||
    [f, f.acordado].map((x) =>
      Object.entries(x.acoes)
        .filter(([k, a]) => a.imagem.naturalWidth / 256 !== a.quadros)
        .map((e) => e[0])
    )
  );
});
await testar('bem e mal alternam', () => {
  const l = nova(0, 2, 150);
  const v = [];
  for (let k = 0; k < 4; k++) {
    l.j2.x = l.j1.x + 150;
    l.j2.protecao = 0;
    l.j2.apanhou = 0;
    l.j2.mudarAcao('parado');
    l.j1.vida = 200;
    const a = l.j2.vida;
    l.j1.comandos.atacar = 5;
    passos(60);
    v.push([a - l.j2.vida, l.j1.vida - 200]);
  }
  return (
    (v[0][0] !== v[1][0] && v[0][0] === v[2][0] && v[1][0] === v[3][0] && v.some((x) => x[1] > 0) && v.some((x) => x[1] === 0)) ||
    v
  );
});
await testar('soco não muda a vez', () => {
  const l = nova(0, 2, 600);
  l.j1.comandos.atacar = 5;
  passos(3);
  const a = l.j1.golpe.nome;
  passos(60);
  l.j1.comandos.soco = 5;
  passos(50);
  l.j1.comandos.chute = 5;
  passos(50);
  l.j1.comandos.atacar = 5;
  passos(3);
  return (a !== l.j1.golpe.nome && l.j1.golpe.nome.includes('me quer')) || [a, l.j1.golpe?.nome];
});
await testar('corte no lugar do soco', () => {
  const r = [];
  for (const m of [0, 1])
    for (const d of [150, 190, 215]) {
      const l = nova(0, 2, d);
      if (m) l.j1.trocarDeModo();
      const v = l.j2.vida;
      l.j1.comandos.soco = 5;
      passos(40);
      r.push(v - l.j2.vida);
    }
  const l = nova(0, 2, 150);
  const v = l.j2.vida;
  for (let i = 0; i < 40; i++) {
    l.j2.comandos.abaixar = true;
    if (i === 8) l.j1.comandos.soco = 5;
    passo();
  }
  return (r[0] > 0 && r[1] > 0 && r[2] === 0 && r[3] > 0 && r[4] > 0 && r[5] === 0 && v === l.j2.vida) || [r, v - l.j2.vida];
});
await testar('corte emenda no combo', () => {
  const l = nova(0, 2, 140);
  let mx = 0;
  for (let i = 0; i < 140; i++) {
    if (i === 0 || (l.j1.podeEmendar && l.j1.leves < 3)) l.j1.comandos.soco = 5;
    passo();
    mx = Math.max(mx, l.j2.apanhou);
  }
  return mx === 3 || mx;
});
await testar('cura não passa da barra', () => {
  const l = nova(0, 2, 150);
  l.j1.vida = 139;
  for (let k = 0; k < 2; k++) {
    l.j2.x = l.j1.x + 150;
    l.j2.protecao = 0;
    l.j1.comandos.atacar = 5;
    passos(60);
  }
  return l.j1.vida === 140 || l.j1.vida;
});
await testar('cura nada se defendeu', () => {
  const l = nova(0, 2, 150);
  l.j1.vida = 200;
  for (let k = 0; k < 4; k++) {
    for (let i = 0; i < 60; i++) {
      l.j2.x = l.j1.x + 150;
      l.j2.comandos.defender = true;
      l.j1.comandos.atacar = i < 3 ? 3 : 0;
      passo();
    }
  }
  return (l.j1.vida === 200 && petalasDe(l.j1).length === 0) || l.j1.vida;
});
await testar('push joga longe', () => {
  const l = nova(0, 2, 300);
  const d = l.j2.x - l.j1.x;
  const v = l.j2.vida;
  l.j1.comandos.forte = 5;
  passos(110);
  return (l.j2.x - l.j1.x > d + 110 && v - l.j2.vida >= 11) || [l.j2.x - l.j1.x, v - l.j2.vida];
});
await testar('push quebra defesa', () => {
  const l = nova(0, 2, 260);
  const v = l.j2.vida;
  l.j1.comandos.forte = 5;
  let to = false;
  for (let i = 0; i < 60; i++) {
    l.j2.comandos.defender = true;
    passo();
    to ||= l.j2.tonto;
  }
  return to && v - l.j2.vida > 5;
});
await testar('resuma acende', () => {
  const l = nova(0, 2, 420);
  const v = l.j2.vida;
  l.j1.energia = 100;
  l.j1.comandos.especial = 5;
  passos(230);
  return (
    (l.j1.ficha.subpasta === 'chama' && v - l.j2.vida >= 16 && l.j1.livre) || [l.j1.ficha.subpasta, v - l.j2.vida, l.j1.acao]
  );
});
await testar('resuma acende mesmo defendido', () => {
  const l = nova(0, 2, 420);
  const v = l.j2.vida;
  l.j1.energia = 100;
  l.j1.comandos.especial = 5;
  for (let i = 0; i < 230; i++) {
    l.j2.comandos.defender = true;
    passo();
  }
  return l.j1.ficha.subpasta === 'chama' && v - l.j2.vida <= 6;
});
await testar('declaração corta e apaga', () => {
  const l = nova(0, 2, 360);
  l.j1.trocarDeModo();
  l.j1.energia = 100;
  l.j1.comandos.especial = 5;
  const v = l.j2.vida;
  const x2 = l.j2.x;
  let passou = false;
  for (let i = 0; i < 260; i++) {
    passo();
    passou ||= l.j1.x > l.j2.x + 60;
  }
  return (
    (passou && v - l.j2.vida >= 20 && !l.j1.ficha.subpasta && !l.corte) || [passou, v - l.j2.vida, l.j1.ficha.subpasta, l.corte]
  );
});
await testar('declaração colhe', () => {
  const r = [];
  for (const q of [0, 60]) {
    const l = nova(0, 2, 360);
    l.j1.trocarDeModo();
    soltarPetalas(l.j1, 500, 400, q);
    l.j1.energia = 100;
    l.j1.comandos.especial = 5;
    const v = l.j2.vida;
    passos(200);
    r.push(v - l.j2.vida, petalasDe(l.j1).length - 0);
  }
  return (r[2] >= r[0] * 1.25 && r[3] <= 7) || r;
});
await testar('declaração erra longe', () => {
  const l = nova(0, 2, 860);
  l.j1.trocarDeModo();
  l.j1.energia = 100;
  l.j1.comandos.especial = 5;
  const v = l.j2.vida;
  passos(200);
  return v === l.j2.vida && !l.j1.ficha.subpasta && !l.corte;
});
await testar('declaração dá para esquivar', () => {
  let e = 0;
  for (let q = 0; q < 40; q += 2) {
    const l = nova(0, 2, 300);
    l.j1.trocarDeModo();
    l.j1.energia = 100;
    l.j1.comandos.especial = 5;
    passos(56);
    const v = l.j2.vida;
    for (let i = 0; i < 150; i++) {
      if (i === q) l.j2.comandos.esquivar = 5;
      passo();
    }
    e += v === l.j2.vida;
  }
  return e >= 3 || e;
});
await testar('nocaute espera o corte', () => {
  const l = nova(0, 2, 360);
  l.j1.trocarDeModo();
  l.j2.vida = 5;
  l.j1.energia = 100;
  l.j1.comandos.especial = 5;
  let k = 0;
  while (!l.corte && k++ < 200) passo();
  const a = l.fase;
  passos(45);
  return (a === 'lutando' && l.fase === 'acabou' && !l.corte) || [a, l.fase, k];
});
await testar('bug troca controles', () => {
  const l = nova(0, 2, 300);
  l.j1.trocarDeModo();
  l.j1.comandos.forte = 5;
  let k = 0;
  while (!l.j2.trocado && k++ < 120) passo();
  let i = 0;
  while (!l.j2.livre && i++ < 100) passo();
  const x = l.j2.x;
  for (let q = 0; q < 15; q++) {
    l.j2.comandos.direita = true;
    passo();
  }
  const foi = l.j2.x < x;
  l.j2.comandos.direita = false;
  passos(150);
  const y = l.j2.x;
  for (let q = 0; q < 15; q++) {
    l.j2.comandos.direita = true;
    passo();
  }
  return (foi && l.j2.x > y && !l.j2.trocado) || [foi, k, i, l.j2.trocado];
});
await testar('bug: quem pula escapa', () => {
  let e = 0;
  for (let q = 0; q < 50; q += 2) {
    const l = nova(0, 2, 360);
    l.j1.trocarDeModo();
    l.j1.comandos.forte = 5;
    for (let i = 0; i < 110; i++) {
      if (i === q) l.j2.comandos.pular = 5;
      passo();
    }
    e += l.j2.trocado === 0 && l.j2.vida === l.j2.vidaCheia;
  }
  return e >= 6 || e;
});
await testar('chão cheio', () => {
  const l = nova(0, 2, 400);
  soltarPetalas(l.j1, 512, 300, 30);
  passos(120);
  const a = l.j2.lento;
  soltarPetalas(l.j1, 512, 300, 45);
  passos(2);
  const b = l.j2.lento && l.j1.florido && !l.j1.lento;
  l.j2.comandos.direita = true;
  passos(2);
  const v = l.j2.vx;
  const e0 = l.j1.energia;
  l.j1.ganharEnergia(10);
  const e = l.j1.energia - e0;
  l.petalas = [];
  passos(2);
  return (!a && b && Math.abs(v - l.j2.velocidade * 0.75) < 0.01 && Math.abs(e - 14) < 0.01 && !l.j2.lento) || [a, b, v, e];
});
await testar('ctrl z', () => {
  const l = nova(0, 2, 400);
  for (let i = 0; i < 150; i++) {
    l.j1.comandos.direita = i % 60 < 30;
    l.j1.comandos.esquerda = i % 60 >= 30;
    passo();
  }
  l.j1.comandos.direita = l.j1.comandos.esquerda = false;
  l.j1.vida = 145;
  const g = l.j2.ficha.golpes.forte;
  l.j2.x = l.j1.x + 100;
  aplicarGolpe(l.j2, l.j1, { tipo: 'forte', golpe: g, area: l.j1.corpo, ultimo: true, forca: 1 });
  const v = l.j1.vida;
  const vo = l.j1.voltando;
  passos(80);
  const b = l.j1.barras;
  l.j1.vida = 142;
  l.j1.protecao = 0;
  aplicarGolpe(l.j2, l.j1, { tipo: 'forte', golpe: g, area: l.j1.corpo, ultimo: true, forca: 1 });
  return (
    (vo && v === 151 && b === 2 && !l.j1.voltando && l.j1.barras === 1 && l.j1.vida === 140) || [
      vo,
      v,
      b,
      l.j1.voltando,
      l.j1.barras,
      l.j1.vida
    ]
  );
});
await testar('ctrl z escapa do gigante', () => {
  const l = nova(3, 0, 150);
  l.j1.trocarDeModo();
  passos(100);
  l.j2.x = l.j1.x + 130;
  l.j2.vida = 143;
  l.j1.energia = 100;
  l.j1.comandos.especial = 5;
  let vo = false;
  for (let i = 0; i < 300; i++) {
    passo();
    vo ||= l.j2.voltando;
  }
  return (vo && !l.j2.preso && !l.j1.segurando && l.j2.livre) || [vo, l.j2.preso, l.j1.segurando, l.j2.acao];
});
await testar('ctrl z no ar e no especial de todos', () => {
  for (let q = 1; q < PERSONAGENS.length; q++)
    for (const m of [0, 1]) {
      const l = nova(q, 0, 180);
      if (m) {
        if (!l.j1.ficha.acordado) continue;
        l.j1.trocarDeModo();
      }
      passos(60);
      l.j2.vida = 141;
      l.j1.energia = 100;
      l.j1.comandos.especial = 5;
      passos(420);
      if (!l.j2.livre || l.j2.voltando || l.j2.y !== CHAO) return [q, m, l.j2.acao, l.j2.y];
    }
  return true;
});
await testar('os outros não têm Ctrl + Z', () => {
  const l = nova(2, 0, 150);
  l.j1.vida = 141;
  l.j1.sofrer({ tipo: 'forte', golpe: l.j2.ficha.golpes.forte, ultimo: true }, 1);
  return l.j1.barras === 1 && !l.j1.voltando;
});
await testar('espelho Zé x Zé', () => {
  const l = nova(0, 0, 300);
  soltarPetalas(l.j1, 500, 300, 70);
  soltarPetalas(l.j2, 500, 300, 70);
  passos(5);
  const a = l.j1.lento && l.j2.lento;
  for (let k = 0; k < 4; k++) {
    l.j1.energia = l.j2.energia = 100;
    l.j1.comandos.especial = 5;
    passos(250);
    l.j2.comandos.especial = 5;
    passos(250);
  }
  return (a && l.fase === 'lutando') || [a, l.fase];
});
await testar('vitória e 404', () => {
  const l = nova(0, 0, 150);
  l.j2.vida = 3;
  l.j2.desfaz = 0;
  l.j1.comandos.soco = 5;
  passos(20);
  const q = l.janelas.map((j) => j.nome);
  passos(80);
  return (q.includes('erro') && l.j1.acao === 'vitoria') || [q, l.j1.acao];
});
await testar('nomes', () => {
  const g = PERSONAGENS[0].golpes;
  const h = PERSONAGENS[0].acordado.golpes;
  return (
    [g.atacar.nome, g.forte.nome, g.especial.nome, h.atacar.nome, h.forte.nome, h.especial.nome].join('|') ===
    'Bem me quer, mal me quer|git push --force|Claude, resuma!|Chama de Rosas|Bug|Declaração'
  );
});
await testar('título do especial', () => {
  nova(0, 2);
  const a = document.querySelector('#corte1 strong').textContent;
  luta.j1.trocarDeModo();
  luta.j1.mudarAcao('parado');
  prepararEntrada(1, luta.j1);
  return (a === 'Claude, resuma!' && document.querySelector('#corte1 strong').textContent === 'Declaração!') || a;
});

await fim();
