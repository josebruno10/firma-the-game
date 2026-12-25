// Chamar um amigo, dupla e dois contra o chefão.
import { abrirJogo, dormir } from './base/jogo.mjs';

const { noJogo, testar, conferir, tecla, foto, fim } = await abrirJogo();

await noJogo(() => {
  localStorage.clear();
  som.ligado = false;
});
await noJogo(() => {
  window.laco = requestAnimationFrame;
  window.requestAnimationFrame = () => 0;
  window.nova = (a, b, d, am) => {
    contraComputador = false;
    modo = 'livre';
    regrasLigadas.clear();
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
    if (am !== undefined) luta.amigos[1] = { ficha: PERSONAGENS[am], usado: false };
    return luta;
  };
  window.passos = (n) => {
    for (let i = 0; i < n; i++) passo();
  };
  window.ate = (c, m = 400) => {
    for (let i = 0; i < m; i++) {
      if (c()) return i;
      passo();
    }
    return -1;
  };
  window.N = PERSONAGENS.length;
});
await dormir(60);
// ---- amigo
await testar('cada lado tem um amigo que não está na luta', () => {
  for (let k = 0; k < 40; k++) {
    const l = nova(k % N, (k * 3 + 1) % N, 300);
    const { 1: a, 2: b } = l.amigos;
    if (
      !a ||
      !b ||
      a.ficha === b.ficha ||
      [l.j1.ficha, l.j2.ficha].includes(a.ficha) ||
      [l.j1.ficha, l.j2.ficha].includes(b.ficha)
    )
      return [a?.ficha.pasta, b?.ficha.pasta];
  }
  return $('ajuda1').hidden === false && $('ajuda2').hidden === false;
});
await testar('todos os amigos acertam quem está parado, e vão embora', () => {
  const r = [];
  for (let i = 0; i < N; i++) {
    const a = (i + 1) % N;
    const b = (i + 2) % N;
    const l = nova(a, b, 300, i);
    const v = l.j2.vida;
    l.j1.comandos.chamar = 5;
    passos(1);
    if (l.todos.length !== 3) {
      r.push('nao veio ' + i);
      continue;
    }
    const k = ate(() => l.j2.vida < v, 200);
    const s = ate(() => l.todos.length === 2, 300);
    if (k < 0 || s < 0) r.push([PERSONAGENS[i].pasta, k, s, l.todos[2]?.cena, l.todos[2]?.acao]);
  }
  return r.length === 0 || r;
});
await testar('só uma vez por luta', () => {
  const l = nova(1, 2, 300, 4);
  l.j1.comandos.chamar = 5;
  passos(1);
  ate(() => l.todos.length === 2);
  l.j1.comandos.chamar = 5;
  passos(3);
  return l.todos.length === 2 && l.amigos[1].usado && $('ajuda1').classList.contains('ajuda--usada');
});
await testar('ninguém acerta o amigo', () => {
  const l = nova(1, 2, 200, 4);
  l.j1.comandos.chamar = 5;
  passos(24);
  const a = l.todos[2];
  const v = a.vida;
  for (let i = 0; i < 60; i++) {
    l.j2.lado = -1;
    l.j2.comandos.chute = 5;
    passo();
  }
  return a.vida === v;
});
await testar('apanhando não dá para chamar', () => {
  const l = nova(1, 2, 300, 4);
  l.j1.levarSusto(1);
  l.j1.comandos.chamar = 3;
  passos(2);
  return l.todos.length === 2 && !l.amigos[1].usado;
});
await testar('esquivar na hora escapa do amigo', () => {
  let desviou = 0;
  for (let e = 0; e < 60; e += 2) {
    const l = nova(1, 2, 300, 4);
    l.j1.comandos.chamar = 5;
    passos(1);
    const v = l.j2.vida;
    ate(() => l.todos[2]?.cena === 'batendo');
    passos(e);
    l.j2.comandos.esquivar = 5;
    l.j2.comandos.direita = true;
    passos(5);
    l.j2.comandos.direita = false;
    passos(80);
    if (l.j2.vida === v) desviou++;
  }
  return desviou >= 2 || desviou;
});
await testar('quem corre escapa', () => {
  const l = nova(1, 2, 200, 1 === 1 ? 5 : 5);
  l.j1.comandos.chamar = 5;
  const v = l.j2.vida;
  for (let i = 0; i < 90; i++) {
    l.j2.comandos.direita = true;
    passo();
  }
  return l.j2.vida === v || v - l.j2.vida;
});
await testar('defender: o forte do amigo quebra a defesa', () => {
  const l = nova(1, 2, 300, 4);
  l.j1.comandos.chamar = 5;
  let tonto = false;
  for (let i = 0; i < 90; i++) {
    l.j2.comandos.defender = true;
    passo();
    tonto ||= l.j2.tonto;
  }
  return tonto;
});
await testar('o golpe do amigo conta no combo de quem chamou e dá para emendar', () => {
  const l = nova(1, 2, 110, 4);
  l.j1.comandos.chamar = 5;
  const k = ate(() => l.j2.apanhou === 1, 200);
  let m = 0;
  for (let i = 0; i < 60; i++) {
    l.j1.comandos.direita = true;
    if (Math.abs(l.j1.x - l.j2.x) < 130) l.j1.comandos.chute = 3;
    passo();
    m = Math.max(m, l.combos[0].golpes);
  }
  return (k > 0 && m >= 2) || [k, m];
});
await testar('nocaute com o amigo em cena', () => {
  const l = nova(1, 2, 300, 4);
  l.j2.vida = 3;
  l.j1.comandos.chamar = 5;
  const k = ate(() => l.fase === 'acabou', 200);
  passos(140);
  return (k > 0 && telaAtual() === 'fim' && l.venceu === 1 && l.todos.length === 2) || [k, telaAtual(), l.todos.length];
});
await testar('amigo do Zé não deixa jardim sem dono', () => {
  const l = nova(1, 2, 300, 0);
  l.j1.comandos.chamar = 5;
  passos(200);
  return !l.j2.lento && !l.j1.florido;
});
await testar('tecla C, vírgula e controle', () => {
  const l = nova(1, 2, 300, 4);
  const T = (code) => dispatchEvent(new KeyboardEvent('keydown', { code, bubbles: true }));
  T('KeyC');
  const a = l.j1.comandos.chamar;
  T('Comma');
  const b = l.j2.comandos.chamar;
  return (a > 0 && b > 0 && BOTOES[10] === 'chamar' && BOTOES[11] === 'chamar' && NOMES_DOS_BOTOES.xbox[10] === 'LS') || [a, b];
});
await testar('sem amigo no um golpe e acabou, e no chefão só eu tenho', () => {
  const l = nova(1, 2, 300);
  regrasLigadas.add('umgolpe');
  comecarLuta();
  const a = luta.amigos[1] === null && luta.amigos[2] === null && $('ajuda1').hidden;
  regrasLigadas.clear();
  subida = null;
  entrarNoModo('arcade');
  escolhas.j1.indice = 0;
  comecarSubida();
  subida.etapa = subida.degraus.length - 1;
  lutarNoArcade();
  const b = luta.amigos[1] !== null && luta.amigos[2] === null;
  irAoInicio();
  return a && b;
});
// ---- dupla
await noJogo(() => {
  window.dupla2 = (q, pc = false) => {
    entrarNoModoDeDois('dupla', pc);
    duplas = { j1: [], j2: [] };
    for (const k of [0, 1]) {
      escolhas.j1.indice = q[k];
      escolhas.j2.indice = q[k + 2];
      escolherDupla();
    }
    cenario = CENARIOS[0];
    comecarLuta();
    acabarConversa();
    if (!pc) luta.computadores = [];
    luta.fase = 'lutando';
    luta.passos = 200;
    return luta;
  };
});
await testar('escolhe dois de cada', () => {
  entrarNoModoDeDois('dupla', false);
  const a = $('titulo-selecao').textContent;
  escolhas.j1.indice = 0;
  escolhas.j2.indice = 1;
  escolherDupla();
  const b = $('titulo-selecao').textContent;
  escolhas.j1.indice = 2;
  escolhas.j2.indice = 3;
  escolherDupla();
  return (
    (a === 'Quem começa a luta?' &&
      b === 'E quem espera a vez?' &&
      telaAtual() === 'cenario' &&
      escolhas.j1.indice === 0 &&
      escolhas.j2.indice === 1) || [a, b, telaAtual()]
  );
});
await testar('troca: entra o parceiro no lugar e sai o outro', () => {
  const l = dupla2([0, 2, 1, 3]);
  const [a, b] = [l.j1, l.reservas[0]];
  const x = a.x;
  l.j1.comandos.chamar = 5;
  passos(1);
  const e = [l.j1 === b, l.reservas[0] === a, b.x === x, l.todos.length, b.cena, $('nome1').textContent];
  passos(60);
  return (
    (e.join() === 'true,true,true,3,chegando,Carol' && l.todos.length === 2 && b.cena === '' && b.noChao) || [
      e,
      l.todos.length,
      b.cena
    ]
  );
});
await testar('quem entrou obedece aos comandos', () => {
  const l = dupla2([0, 2, 1, 3]);
  l.j1.comandos.chamar = 5;
  passos(60);
  const x = l.j1.x;
  l.j1.comandos.direita = true;
  passos(20);
  return l.j1.x > x + 20 && l.j1.ficha.pasta === 'carol';
});
await testar('espera para trocar de novo', () => {
  const l = dupla2([0, 2, 1, 3]);
  l.j1.comandos.chamar = 5;
  passos(40);
  l.j1.comandos.chamar = 5;
  passos(20);
  const a = l.j1.ficha.pasta;
  passos(120);
  l.j1.comandos.chamar = 5;
  passos(3);
  return (a === 'carol' && l.j1.ficha.pasta === 'ze') || [a, l.j1.ficha.pasta];
});
await testar('quem descansa recupera só um pouco', () => {
  const l = dupla2([0, 2, 1, 3]);
  l.j1.vida = 50;
  l.j1.comandos.chamar = 5;
  passos(1);
  const z = l.reservas[0];
  l.tempo = 1e6;
  passos(4000);
  return z.vida === 90 || z.vida;
});
await testar('caiu um, entra o outro; caíram os dois, acaba', () => {
  const l = dupla2([0, 2, 1, 3]);
  l.j2.vida = 0;
  passos(30);
  const a = l.fase;
  passos(120);
  const b = [l.j2.ficha.pasta, l.fase, l.todos.length];
  l.j2.vida = 0;
  passos(3);
  const c = [l.fase, l.venceu];
  passos(110);
  return (
    (a === 'lutando' &&
      b.join() === 'baiano,lutando,2' &&
      c.join() === 'acabou,1' &&
      $('resultado').textContent === 'Zé e Carol venceram') || [a, b, c, $('resultado').textContent]
  );
});
await testar('os dois em campo caem juntos: nada trava e os parceiros entram', () => {
  const l = dupla2([0, 2, 1, 3]);
  l.j1.vida = l.j2.vida = 0;
  passos(30);
  const a = [l.fase, l.j1.ficha.pasta, l.j2.ficha.pasta, Number.isFinite(camera)];
  passos(120);
  const b = [l.fase, l.j1.ficha.pasta, l.j2.ficha.pasta, l.todos.length];
  return (a.join() === 'lutando,ze,vitor,true' && b.join() === 'lutando,carol,baiano,2') || [a, b];
});
await testar('cada um com uma barra', () => {
  const l = dupla2([0, 2, 1, 3]);
  return [...l.todos, ...l.reservas].every((x) => x.barras === 1 && x.vida === x.vidaCheia && x.vidaCheia <= 170);
});
await testar('pétalas: quem entrou não fica lento por quem saiu', () => {
  const l = dupla2([0, 2, 1, 3]);
  soltarPetalas(l.j1, l.j2.x, 400, 80);
  passos(120);
  const a = l.j2.lento;
  l.j1.comandos.chamar = 5;
  passos(3);
  return (a === true && l.j2.lento === false) || [a, l.j2.lento];
});
await testar('dois iguais na dupla ficam com roupas diferentes', () => {
  const l = dupla2([0, 0, 1, 1]);
  return l.j1.skin !== l.reservas[0].skin;
});
await testar('contra o computador: ele também troca, 40 lutas até o fim', () => {
  let trocas = 0;
  let m = 0;
  for (let k = 0; k < 40; k++) {
    const l = dupla2([k % N, (k + 3) % N, 0, 1], true);
    l.computadores.push(new Computador(l.j1, DIFICULDADES[k % 4]));
    let g = 0;
    let q = l.j2;
    while (l.fase !== 'acabou' && g++ < 9000) {
      passo();
      if (l.j2 !== q) {
        trocas++;
        q = l.j2;
      }
      for (const x of l.todos) if (!Number.isFinite(x.x + x.y + x.vida)) return 'ruim';
    }
    if (l.fase !== 'acabou') return ['nao acabou', k];
    m++;
    if (l.todos.length > 4) return 'sobrou gente';
  }
  return (m === 40 && trocas > 10) || trocas;
});
// ---- dois contra o chefão
await noJogo(() => {
  window.chef = (a, b, pc = false) => {
    entrarNoModoDeDois('chefao', pc);
    escolhas.j1.indice = a;
    escolhas.j2.indice = b;
    MODOS.chefao.escolheu();
    luta.fase = 'lutando';
    luta.passos = 200;
    return luta;
  };
});
await testar('monta: dois de um lado, o Professor Go do outro', () => {
  const l = chef(0, 1);
  return (
    (l.todos.length === 3 &&
      l.j1.time === 1 &&
      l.j2.time === 1 &&
      l.pc.time === 2 &&
      l.pc.ficha.pasta === 'professor' &&
      l.pc.ficha.forma &&
      l.pc.barras === BARRAS_DO_CHEFAO &&
      cenario.pasta === 'sala' &&
      !$('parceiro').hidden &&
      $('nome3').textContent === 'Vitor' &&
      $('nome2').textContent.length > 0 &&
      l.computadores.length === 1) || [
      l.todos.map((x) => [x.ficha.pasta, x.time, x.lugar]),
      $('nome3').textContent,
      $('nome2').textContent
    ]
  );
});
await testar(
  'com o Professor escolhido, o chefão é outro',
  () =>
    chef(8, 1).pc.ficha.pasta === 'ze' &&
    chef(1, 8).pc.ficha.pasta === 'ze' &&
    chef(0, 1).pc.ficha.pasta === 'professor' &&
    chef(8, 0).pc.ficha.pasta === 'professor'
);
await testar('parceiros não se acertam, e os dois acertam o chefão', () => {
  const l = chef(1, 2);
  l.computadores = [];
  l.j1.x = 400;
  l.j2.x = 460;
  l.pc.x = 560;
  const a = l.j2.vida;
  const b = l.pc.vida;
  l.j1.comandos.chute = 5;
  passos(40);
  const c = l.pc.vida;
  l.j2.comandos.chute = 5;
  passos(40);
  return (l.j2.vida === a && c < b && l.pc.vida < c) || [a, l.j2.vida, b, c, l.pc.vida];
});
await testar('golpe do chefão pode pegar os dois', () => {
  const l = chef(1, 2);
  l.computadores = [];
  l.j1.x = 470;
  l.j2.x = 475;
  l.pc.x = 580;
  const a = l.j1.vida;
  const b = l.j2.vida;
  l.pc.comandos.chute = 5;
  passos(40);
  return (l.j1.vida < a && l.j2.vida < b) || [a - l.j1.vida, b - l.j2.vida];
});
await testar('só perde quando os dois caem', () => {
  const l = chef(1, 2);
  l.computadores = [];
  l.j1.vida = 0;
  passos(30);
  const a = l.fase;
  const r = rivalDe(l.pc) === l.j2;
  l.j2.vida = 0;
  passos(3);
  const b = [l.fase, l.venceu];
  passos(110);
  return (
    (a === 'lutando' &&
      r &&
      b.join() === 'acabou,2' &&
      $('resultado').textContent.endsWith('venceu') &&
      $('detalhe').textContent.startsWith('Faltou 100%')) || [a, r, b, $('resultado').textContent, $('detalhe').textContent]
  );
});
await testar('vencer com um caído vale para os dois', () => {
  const l = chef(1, 2);
  l.computadores = [];
  l.j1.vida = 0;
  l.pc.vida = 0;
  passos(115);
  return (l.venceu === 1 && $('resultado').textContent === 'O chefão caiu!') || [l.venceu, $('resultado').textContent];
});
await testar('o caído não prende a câmera', () => {
  const l = chef(1, 2);
  l.computadores = [];
  l.j1.vida = 0;
  l.j1.x = 100 - mundo.sobra;
  passos(5);
  const [a] = pontas();
  return a === l.j2;
});
await noJogo(() => {
  window.requestAnimationFrame = window.laco;
  requestAnimationFrame(ciclo);
  irAoInicio();
  abrirMenu('modos');
});
await dormir(250);
await foto('modos');
await noJogo(() => {
  abrirModoDeDois('chefao');
});
await dormir(200);
await foto('chefao');
conferir('esc volta', (await tecla('Escape')) === undefined && (await noJogo(() => menuAberto === 'modos')));

await fim();
