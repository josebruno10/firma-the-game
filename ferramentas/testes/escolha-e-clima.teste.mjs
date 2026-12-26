// O ponto forte e o fraco na escolha, os botões do clima, a quadra de noite, o césio que brilha e o guarda-chuva do avesso.
import { abrirJogo, dormir } from './base/jogo.mjs';

const { noJogo, testar, cabe, foto, fim } = await abrirJogo();

/* ==================== ponto forte e ponto fraco ==================== */

await testar('todo larper tem os dois escritos', () => PERSONAGENS.every(({ bom, ruim }) => bom && ruim));
await noJogo(() => { entrarNoModo('livre', false); abrirSelecao(); escolhas.j1.indice = 4; escolhas.j2.indice = 8; atualizarCartas(); });
await testar('com 2 jogadores aparecem os dois', () => $('pontos').children.length === 2 && $('pontos').textContent.includes(PERSONAGENS[4].ruim) && $('pontos').textContent.includes(PERSONAGENS[8].bom));
await testar('nenhum par passa da largura nem quebra linha', () => {
  const ruins = [];
  for (let i = 0; i < PERSONAGENS.length; i++) for (let j = 0; j < PERSONAGENS.length; j++) {
    escolhas.j1.indice = i;
    escolhas.j2.indice = j;
    mostrarPontos();
    const [caixa, tela] = [$('pontos'), $('palco')].map((um) => um.getBoundingClientRect());
    const altos = [...$('pontos').querySelectorAll('span')].map((um) => um.getBoundingClientRect().height);
    if (caixa.left < tela.left || caixa.right > tela.right || Math.max(...altos) > Math.min(...altos) * 1.5) ruins.push([i, j]);
  }
  return ruins.length === 0 || ruins;
});
await cabe('a escolha inteira cabe na tela');
await foto('escolha');
await testar('contra o computador, primeiro só o seu', () => { entrarNoModo('livre', true); abrirSelecao(); return $('pontos').children.length === 1; });

/* ==================== botões do clima ==================== */

await noJogo(() => { preparo.clear(); abrirCenarios(); });
await testar('sem nada, avisa que não tem nada ligado', () => $('ligados').textContent.startsWith('Nada ligado'));
await testar('ligou, aparece na lista e no botão', () => {
  $('preparo').children[0].click();
  $('preparo').children[6].click();
  const [noite, chuva] = [...$('preparo').children].map((um) => getComputedStyle(um, '::after').content);
  return ($('ligados').textContent === 'Ligado: Noite + Melhor de 3' && noite.includes('LIGADO') && chuva.includes('desligado')) || [$('ligados').textContent, noite, chuva];
});
await cabe('a tela do lugar cabe');
await foto('lugar');

/* ==================== na luta ==================== */

