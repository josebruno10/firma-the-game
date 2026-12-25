// Menus, modos malucos, sobrevivência e desafio do dia.
import { abrirJogo, dormir } from './base/jogo.mjs';

const { noJogo, testar, conferir, cabe, tela, clicar, tecla, foto, fim } = await abrirJogo();

await noJogo(() => {
  localStorage.clear();
  som.ligado = false;
});
// ---- menus, com o teclado
await clicar('Modos');
conferir('abre modos', (await tela()) === 'menu');
await dormir(100);
await foto('modos');
await cabe('modos cabe');
conferir('foco no primeiro', await noJogo(() => document.activeElement.textContent.includes('Arcade')));
await tecla('KeyD');
conferir(
  'D vai para o lado',
  await noJogo(() => document.activeElement.textContent.includes('Sobreviv')),
  await noJogo(() => document.activeElement.textContent)
);
await tecla('KeyA');
await tecla('KeyS');
conferir(
  'S desce',
  await noJogo(() => document.activeElement.textContent.includes('Desafio')),
  await noJogo(() => document.activeElement.textContent)
);
await tecla('KeyW');
await tecla('KeyD');
await tecla('Escape');
conferir('Esc volta ao início', (await tela()) === 'inicio');
await clicar('Modos');
await clicar('Arcade');
conferir('arcade abre a seleção', (await tela()) === 'selecao');
await tecla('Escape');
conferir('e Esc volta aos modos', (await tela()) === 'menu');
await clicar('Voltar');
conferir('voltar', (await tela()) === 'inicio');
// ---- regras malucas
await clicar('Modos');
await clicar('Modos malucos');
conferir('malucos', await noJogo(() => $('menu-titulo').textContent === 'Modos malucos'));
await clicar('Gravidade de lua');
conferir(
  'ligou e manteve o foco',
  await noJogo(() => regrasLigadas.has('lua') && document.activeElement.getAttribute('aria-pressed') === 'true')
);
await clicar('Gravidade de lua');
conferir('desligou', await noJogo(() => regrasLigadas.size === 0));
await clicar('Gravidade de lua');
await clicar('Dobro');
await cabe('malucos cabe');
await clicar('Contra o computador');
conferir('dificuldade', (await tela()) === 'dificuldade');
await tecla('Escape');
conferir(
  'volta aos malucos com as regras',
  await noJogo(() => telaAtual() === 'menu' && menuAberto === 'malucos' && regrasLigadas.size === 2)
);
await clicar('2 jogadores');
conferir('2 jogadores', await noJogo(() => telaAtual() === 'selecao' && !contraComputador));
await tecla('Escape');
conferir('volta dos 2 jogadores', await noJogo(() => menuAberto === 'malucos' && telaAtual() === 'menu'));
await clicar('Voltar');
conferir('volta para os modos', await noJogo(() => menuAberto === 'modos'));
await clicar('Voltar');
conferir('início limpa as regras', await noJogo(() => regrasLigadas.size === 0));
await noJogo(() => {
  window.laco = requestAnimationFrame;
  window.nova = (a, b, d, r = []) => {
    regrasLigadas.clear();
    r.forEach((x) => regrasLigadas.add(x));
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
    luta.j1.x = 300;
    luta.j2.x = 300 + d;
    return luta;
  };
  window.passos = (n) => {
    for (let i = 0; i < n; i++) passo();
  };
  window.ate = (c, m = 300) => {
    for (let i = 0; i < m; i++) {
      if (c()) return i;
      passo();
    }
    return -1;
  };
  window.N = PERSONAGENS.length;
});
await noJogo(() => {
  window.requestAnimationFrame = () => 0;
});
await dormir(60);
await testar('lua: pula mais alto e por mais tempo', () => {
  const m = (r) => {
    const l = nova(1, 2, 400, r);
    l.j1.comandos.pular = 5;
    let alto = 0;
    let k = 0;
    passos(1);
    while (!l.j1.noChao && k < 300) {
      alto = Math.max(alto, CHAO - l.j1.y);
      k++;
      passo();
    }
    return [alto, k];
  };
  const a = m([]);
  const b = m(['lua']);
  return (b[0] > a[0] * 1.3 && b[0] < 360 && b[1] > a[1] * 1.7) || [a, b];
});
await testar('lua não vaza para a próxima luta', () => {
  nova(1, 2, 400, ['lua']);
  nova(1, 2, 400);
  return mundo.gravidade === GRAVIDADE && mundo.impulso === 1;
});
await testar('só especial: a barra enche sozinha', () => {
  const l = nova(1, 2, 400, ['especial']);
  const k = ate(() => l.j1.especialPronto, 400);
  return (k > 100 && k < 200) || k;
});
await testar('só especial: os outros não tiram vida', () =>
  PERSONAGENS.every((_, i) =>
    ['soco', 'chute', 'forte'].every((g) => {
      const l = nova(i, 2, 130, ['especial']);
      const v = l.j2.vida;
      l.j1.comandos[g] = 5;
      passos(60);
      return l.j2.vida === v && l.j2.barras === 2;
    })
  )
);
await testar('só especial: o especial de todos tira vida (o do Vitor, pela div)', () => {
  const r = [];
  PERSONAGENS.forEach((p, i) => {
    const l = nova(i, 2, 150, ['especial']);
    const v = l.j2.vida;
    l.j1.energia = 100;
    l.j1.comandos.especial = 5;
    passos(160);
    if (p.pasta === 'vitor') {
      ate(() => l.j1.maximo > 0 && l.j1.livre, 400);
      for (let k = 0; k < 200 && l.j2.vida === v; k++) {
        l.j1.comandos.atacar = 5;
        passo();
      }
    }
    if (l.j2.vida >= v) r.push(p.pasta + ' ' + l.j1.acao);
  });
  return r.length === 0 || r;
});
await testar('um golpe e acabou, com todos', () => {
  const r = [];
  PERSONAGENS.forEach((p, i) => {
    const l = nova(1, i, 130, ['umgolpe']);
    l.j1.comandos.soco = 5;
    const k = ate(() => l.fase === 'acabou', 60);
    if (k < 0 || l.venceu !== 1 || l.j2.barras !== 0) r.push(p.pasta);
  });
  return r.length === 0 || r;
});
await testar('um golpe: a defesa ainda salva', () => {
  const l = nova(1, 2, 130, ['umgolpe']);
  l.j2.comandos.defender = true;
  passos(3);
  l.j1.comandos.chute = 5;
  passos(40);
  return l.j2.vivo;
});
await testar('um golpe: juntos dá empate', () => {
  const l = nova(1, 1, 110, ['umgolpe']);
  l.j1.comandos.soco = l.j2.comandos.soco = 5;
  ate(() => l.fase === 'acabou', 60);
  return l.venceu === 0 || l.venceu;
});
await testar('nome da regra antes da luta', () => {
  nova(1, 2, 300, ['lua']);
  const a = luta.abertura;
  nova(1, 2, 300, ['lua', 'dobro']);
  const b = luta.abertura;
  nova(1, 2, 300);
  return (a === 'Gravidade de lua' && b === 'Tudo maluco!' && luta.abertura === 'Preparar') || [a, b, luta.abertura];
});
await testar('dobro: dois passos por vez', () => {
  nova(1, 2, 300, ['dobro']);
  const a = passosPorVez();
  nova(1, 2, 300);
  return a === 2 && passosPorVez() === 1;
});
await testar('tudo junto, 60 lutas do computador sem quebrar', () => {
  const ids = REGRAS.map((r) => r.id);
  let m = 0;
  for (let k = 0; k < 60; k++) {
    const r = ids.filter((_, i) => (k >> i) & 1);
    nova(k % N, (k * 5 + 1 + k) % N, 424, r);
    const A = new Computador(luta.j1, DIFICULDADES[k % 4]);
    const B = new Computador(luta.j2, DIFICULDADES[(k + 1) % 4]);
    let g = 0;
    while (luta.fase === 'lutando' && g++ < 30000) {
      if (luta.congelar <= 0) {
        A.pensar(rivalDe(luta.j1));
        B.pensar(rivalDe(luta.j2));
      }
      passo();
      for (const l of luta.todos) if (!Number.isFinite(l.x + l.y + l.vida) || l.y > CHAO) return 'ruim ' + r;
    }
    if (luta.fase !== 'acabou') return 'nao acabou ' + r;
    m++;
  }
  return m === 60;
});
// ---- sobrevivência
await testar('sobrevivência: a fila anda e a vida continua', () => {
  irAoInicio();
  abrirFila();
  escolhas.j1.indice = 1;
  comecarFila();
  const l1 = luta;
  if (l1.j2.barras !== 1 || l1.j1.barras !== 2) return 'barras';
  luta.fase = 'lutando';
  luta.passos = 200;
  l1.j1.vida = 100;
  l1.j1.energia = 33;
  l1.j2.vida = 0;
  passos(110);
  const l2 = luta;
  return (
    (l2 !== l1 &&
      fila.derrubados === 1 &&
      l2.j1.vida === 145 &&
      l2.j1.energia === 33 &&
      l2.j2.barras === 1 &&
      l2.j2.ficha !== l1.j2.ficha &&
      $('contagem').textContent === '1 no chão' &&
      l2.abertura === 'Larper nº 2') || [fila.derrubados, l2.j1.vida, l2.j1.energia, $('contagem').textContent]
  );
});
await testar('sobe o nível', () => {
  const r = [];
  for (let k = 1; k < 9; k++) {
    r.push(DIFICULDADES.indexOf(luta.computadores[0].nivel));
    luta.fase = 'lutando';
    luta.passos = 200;
    luta.j1.vida = luta.j1.vidaCheia;
    luta.j2.vida = 0;
    passos(110);
  }
  return r.join() === '0,1,1,2,2,3,3,3' || r.join();
});
await testar('perder mostra quantos e guarda o recorde', () => {
  const d = fila.derrubados;
  luta.fase = 'lutando';
  luta.passos = 200;
  luta.j1.vida = 0;
  passos(110);
  return (
    (telaAtual() === 'fim' &&
      d === 9 &&
      $('resultado').textContent === 'Derrubou 9 larpers' &&
      $('detalhe').textContent === 'Novo recorde com Vitor!' &&
      recordesDaFila().vitor === 9 &&
      $('revanche').textContent === 'De novo' &&
      !$('trocar').hidden &&
      $('trocar-lugar').hidden &&
      $('mandar').hidden) || [d, $('resultado').textContent, $('detalhe').textContent]
  );
});
await testar('de novo zera', () => {
  $('revanche').click();
  return telaAtual() === 'luta' && fila.derrubados === 0 && luta.j1.vida === luta.j1.vidaCheia;
});
await testar('recorde no menu', () => {
  abrirMenu('modos');
  return [...document.querySelectorAll('#menu-opcoes button')][1].textContent.includes('Recorde: 9');
});
await testar('Ctrl + Z usado não volta na fila', () => {
  abrirFila();
  escolhas.j1.indice = 0;
  comecarFila();
  luta.fase = 'lutando';
  luta.passos = 200;
  luta.j1.desfaz = 0;
  luta.j2.vida = 0;
  passos(110);
  return luta.j1.desfaz === 0;
});
// ---- desafio do dia
await testar('o mesmo o dia inteiro, e muda de um dia para o outro', () => {
  const a = JSON.stringify(sortearDesafio('2026-12-25'));
  const b = JSON.stringify(sortearDesafio('2026-12-25'));
  const s = new Set();
  for (let d = 1; d < 29; d++) {
    const x = sortearDesafio('2027-01-' + String(d).padStart(2, '0'));
    if (x.quem === x.outro || !PERSONAGENS[x.outro] || !CENARIOS[x.lugar]) return x;
    s.add([x.quem, x.outro].join());
  }
  return (a === b && s.size > 20) || s.size;
});
await noJogo(() => {
  window.requestAnimationFrame = window.laco;
});
await noJogo(() => {
  abrirDesafio();
});
await dormir(500);
await foto('desafio');
await cabe('desafio cabe');
conferir('sem mandar antes de vencer', await noJogo(() => $('desafio-mandar').hidden));
await noJogo(() => {
  window.requestAnimationFrame = () => 0;
});
await dormir(60);
await testar('os sorteios se repetem iguais', () => {
  const roda = () => {
    lutarNoDesafio();
    luta.fase = 'lutando';
    luta.passos = 200;
    const A = [];
    for (let k = 0; k < 900; k++) {
      if (k % 37 === 0) luta.j1.comandos.chute = 5;
      if (k % 53 === 0) luta.j1.comandos.pular = 5;
      luta.j1.comandos.direita = k % 90 < 40;
      passo();
      if (k % 60 === 0) A.push(Math.round(luta.j1.x) + ',' + Math.round(luta.j2.x) + ',' + luta.j2.acao + ',' + luta.j2.vida);
    }
    return A.join('|');
  };
  const a = roda();
  const b = roda();
  return a === b || [a.slice(0, 200), b.slice(0, 200)];
});
await testar('vencer guarda o tempo e conta', () => {
  lutarNoDesafio();
  luta.fase = 'lutando';
  luta.passos = 200;
  luta.tempo = TEMPO_DE_LUTA * 60 - 1234;
  luta.j2.vida = 0;
  passos(110);
  const g = guardadoDeHoje();
  return (
    (telaAtual() === 'fim' &&
      $('resultado').textContent === 'Venceu em 20,6 s' &&
      $('detalhe').textContent === 'Primeira vitória do dia!' &&
      g.melhor === 1235 &&
      g.tentativas === 1 &&
      g.seguidos === 1 &&
      !$('mandar').hidden &&
      $('trocar').hidden) || [$('resultado').textContent, $('detalhe').textContent, g]
  );
});
await testar('pior tempo não troca o recorde, melhor troca', () => {
  const v = (t) => {
    lutarNoDesafio();
    luta.fase = 'lutando';
    luta.passos = 200;
    luta.tempo = TEMPO_DE_LUTA * 60 - t;
    luta.j2.vida = 0;
    passos(110);
    return $('detalhe').textContent;
  };
  const a = v(2000);
  const b = v(600);
  return (
    (a === 'Seu melhor hoje: 20,6 s' &&
      b === 'Novo recorde! Antes era 20,6 s' &&
      guardadoDeHoje().tentativas === 3 &&
      guardadoDeHoje().seguidos === 1) || [a, b]
  );
});
await testar('perder conta a tentativa', () => {
  lutarNoDesafio();
  luta.fase = 'lutando';
  luta.passos = 200;
  luta.j1.vida = 0;
  passos(110);
  return (
    guardadoDeHoje().tentativas === 4 &&
    $('detalhe').textContent.startsWith('Seu melhor tempo hoje') &&
    $('resultado').textContent.endsWith('venceu')
  );
});
await testar('dias seguidos', () => {
  const o = hoje(new Date(Date.now() - 864e5));
  guardar('firma-desafio', { dia: o, melhor: 9, tentativas: 2, seguidos: 4, venceuEm: o });
  const a = guardadoDeHoje();
  guardar('firma-desafio', { dia: '2026-01-01', melhor: 9, tentativas: 2, seguidos: 4, venceuEm: '2026-01-01' });
  const b = guardadoDeHoje();
  return (a.seguidos === 4 && a.melhor === undefined && b.seguidos === 0) || [a, b];
});
await testar('texto para o grupo', () => {
  let dito = '';
  Object.defineProperty(navigator, 'clipboard', {
    value: {
      writeText: async (x) => {
        dito = x;
      }
    },
    configurable: true
  });
  guardar('firma-desafio', { dia: hoje(), melhor: 1235, tentativas: 3, seguidos: 1, venceuEm: hoje() });
  mandarDesafio($('mandar'));
  return (dito.includes('Venci em 20,6 s (3 tentativas)') && dito.split('\n').length >= 3) || dito;
});

await fim();
