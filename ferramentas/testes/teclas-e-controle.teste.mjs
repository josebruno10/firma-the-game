// Trocar teclas e botões do controle, e andar nos menus pela direção.
import { abrirJogo, dormir } from './base/jogo.mjs';

const { noJogo, testar, esperar, conferir, cabe, tela, clicar, tecla, desce, sobe, foto, recarregar, cdp, fim } =
  await abrirJogo();

const pega = (dono, c) =>
  noJogo((dono, c) => $('comandos-linhas').querySelector(`[data-tecla="${dono} ${c}"]`).click(), dono, c).then(() => dormir(40));
const escrito = (dono, c) =>
  noJogo((dono, c) => $('comandos-linhas').querySelector(`[data-tecla="${dono} ${c}"]`).textContent, dono, c);
const foco = () => noJogo(() => document.activeElement.dataset.tecla ?? document.activeElement.textContent.trim().slice(0, 20));
const controle = async (...bs) => {
  await noJogo((bs) => {
    window.pads = [
      {
        index: 0,
        connected: true,
        id: 'Xbox 360',
        mapping: 'standard',
        axes: [0, 0, 0, 0],
        buttons: Array.from({ length: 17 }, (_, k) => ({ pressed: bs.includes(k), value: bs.includes(k) ? 1 : 0 }))
      }
    ];
  }, bs);
  await esperar((bs) => (bs.length ? bs.every((b) => apertados.get(0)?.has(b)) : !apertados.get(0)?.size), 1500, bs);
  await dormir(30);
};
await noJogo(() => {
  localStorage.clear();
  som.ligado = false;
});
// ---- a tabela de comandos, sem trocar
await noJogo(() => {
  abrirMenu('opcoes');
});
await dormir(80);
await foto('opcoes');
conferir(
  'sem opção de botões da tela no computador',
  !(await noJogo(() => $('menu-opcoes').textContent.includes('Botões da tela')))
);
await clicar('Comandos');
await dormir(80);
await foto('comandos');
await cabe('comandos cabe', 'button, h2, p, kbd');
conferir('12 linhas', (await noJogo(() => $('comandos-linhas').children.length)) === 12);
conferir(
  'tabela certa',
  (await noJogo(() =>
    [...$('comandos-linhas').children]
      .map((l) =>
        [...l.querySelectorAll('td')]
          .slice(0, 3)
          .map((c) => [...c.children].map((k) => k.textContent).join(''))
          .join(' ')
      )
      .join('|')
  )) === 'AD ←→ ◄►|WS ↑↓ ▲▼|F K X|G L A|H Ç Y|R I B|T O RT|Espaço Enter RB|Y P LT|V J LB|B U Back|C , LS',
  await noJogo(() =>
    [...$('comandos-linhas').children]
      .map((l) =>
        [...l.querySelectorAll('td')]
          .slice(0, 3)
          .map((c) => [...c.children].map((k) => k.textContent).join(''))
          .join(' ')
      )
      .join('|')
  )
);
conferir(
  'nada para clicar fora da troca',
  await noJogo(() => $('comandos-linhas').querySelectorAll('button').length === 0 && !$('teclas-padrao').offsetWidth)
);
await clicar('Voltar');
conferir('volta para opções', await noJogo(() => menuAberto === 'opcoes' && telaAtual() === 'menu'));
// ---- trocar
await clicar('Trocar as teclas');
await dormir(100);
await foto('trocar');
await cabe('troca cabe', 'button, h2, p, kbd');
conferir('foco na primeira', (await foco()) === 'j1 esquerda', await foco());
await tecla('KeyD');
conferir('D anda para o lado', (await foco()) === 'j1 direita', await foco());
await tecla('KeyS');
conferir('S desce', (await foco()).startsWith('j1 '), await foco());
await tecla('ArrowRight');
await pega('j1', 'soco');
conferir('espera', await noJogo(() => esperando?.comando === 'soco' && $('ajuda-aviso').textContent.includes('Aperte')));
await foto('esperando');
await tecla('KeyX');
conferir('soco no X', (await escrito('j1', 'soco')) === 'X');
conferir('foco fica nela', (await foco()) === 'j1 soco', await foco());
conferir('parou de esperar', await noJogo(() => esperando === null));
await pega('j1', 'chute');
await tecla('KeyX');
conferir(
  'X já era do soco: trocam',
  (await escrito('j1', 'chute')) === 'X' && (await escrito('j1', 'soco')) === 'G',
  (await escrito('j1', 'chute')) + (await escrito('j1', 'soco'))
);
await pega('j1', 'especial');
await tecla('KeyL');
conferir('troca com o outro jogador', (await escrito('j1', 'especial')) === 'L' && (await escrito('j2', 'chute')) === 'T');
await pega('j1', 'forte');
await tecla('KeyM');
conferir('M não pode', await noJogo(() => esperando !== null && $('ajuda-aviso').textContent.includes('outra função')));
await tecla('Escape');
conferir(
  'Esc só desiste',
  (await noJogo(() => esperando === null && telaAtual() === 'ajuda')) && (await escrito('j1', 'forte')) === 'R'
);
await pega('j1', 'defender');
await tecla('Enter');
await dormir(80);
conferir(
  'Enter como tecla nova, sem clicar de novo',
  (await noJogo(() => esperando === null)) && (await escrito('j1', 'defender')) === 'Enter',
  (await escrito('j1', 'defender')) + (await noJogo(() => String(esperando)))
);
await pega('j1', 'agarrar');
await tecla('Space');
await dormir(80);
conferir(
  'Espaço também',
  (await noJogo(() => esperando === null)) && (await escrito('j1', 'agarrar')) === 'Espaço',
  await escrito('j1', 'agarrar')
);
await cdp('Input.dispatchKeyEvent', { type: 'keyDown', code: 'KeyZ', key: 'z', windowsVirtualKeyCode: 90 });
await cdp('Input.dispatchKeyEvent', { type: 'keyUp', code: 'KeyZ', key: 'z' });
await pega('j1', 'esquivar');
await cdp('Input.dispatchKeyEvent', { type: 'keyDown', code: 'Slash', key: ';', text: ';', windowsVirtualKeyCode: 191 });
await cdp('Input.dispatchKeyEvent', { type: 'keyUp', code: 'Slash', key: ';' });
await dormir(50);
conferir('escreve o que o teclado diz', (await escrito('j1', 'esquivar')) === ';', await escrito('j1', 'esquivar'));
await testar('ninguém sem tecla', () => {
  const faltam = [];
  for (const d of ['j1', 'j2'])
    for (const l of LINHAS_DOS_COMANDOS) for (const c of l.comandos) if (!teclaDe(d, c)) faltam.push(d + c);
  return faltam.length === 0 || faltam;
});
await foto('trocadas');
// ---- na luta
await noJogo(() => {
  mostrarTela('inicio');
  entrarNoModo('livre');
  escolhas.j1.indice = 0;
  escolhas.j2.indice = 2;
  contraComputador = false;
  comecarLuta();
  acabarConversa();
  luta.fase = 'lutando';
  luta.passos = 200;
});
await dormir(120);
await tecla('KeyG');
conferir('G agora é soco', await esperar(() => luta.j1.acao === 'soco', 300));
await esperar(() => luta.j1.livre && luta.j1.descanso === 0, 3000);
await dormir(60);
await tecla('KeyX');
conferir('X agora é chute', await esperar(() => luta.j1.acao === 'chute', 300));
await esperar(() => luta.j1.livre, 3000);
await dormir(100);
await tecla('KeyF');
await dormir(60);
conferir('F não faz mais nada', await noJogo(() => luta.j1.acao === 'parado'), await noJogo(() => luta.j1.acao));
await desce('Enter');
await dormir(60);
conferir('segurar a defesa nova', await noJogo(() => luta.j1.comandos.defender === true && !luta.j2.comandos.defender));
await sobe('Enter');
await dormir(50);
conferir('solta', await noJogo(() => !luta.j1.comandos.defender));
// ---- nos menus
await noJogo(() => {
  irAoInicio();
});
await dormir(80);
await noJogo(() => {
  $('um-jogador').focus();
});
await tecla('Enter');
await dormir(80);
conferir('Enter confirma nos menus', (await tela()) === 'dificuldade', await tela());
await noJogo(() => {
  irAoInicio();
  $('dois-jogadores').click();
});
await dormir(150);
conferir(
  'as dicas mudam',
  await noJogo(() => document.querySelector('.tela--selecao').textContent).then((x) => x.includes('Enter') && x.includes('G')),
  await noJogo(() => document.querySelector('.tela--selecao').textContent.replace(/\s+/g, ' ').slice(-160))
);
await foto('selecao');
await noJogo(() => {
  entrarNoModo('tutorial');
  escolhas.j1.indice = 2;
  comecarTutorial(true);
  irParaPasso(luta.treino.passos.findIndex((p) => p.titulo === 'Soco'));
});
await dormir(120);
conferir(
  'tutorial mostra a nova',
  await noJogo(() => $('passo-teclas').textContent === 'G'),
  await noJogo(() => $('passo-teclas').textContent)
);
await recarregar();
conferir(
  'ficou guardado',
  (await noJogo(() => escritoNaTecla('j1', 'soco'))) === 'G' && (await noJogo(() => escritoNaTecla('j1', 'esquivar'))) === ';'
);
// ---- controle
await noJogo(() => {
  som.ligado = false;
});
await controle(13);
await controle();
await noJogo(() => {
  abrirMenu('opcoes');
});
await clicar('Trocar as teclas');
await dormir(80);
await foto('controle');
conferir(
  'coluna do controle vira botão',
  (await noJogo(() => $('comandos-linhas').querySelectorAll('[data-tecla^=controle]').length)) === 10,
  await noJogo(() => $('comandos-linhas').querySelectorAll('[data-tecla^=controle]').length)
);
await pega('controle', 'soco');
await controle(7);
conferir(
  'soco no RT',
  (await escrito('controle', 'soco')) === 'RT' && (await escrito('controle', 'especial')) === 'X',
  (await escrito('controle', 'soco')) + (await escrito('controle', 'especial'))
);
conferir('segurar não troca de novo', await noJogo(() => esperando === null));
await controle();
await noJogo(() => {
  $('comandos-linhas').querySelector('[data-tecla="j2 soco"]').focus();
});
await controle(15);
await controle();
conferir('o direcional anda na tabela', (await foco()) === 'controle soco', await foco());
await controle(13);
await controle();
conferir('e desce', (await foco()) === 'controle chute', await foco());
await noJogo(() => {
  $('comandos-linhas').querySelector('[data-tecla="controle agarrar"]').focus();
});
await controle(0);
conferir('A escolhe', await noJogo(() => esperando?.comando === 'agarrar'));
await controle();
await controle(12);
conferir('direcional não vale', await noJogo(() => esperando?.comando === 'agarrar'));
await controle();
await controle(9);
conferir('Start desiste', await noJogo(() => esperando === null && telaAtual() === 'ajuda'));
await controle();
await noJogo(() => {
  $('comandos-linhas').querySelector('[data-tecla="controle chute"]').focus();
});
await controle(0);
await controle();
await controle(1);
await controle();
conferir(
  'chute no B, forte no A',
  (await escrito('controle', 'chute')) === 'B' && (await escrito('controle', 'forte')) === 'A',
  (await escrito('controle', 'chute')) + (await escrito('controle', 'forte'))
);
await noJogo(() => {
  irAoInicio();
  $('um-jogador').focus();
});
await dormir(200);
await controle(0);
await dormir(60);
conferir('A continua confirmando no menu', (await tela()) === 'dificuldade', await tela());
await controle();
await dormir(150);
await controle(1);
await dormir(60);
conferir('B continua voltando', (await tela()) === 'inicio', await tela());
await controle();
await noJogo(() => {
  entrarNoModo('livre');
  escolhas.j1.indice = 0;
  escolhas.j2.indice = 2;
  comecarLuta();
  acabarConversa();
  luta.computadores = [];
  luta.fase = 'lutando';
  luta.passos = 200;
});
await dormir(100);
await controle(7);
conferir('RT soca', await esperar(() => luta.j1.acao === 'soco', 400), await noJogo(() => luta.j1.acao));
await controle();
await esperar(() => luta.j1.livre && luta.j1.descanso === 0, 3000);
await dormir(60);
await controle(1);
conferir('B chuta', await esperar(() => luta.j1.acao === 'chute', 400), await noJogo(() => luta.j1.acao));
await controle();
await controle(9);
conferir('Start pausa', (await tela()) === 'pausa');
await controle();
await noJogo(() => {
  entrarNoModo('tutorial');
  escolhas.j1.indice = 2;
  comecarTutorial(true);
  usouAparelho('controle');
  irParaPasso(luta.treino.passos.findIndex((p) => p.titulo === 'Soco'));
});
await dormir(120);
conferir(
  'desenho do controle acende o RT',
  await noJogo(() =>
    [...$('desenho-controle').querySelectorAll('g')]
      .filter((g) => getComputedStyle(g).opacity === '1' || g.classList.length)
      .map((g) => g.dataset.indice ?? g.dataset.usa)
      .join()
  ).then((x) => x.includes('7')),
  await noJogo(() =>
    [...$('desenho-controle').querySelectorAll('g')]
      .map((g) => (g.dataset.indice ?? g.dataset.usa) + ':' + g.getAttribute('class'))
      .join()
  )
);
await foto('tutorial');
// ---- padrão
await noJogo(() => {
  irAoInicio();
  abrirMenu('opcoes');
});
await clicar('Trocar as teclas');
await clicar('Voltar ao padrão');
conferir(
  'volta tudo',
  await noJogo(
    () =>
      JSON.stringify(teclado.mapa) === JSON.stringify(TECLAS_PADRAO) &&
      JSON.stringify(BOTOES) === JSON.stringify(BOTOES_PADRAO) &&
      escritoNaTecla('j1', 'soco') === 'F'
  )
);
await testar('guardado estragado não derruba', () => {
  localStorage.setItem('firma-teclas', '{{');
  localStorage.setItem('firma-controle', '7');
  return true;
});
await recarregar();
conferir(
  'abre com o padrão',
  (await noJogo(() => escritoNaTecla('j2', 'atacar'))) === 'Ç' && (await noJogo(() => BOTOES[0])) === 'chute',
  await noJogo(() => JSON.stringify([escritoNaTecla('j2', 'atacar'), BOTOES]))
);
// ---- andar nos menus pela direção de verdade
await noJogo(() => {
  window.pads = [];
  $('um-jogador').focus();
});
const anda = async (...cs) => {
  const r = [];
  for (const c of cs) {
    await tecla(c);
    r.push(await noJogo(() => document.activeElement.id || document.activeElement.textContent.trim().slice(0, 12)));
  }
  return r.join();
};
const casa = await anda('KeyS', 'KeyS', 'KeyD', 'KeyD', 'KeyA', 'KeyW', 'KeyW');
conferir('início em duas direções', casa.startsWith('rapida,modos,dois-jogadores') && casa.endsWith('rapida,um-jogador'), casa);
await testar('todo botão se alcança pelo teclado', () => {
  const ruins = [];
  for (const [abre, nome] of [
    [() => irAoInicio(), 'inicio'],
    [() => abrirMenu('modos'), 'modos'],
    [() => abrirMenu('malucos'), 'malucos'],
    [() => abrirMenu('treino'), 'treino'],
    [() => abrirMenu('perfil'), 'perfil'],
    [() => abrirMenu('opcoes'), 'opcoes'],
    [() => abrirTitulos(), 'titulos'],
    [() => abrirTrocaDeTeclas(), 'teclas'],
    [() => abrirNumeros(), 'numeros'],
    [() => abrirInscricao(), 'inscricao']
  ]) {
    abre();
    const todos = [...document.querySelectorAll('.tela--' + telaAtual() + ' :is(button,input):not([disabled])')].filter(
      (b) => b.offsetParent
    );
    const chegou = new Set([document.activeElement === document.body ? todos[0] : document.activeElement]);
    const fila = [...chegou];
    while (fila.length) {
      const de = fila.pop();
      for (const d of ['cima', 'baixo', 'esquerda', 'direita']) {
        de.focus();
        moverFoco(d);
        const a = document.activeElement;
        if (!chegou.has(a)) {
          chegou.add(a);
          fila.push(a);
        }
      }
    }
    const faltam = todos.filter((b) => !chegou.has(b)).map((b) => b.id || b.textContent.trim().slice(0, 14));
    if (faltam.length) ruins.push(nome + ': ' + faltam.join());
  }
  return ruins.length === 0 || ruins;
});

await fim();