await noJogo(() => {
  som.ligado = false;
  window.requestAnimationFrame = () => 0;
  window.cena = (pasta, clima) => {
    preparo.clear();
    for (const um of clima) preparo.add(um);
    cenario = CENARIOS.find((um) => um.pasta === pasta);
    escolhas.j1.indice = 4;
    escolhas.j2.indice = 0;
    comecarLuta();
    acabarConversa();
    Object.assign(luta, { fase: 'lutando', passos: 200, computadores: [] });
    luta.j1.x = 300;
    luta.j2.x = 700;
    $('aviso').textContent = '';
    desenharLuta(1000);
    return luta;
  };
  /** Quanta luz tem no retângulo, de 0 a 255, por cor. */
  window.luz = (x, y, w, h) => {
    const { data } = ctx.getImageData(x, y, w, h);
    const soma = [0, 0, 0];
    data.forEach((v, i) => { if (i % 4 < 3) soma[i % 4] += v; });
    return soma.map((v) => v / (data.length / 4));
  };
});
await testar('de noite, a quadra é mais clara que antes e mais escura que de dia', () => {
  const media = () => luz(0, 380, 1024, 180).reduce((a, b) => a + b);
  cena('quadra', []);
  const dia = media();
  cena('quadra', ['noite']);
  const agora = media();
  const { tempo } = cenario;
  cenario.tempo = { ...tempo, escuro: undefined };
  desenharLuta(1000);
  const antes = media();
  cenario.tempo = tempo;
  return (antes * 1.2 < agora && agora < dia * 0.95) || [antes, agora, dia];
});
await noJogo(() => { cena('quadra', ['noite']); });
await dormir(60);
await foto('quadra-de-noite');
await testar('os refletores acendem um por um antes do "Lutem!"', () => {
  preparo.clear();
  preparo.add('noite');
  cenario = CENARIOS.find((um) => um.pasta === 'quadra');
  comecarLuta();
  const tocou = [];
  const era = tocar;
  tocar = (nome, ...resto) => { tocou.push(nome); era(nome, ...resto); };
  const naConversa = [luta.fase, luzesAcesas(cenario)].join();
  acabarConversa();
  const acesas = [];
  const claro = [];
  while (luta.fase === 'preparar') {
    darPasso();
    if (luta.passos % 10 === 5) { desenharLuta(1000); acesas.push(luzesAcesas(cenario)); claro.push(Math.round(luz(0, 380, 1024, 180)[1])); }
  }
  tocar = era;
  const sobe = claro.every((v, i) => i === 0 || v >= claro[i - 1]) && claro[5] > claro[0] * 1.2;
  return (naConversa === 'conversa,0' && acesas.join() === '0,1,2,3,4,5' && sobe && tocou.filter((nome) => nome === 'refletor').length === 5) || [naConversa, acesas, claro, tocou];
});
await testar('do segundo round em diante já começam acesos', () => {
  const era = serie.round;
  serie.round = 2;
  luta.fase = 'preparar';
  luta.passos = 1;
  const acesas = luzesAcesas(cenario);
  serie.round = era;
  return acesas === 5 || acesas;
});
await noJogo(() => { luta.fase = 'preparar'; luta.passos = 25; desenharLuta(1000); });
await dormir(60);
await foto('refletores-acendendo');
await testar('o contaminado ilumina em volta, só de noite', () => {
  const verde = (clima, doente) => { const l = cena('fachada', clima); if (doente) Object.assign(l.j2, { radioativo: true, sangrando: 300 }); desenharLuta(1000); return luz(780, 430, 60, 60)[1]; };
  const [noite, brilha, dia, igual] = [verde(['noite'], false), verde(['noite'], true), verde([], false), verde([], true)];
  return (brilha > noite + 15 && Math.abs(dia - igual) < 2) || [noite, brilha, dia, igual];
});
await noJogo(() => { const l = cena('fachada', ['noite']); Object.assign(l.j2, { radioativo: true, sangrando: 300 }); desenharLuta(1000); });
await dormir(60);
await foto('cesio-de-noite');
await testar('com chuva e vento, cada um tem a sua hora de virar; sem vento, ninguém', () => {
  let viradas = 0;
  let abertos = 0;
  const era = desenharGuardaChuva;
  desenharGuardaChuva = (c, quem, quadro, avesso) => { if (avesso) viradas++; else abertos++; era(c, quem, quadro, avesso); };
  cena('letreiro', ['chuva', 'vento']);
  viradas = abertos = 0;
  for (let t = 0; t < 6500; t += 500) desenharLuta(t);
  const comVento = [viradas, abertos];
  cena('letreiro', ['chuva']);
  viradas = 0;
  for (let t = 0; t < 6500; t += 500) desenharLuta(t);
  desenharGuardaChuva = era;
  return (comVento[0] > 10 && comVento[1] > comVento[0] && viradas === 0) || [comVento, viradas];
});
await noJogo(() => { cena('letreiro', ['chuva', 'vento']); desenharLuta(4100); });
await dormir(60);
await foto('guarda-chuva-do-avesso');

await fim();
