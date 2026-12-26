// Todas as missões de combo são possíveis, e o treino livre mede certo.
import { abrirJogo, dormir } from './base/jogo.mjs';

const { noJogo, testar, esperar, conferir, cabe, tela, clicar, tecla, foto, fim } = await abrirJogo();

await noJogo(() => {
  localStorage.clear();
  som.ligado = false;
  window.quadro = requestAnimationFrame;
  window.jogaMissao = (d) => {
    const { j1, j2 } = luta;
    const inicio = luta.treino.indice;
    const { golpes } = luta.treino.passos[inicio];
    let k = 0;
    j1.x = 420;
    j2.x = 420 + d;
    for (let i = 0; i < 700; i++) {
      const t = luta.treino;
      if (t.indice !== inicio || t.pronto > 0 || telaAtual() !== 'luta') return true;
      const acordado = Boolean(t.passos[inicio].acordado);
      if (luta.congelar <= 0 && k < golpes.length && acordado === (j1.ficha !== j1.fichaDoComeco)) {
        const g = golpes[k];
        const depoisDaCaixa = golpes[k - 1] === 'atacar' && j1.fichaDoComeco.pasta === 'vitor';
        const pode =
          k === 0
            ? j1.livre && (g === 'voadora' || j1.noChao)
            : depoisDaCaixa
              ? j1.livre && j1.descanso === 0 && j2.apanhou > 0
              : j1.podeEmendar && (!j1.golpe?.aereo || j1.noChao);
        if (g === 'voadora') {
          if (j1.noChao && j1.livre) j1.comandos.pular = 2;
          else if (j1.vy > 7) {
            j1.comandos.chute = 3;
            k++;
          }
          j1.comandos.direita = d > 100;
        } else if (pode) {
          j1.comandos.abaixar = g === 'rasteira';
          j1.comandos[g === 'rasteira' ? 'chute' : g] = 3;
          j1.comandos.direita = k > 0;
          passo();
          if (j1.atacando && j1.quadro === 0) k++;
          continue;
        } else if (depoisDaCaixa) j1.comandos.direita = j2.x - j1.x > 95;
      }
      if (k > 0 && j1.livre && j1.noChao && j2.apanhou === 0 && !luta.caixas.length) break;
      passo();
    }
    for (const c of SEGURADOS) j1.comandos[c] = false;
    for (let i = 0; i < 200; i++) passo();
    return false;
  };
});
// ---- todas as missões, de todo mundo
await testar('todas são possíveis', () => {
  window.requestAnimationFrame = () => 0;
  const ruins = [];
  let feitas = 0;
  for (let q = 0; q < PERSONAGENS.length; q++) {
    abrirMissoes();
    escolhas.j1.indice = q;
    comecarMissoes(0);
    const total = luta.treino.passos.length;
    for (let m = 0; m < total; m++) {
      if (luta.treino.indice !== m) return 'indice ' + [q, m, luta.treino.indice];
      let foi = false;
      for (const d of [84, 100, 120, 95, 110, 140, 75, 170]) {
        if (jogaMissao(d)) {
          foi = true;
          break;
        }
      }
      if (!foi) {
        ruins.push(PERSONAGENS[q].pasta + ' ' + luta.treino.passos[m].golpes.join(' '));
        irParaPasso(m + 1);
      } else {
        feitas++;
        for (let i = 0; i < 500 && telaAtual() === 'luta' && luta.treino.indice === m; i++) passo();
      }
    }
    if (telaAtual() !== 'formado') return 'nao acabou ' + q;
  }
  window.requestAnimationFrame = quadro;
  requestAnimationFrame(ciclo);
  window.feitasNoTotal = feitas;
  return ruins.length === 0 || ruins;
});
await testar('todas guardadas', () => {
  const total = PERSONAGENS.reduce((soma, ficha) => soma + missoesDe(ficha).length, 0);
  return quantasMissoes() === `${total} de ${total}` || quantasMissoes();
});
conferir('título mestre', (await noJogo(() => Object.keys(lerPerfil().ganhas).join())) === 'missoes');
await dormir(200);
await foto('fim');
await cabe('fim cabe');
conferir('sem rever o básico', await noJogo(() => $('formado-basico').hidden));
await clicar('Treinar com outro');
conferir('volta para as missões', await noJogo(() => telaAtual() === 'selecao' && modo === 'missoes'));
conferir('todos com o visto', await noJogo(() => document.querySelectorAll('.treinada').length === PERSONAGENS.length));
// ---- como aparece
await noJogo(() => {
  localStorage.removeItem('firma-missoes');
  abrirMissoes();
  escolhas.j1.indice = 3;
  comecarMissoes();
});
await dormir(200);
await foto('primeira');
await cabe('painel cabe');
conferir(
  'número',
  (await noJogo(() => $('passo-numero').textContent)) === 'O Baiano, missão 1 de 8',
  await noJogo(() => $('passo-numero').textContent)
);
await noJogo(() => {
  window.requestAnimationFrame = () => 0;
});
await dormir(80);
await noJogo(() => {
  irParaPasso(7);
  luta.treino.feitos = 3;
  mostrarPasso();
  desenharLuta(0);
});
await dormir(150);
await foto('longa');
await cabe('a maior cabe');
conferir(
  '3 acesas de 5',
  (await noJogo(() => document.querySelectorAll('.peca--feita').length + '/' + document.querySelectorAll('.peca').length)) ===
    '3/5'
);
await noJogo(() => {
  window.requestAnimationFrame = quadro;
  requestAnimationFrame(ciclo);
});
await testar('defesa e golpe errado zeram', () => {
  irParaPasso(1);
  const { j1 } = luta;
  const passa = (...a) => {
    luta.treino.acertos = a.map((x) => ({ atacante: j1, primeiro: true, defendeu: false, ...x }));
    luta.j2.apanhou = 1;
    luta.treino.passos[1].feito(luta.treino);
    return luta.treino.feitos;
  };
  const r = [
    passa({ tipo: 'soco' }),
    passa({ tipo: 'soco' }),
    passa({ tipo: 'soco' }),
    passa({ tipo: 'soco' }),
    passa({ tipo: 'forte' }),
    passa({ tipo: 'soco' }),
    passa({ tipo: 'soco', defendeu: true })
  ];
  return r.join() === '1,2,1,2,0,1,0' || r.join();
});
await testar('o boneco escapou: zera', () => {
  const t = luta.treino;
  t.feitos = 2;
  t.acertos = [];
  luta.j2.apanhou = 0;
  t.passos[1].feito(t);
  return t.feitos === 0;
});
await testar('pular vai até o fim', () => {
  irParaPasso(7);
  irParaPasso(8);
  return (
    telaAtual() === 'formado' &&
    $('formado-titulo').textContent.includes('0 de 8') &&
    $('formado-repetir').textContent.includes('faltam')
  );
});
await testar('tutorial continua com os botões dele', () => {
  entrarNoModo('tutorial');
  escolhas.j1.indice = 2;
  comecarTutorial(false);
  irParaPasso(99);
  return telaAtual() === 'formado' && !$('formado-basico').hidden && $('formado-repetir').textContent === 'Repetir';
});
// ---- treino livre
await noJogo(() => {
  irAoInicio();
});
await clicar('Treino');
await dormir(100);
await foto('menu');
await cabe('menu cabe');
await clicar('Treino livre');
conferir('escolha', (await tela()) === 'selecao');
await noJogo(() => {
  escolhas.j1.indice = 2;
  confirmar('j1');
});
conferir('pergunta do boneco', (await noJogo(() => $('titulo-selecao').textContent)) === 'Quem vai ser o boneco?');
await noJogo(() => {
  escolhas.j2.indice = 1;
  confirmar('j1');
});
await esperar(() => telaAtual() === 'cenario', 2000);
await noJogo(() => {
  marcarLugar(1);
  confirmarLugar();
  acabarConversa();
});
await esperar(() => luta.fase === 'lutando', 3000);
await dormir(700);
await foto('livre');
await cabe('medidor cabe');
await testar('não conta no perfil e não tem computador', () => luta.conta === null && luta.treino !== null);
await testar('mede combo e dano', () => {
  window.requestAnimationFrame = () => 0;
  const { j1, j2 } = luta;
  for (let i = 0; i < 60; i++) passo();
  j1.x = 420;
  j2.x = 505;
  j1.comandos.soco = 3;
  let k = 0;
  let perdeu = 0;
  let maior = 0;
  const seq = ['chute', 'forte'];
  for (let i = 0; i < 120; i++) {
    if (j1.podeEmendar && k < 2 && luta.congelar <= 0) j1.comandos[seq[k++]] = 3;
    const antes = j2.vida;
    passo();
    if (j2.apanhou > 0 && j2.vida < antes) perdeu += antes - j2.vida;
    maior = Math.max(maior, j2.apanhou);
  }
  const p = ['golpe', 'combo', 'dano', 'melhor'].map((x) => Number($('medidor-' + x).textContent));
  return (k === 2 && p[1] === maior && p[2] === perdeu && p[3] === perdeu && perdeu > 15) || [p, perdeu, maior, k];
});
await testar('o tempo não anda e ninguém cai', () => {
  const antes = luta.tempo;
  for (let i = 0; i < 4000; i++) {
    if (i % 40 === 0) {
      luta.j2.x = luta.j1.x + 80;
      luta.j1.comandos.forte = 3;
    }
    passo();
  }
  return luta.fase === 'lutando' && luta.tempo === antes && luta.j2.vivo;
});
await testar('cada boneco faz o dele', () => {
  const { j2, j1 } = luta;
  const r = {};
  BONECOS.forEach((b, i) => {
    treinoLivre.boneco = i;
    soltarBoneco();
    j2.limpar();
    j2.mudarAcao('parado', true);
    j1.x = 300;
    j2.x = 700;
    const vistos = new Set();
    for (let k = 0; k < 700; k++) {
      if (b.nome === 'defende se puder' && k % 60 === 0) {
        j1.x = j2.x - 85;
        j1.lado = 1;
        j1.comandos.soco = 3;
      }
      if (b.nome === 'esquivando' && k % 60 === 0) {
        j1.x = j2.x - 85;
        j1.lado = 1;
        j1.comandos.forte = 3;
      }
      passo();
      vistos.add(j2.acao);
    }
    r[b.nome] = [...vistos];
  });
  treinoLivre.boneco = 0;
  const tem = (n, ...a) => a.every((x) => r[n].includes(x));
  return (
    (tem('abaixado', 'abaixar') &&
      tem('pulando', 'pular') &&
      tem('defendendo', 'defender') &&
      tem('defende se puder', 'dano', 'defender') &&
      tem('esquivando', 'esquivar') &&
      tem('atacando', 'soco', 'chute', 'forte') &&
      r.parado.every((a) => a === 'parado') &&
      r.lutando.length >= 3 &&
      r.lutando.some((a) => ['soco', 'chute', 'atacar', 'forte', 'rasteira', 'agarrar'].includes(a))) ||
    r
  );
});
await testar('amigo quantas vezes quiser', () => {
  soltarBoneco();
  const { j1 } = luta;
  let vezes = 0;
  luta.congelar = 14;               // na pausa do impacto ninguém chega: o pedido espera ela acabar
  for (let k = 0; k < 3; k++) {
    for (let i = 0; i < 250 && !(luta.congelar === 0 && luta.amigos[1].usado === false && luta.todos.length === 2 && j1.livre); i++) passo();
    j1.comandos.chamar = 2;
    passo();
    if (luta.todos.length === 3) vezes++;
  }
  for (let i = 0; i < 300; i++) passo();
  return vezes === 3 || vezes;
});
await testar('barra sempre cheia e desligada', () => {
  treinoLivre.barra = true;
  for (let i = 0; i < 5; i++) passo();
  const a = luta.j1.energia;
  treinoLivre.barra = false;
  luta.j1.energia = 0;
  for (let i = 0; i < 5; i++) passo();
  const b = luta.j1.energia;
  treinoLivre.barra = true;
  return (a === 100 && b === 0) || [a, b];
});
await noJogo(() => {
  window.requestAnimationFrame = quadro;
  requestAnimationFrame(ciclo);
  treinoLivre.areas = true;
  soltarBoneco();
  luta.j1.x = 420;
  luta.j2.x = 510;
});
await dormir(150);
await noJogo(() => {
  luta.j1.comandos.chute = 3;
});
await esperar(() => luta.j1.acao === 'chute' && luta.j1.quadro >= luta.j1.golpe.quadroAcerto, 1500);
await foto('areas');
await dormir(300);
await tecla('Escape');
await dormir(100);
conferir('pausa', (await tela()) === 'pausa');
conferir('ajustes na pausa', await noJogo(() => !$('pausa-treino').hidden));
await foto('pausa');
await cabe('pausa cabe');
await clicar('Boneco');
conferir('muda o boneco', (await noJogo(() => $('treino-boneco').textContent)) === 'Boneco: abaixado');
await clicar('Ver a área');
conferir('desliga as áreas', (await noJogo(() => treinoLivre.areas)) === false);
await clicar('Continuar');
conferir('boneco abaixado', await esperar(() => luta.j2.acao === 'abaixar', 5000));
await tecla('Escape');
await clicar('Trocar larper');
conferir('trocar', await noJogo(() => telaAtual() === 'selecao' && modo === 'treinolivre'));
await tecla('Escape');
conferir('volta ao menu', (await noJogo(() => menuAberto)) === 'treino');
await testar('na luta comum a pausa não tem ajustes', () => {
  treinoLivre.boneco = 0;
  entrarNoModo('livre');
  escolhas.j1.indice = 1;
  escolhas.j2.indice = 2;
  comecarLuta();
  acabarConversa();
  pausar();
  return $('pausa-treino').hidden && !palco.classList.contains('medindo');
});

await fim();
