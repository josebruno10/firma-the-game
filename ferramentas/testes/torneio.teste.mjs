// Torneio: inscrição, chave, lutas, empate, controle e celular.
import { abrirJogo, dormir } from './base/jogo.mjs';

const { noJogo, testar, esperar, conferir, cabe, tela, clicar, tecla, sobe, foto, cdp, fim } = await abrirJogo();

await noJogo(() => {
  localStorage.clear();
  torneio = { quantos: 2, nomes: [], gente: [], fases: [] };
  som.ligado = false;
});
await clicar('Modos');
await clicar('Torneio');
conferir('inscrição', (await tela()) === 'inscricao', await tela());
conferir(
  '2 marcado e com foco',
  await noJogo(() => document.activeElement.textContent === '2' && document.activeElement.getAttribute('aria-pressed') === 'true')
);
await clicar('8');
await dormir(80);
conferir('8 nomes', await noJogo(() => $('nomes').children.length === 8));
await cabe('cabe com 8', 'button, h2, p, input');
await foto('inscricao8');
await clicar('5');
conferir(
  'chave de 8 com 3 vagas',
  (await noJogo(() => $('inscricao-dica').textContent)) === 'Chave de 8: 3 vagas ficam com o computador',
  await noJogo(() => $('inscricao-dica').textContent)
);
// escrever nomes: letras do jogo (WASD, M) são só letras
await noJogo(() => {
  $('nomes').children[0].focus();
});
for (const c of ['KeyM', 'KeyA', 'KeyS']) {
  await cdp('Input.dispatchKeyEvent', {
    type: 'keyDown',
    code: c,
    key: c[3].toLowerCase(),
    text: c[3].toLowerCase(),
    windowsVirtualKeyCode: c.charCodeAt(3)
  });
  await sobe(c);
}
conferir(
  'as teclas do jogo viram letras',
  await noJogo(() => $('nomes').children[0].value === 'mas' && som.ligado === false),
  await noJogo(() => $('nomes').children[0].value)
);
await tecla('Enter');
conferir('Enter vai para o próximo nome', await noJogo(() => document.activeElement === $('nomes').children[1]));
await cdp('Input.insertText', { text: '<b>Vitão' });
conferir('aceita qualquer letra', await noJogo(() => torneio.nomes[1] === '<b>Vitão'), await noJogo(() => torneio.nomes[1]));
await tecla('Escape');
conferir('Esc volta', (await tela()) === 'menu');
await clicar('Torneio');
conferir('nomes continuam', await noJogo(() => $('nomes').children[0].value === 'mas' && torneio.quantos === 5));
await clicar('Escolher');
conferir(
  'primeira pessoa',
  (await tela()) === 'selecao' && (await noJogo(() => $('titulo-selecao').textContent)) === 'mas, escolha seu larper',
  await noJogo(() => $('titulo-selecao').textContent)
);
const escolhe = async (i) => {
  const q = await noJogo((i) => {
    escolhas.j1.indice = i;
    confirmar('j1');
    return inscritos.length;
  }, i);
  await esperar(() => telaAtual() === 'amigo', 4000);
  await tecla('Enter');
  await esperar((q1) => inscritos.length === q1, 4000, q + 1);
  await dormir(60);
};
await escolhe(1);
conferir(
  'segunda',
  (await noJogo(() => $('titulo-selecao').textContent)) === '<b>Vitão, escolha seu larper',
  await noJogo(() => $('titulo-selecao').textContent)
);
await foto('escolha');
await tecla('Escape');
conferir('Esc volta para a primeira', await noJogo(() => $('titulo-selecao').textContent.startsWith('mas')));
await escolhe(1);
for (const i of [2, 3, 1, 6]) await escolhe(i);
conferir('chave', (await tela()) === 'chave', await tela());
await dormir(350);
await foto('chave8');
await cabe('chave cabe', 'button, h2, p, input');
conferir('foco em lutar', await noJogo(() => document.activeElement.id === 'chave-lutar'));
await noJogo(() => {
  window.laco = requestAnimationFrame;
});
await testar('chave montada', () => {
  const p = torneio.fases[0].map((l) => [torneio.gente[l.a].pc, torneio.gente[l.b].pc]);
  return (
    (torneio.gente.length === 8 &&
      torneio.fases.map((f) => f.length).join() === '4,2,1' &&
      p.every(([a, b]) => !(a && b)) &&
      p.filter(([a, b]) => a !== b).length === 3 &&
      new Set(torneio.gente.filter((g) => g.pc).map((g) => g.indice)).size === 3) ||
    p
  );
});
await testar(
  'nome vira texto, não código',
  () =>
    !document.querySelector('.tela--chave .vaga b b') &&
    [...document.querySelectorAll('.vaga b')].some((b) => b.textContent === '<b>Vitão')
);
// joga o torneio inteiro
await noJogo(() => {
  window.requestAnimationFrame = () => 0;
  window.passos = (n) => {
    for (let i = 0; i < n; i++) passo();
  };
  window.vence = (q) => {
    lutarNoTorneio();
    acabarConversa();
    luta.fase = 'lutando';
    luta.passos = 200;
    luta.computadores = [];
    luta[q === 'j1' ? 'j2' : 'j1'].vida = 0;
    passos(110);
  };
});
await dormir(60);
await testar('empate: desempata a mesma luta', () => {
  const antes = JSON.stringify(torneio.fases);
  lutarNoTorneio();
  acabarConversa();
  luta.fase = 'lutando';
  luta.passos = 200;
  luta.j1.vida = luta.j2.vida = 0;
  passos(110);
  const b = [$('resultado').textContent, $('revanche').textContent];
  $('revanche').click();
  return (JSON.stringify(torneio.fases) === antes && b.join() === 'Empate,Desempatar' && telaAtual() === 'luta') || b;
});
await testar('sair da luta volta para a chave sem contar', () => {
  const antes = JSON.stringify(torneio.fases);
  pausar();
  $('sair').click();
  return telaAtual() === 'chave' && JSON.stringify(torneio.fases) === antes;
});
await testar('joga as quatro primeiras', () => {
  const r = [];
  for (let k = 0; k < 4; k++) {
    const l = lutaDeAgora();
    const [u, d] = duplaDe(l);
    const q = d.pc || k % 2 ? 'j1' : 'j2';
    vence(q);
    const certo = q === 'j1' ? u : d;
    if (torneio.gente[l.venceu] !== certo) r.push('venceu errado');
    if ($('resultado').textContent !== certo.nome + ' passou!') r.push($('resultado').textContent);
    if (d.pc !== contraComputador) r.push('pc');
    if ($('rotulo1').textContent !== u.nome) r.push('rotulo ' + $('rotulo1').textContent);
    if (!d.pc && $('rotulo2').textContent !== d.nome) r.push('rotulo2');
    $('revanche').click();
    if (telaAtual() !== 'chave') r.push(telaAtual());
  }
  return (r.length === 0 && faseDeAgora().length === 2 && $('chave-titulo').textContent === 'Semifinal') || r;
});
await noJogo(() => {
  window.requestAnimationFrame = window.laco;
  requestAnimationFrame(ciclo);
});
await dormir(500);
await foto('semi');
conferir(
  'texto diz quem joga onde',
  await noJogo(() => $('chave-texto').textContent.includes('teclado, lado') && !$('chave-lados').hidden),
  await noJogo(() => $('chave-texto').textContent)
);
await testar('trocar os lados', () => {
  const a = duplaDe(lutaDeAgora())[0].nome;
  $('chave-lados').click();
  return duplaDe(lutaDeAgora())[1].nome === a && document.activeElement.id === 'chave-lados';
});
conferir(
  'guardado: recarregar continua',
  await noJogo(() => JSON.parse(localStorage.getItem('firma-torneio')).fases[0].every((l) => l.venceu >= 0))
);
await noJogo(() => {
  window.requestAnimationFrame = () => 0;
});
await dormir(60);
await testar('semis e final', () => {
  vence('j1');
  $('revanche').click();
  vence('j2');
  $('revanche').click();
  const l = lutaDeAgora();
  const [u] = duplaDe(l);
  if (NOME_DA_FASE[faseDeAgora().length] !== 'Final') return 'nao final';
  lutarNoTorneio();
  const ab = luta.abertura;
  vence('j1');
  const r = [$('resultado').textContent, $('revanche').textContent, ab];
  $('revanche').click();
  return (
    (r.join() === u.nome + ' venceu a final!,Ver o final,Final' &&
      telaAtual() === 'campeao' &&
      $('campeao-titulo').textContent === u.nome + ' venceu o torneio!' &&
      campeao.quem === u.indice &&
      !temChave()) || [r, telaAtual()]
  );
});
await noJogo(() => {
  window.requestAnimationFrame = window.laco;
  requestAnimationFrame(ciclo);
});
await dormir(600);
await foto('campeao');
await clicar('Jogar de novo');
conferir(
  'de novo abre a inscrição com os nomes',
  (await tela()) === 'inscricao' && (await noJogo(() => $('nomes').children[0].value === 'mas'))
);
await noJogo(() => {
  window.requestAnimationFrame = () => 0;
});
await dormir(60);
await testar('todos os tamanhos: 1 a 8 pessoas, 16 torneios até o fim', () => {
  const r = [];
  for (let k = 0; k < 16; k++) {
    const q = (k % 8) + 1;
    torneio.quantos = q;
    torneio.nomes = [];
    inscritos = [];
    for (let i = 0; i < q; i++) inscritos.push({ nome: 'P' + i, indice: (i * 3 + k) % PERSONAGENS.length, skin: 0, pc: false });
    montarChave();
    for (const g of torneio.gente) g.skin = skinPadrao(PERSONAGENS[g.indice]);
    const S = q > 1 && q <= 4 ? 4 : 8;
    if (torneio.gente.length !== S) r.push('tam');
    let g = 0;
    while (telaAtual() === 'chave' && lutaDeAgora() && g++ < 12) {
      const [u, d] = duplaDe(lutaDeAgora());
      if (u.pc) r.push('pc de j1');
      vence((k + g) % 3 ? 'j1' : 'j2');
      $('revanche').click();
    }
    if (g > S - 1) r.push('lutas ' + g);
    if (
      !(
        telaAtual() === 'campeao' ||
        (telaAtual() === 'chave' &&
          $('chave-titulo').textContent === 'Deu computador!' &&
          !$('chave-novo').hidden &&
          $('chave-lutar').hidden)
      )
    )
      r.push(telaAtual());
  }
  return r.length === 0 || [...new Set(r)];
});
await testar('voltar da chave, com o torneio no meio e terminado', () => {
  torneio.quantos = 1;
  inscritos = [{ nome: 'P', indice: 0, skin: 0, pc: false }];
  montarChave();
  voltar();
  const b = [...document.querySelectorAll('#menu-opcoes button')].find((b) => b.textContent.includes('Torneio'));
  const a = [telaAtual(), b.textContent.includes('Quartas de final')];
  b.click();
  vence('j2');
  $('revanche').click();
  const c = telaAtual();
  voltar();
  const d = telaAtual();
  abrirTorneio();
  return (a.join() === 'menu,true' && c === 'chave' && d === 'menu' && telaAtual() === 'chave') || [a, c, d];
});
await noJogo(() => {
  window.requestAnimationFrame = window.laco;
  requestAnimationFrame(ciclo);
});
await noJogo(() => {
  torneio.quantos = 3;
  torneio.nomes = ['Zé', '', 'Carol'];
  inscritos = [0, 3, 2].map((i, k) => ({ nome: nomeDaPessoa(k), indice: i, skin: k, pc: false }));
  montarChave();
});
await dormir(400);
await foto('chave4');
await cabe('chave de 4 cabe', 'button, h2, p, input');
// dois controles
const pads = async (...bs) => {
  await noJogo((bs) => {
    window.pads = bs.map((b, i) => ({
      index: i,
      connected: true,
      id: 'Xbox 360',
      mapping: 'standard',
      axes: [0, 0, 0, 0],
      buttons: Array.from({ length: 17 }, (_, k) => ({ pressed: k === b, value: k === b ? 1 : 0 }))
    }));
  }, bs);
  await esperar(() => [...apertados.values()].some((s) => s.size), 3000);
  await noJogo(() => {
    window.pads = window.pads.map((p) => ({ ...p, buttons: p.buttons.map(() => ({ pressed: false, value: 0 })) }));
  });
  await esperar(() => ![...apertados.values()].some((s) => s.size), 3000);
  await dormir(140);
};
await noJogo(() => {
  torneio.quantos = 2;
  torneio.fases = [];
  inscritos = [0, 3].map((i, k) => ({ nome: 'P' + k, indice: i, skin: k, pc: false }));
  montarChave();
  {
    let g = 0;
    while (duplaDe(lutaDeAgora())[1].pc && g++ < 3) {
      passarDeFase(lutaDeAgora(), torneio.gente.indexOf(duplaDe(lutaDeAgora())[0]));
    }
    abrirChave();
  }
});
conferir('final entre as duas pessoas', await noJogo(() => NOME_DA_FASE[faseDeAgora().length] === 'Final' && !contraComputador));
await pads(13, -1);
await pads(-1, 13);
conferir(
  'cada controle é de uma pessoa',
  await noJogo(
    () =>
      (controles.j1 === 0 && controles.j2 === 1 && $('chave-texto').textContent === 'P0: controle 1 · P1: controle 2') ||
      $('chave-texto').textContent === 'P1: controle 1 · P0: controle 2'
  ),
  await noJogo(() => JSON.stringify([controles, $('chave-texto').textContent]))
);
await noJogo(() => {
  $('chave-lutar').focus();
});
await pads(0, -1);
conferir('A luta', (await tela()) === 'luta', await tela());

await fim();
