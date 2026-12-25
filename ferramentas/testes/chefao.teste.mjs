// O chefão do arcade: ordem dos adversários, níveis e a Forma Suprema.
import { abrirJogo, dormir } from './base/jogo.mjs';

const { noJogo, testar, esperar, foto, fim } = await abrirJogo();

await noJogo(() => {
  som.ligado = false;
});
await testar('chefão sempre por último', () =>
  PERSONAGENS.every((p, i) => {
    for (let k = 0; k < 20; k++) {
      subida = null;
      entrarNoModo('arcade');
      escolhas.j1.indice = i;
      comecarSubida();
      const d = subida.degraus;
      const u = d.at(-1);
      const c = PERSONAGENS[u.indice].pasta;
      if (
        d.length !== PERSONAGENS.length - 1 ||
        new Set(d.map((x) => x.indice)).size !== d.length ||
        d.some((x) => x.indice === i) ||
        !u.chefe ||
        d.slice(0, -1).some((x) => x.chefe) ||
        c !== (p.pasta === 'professor' ? 'ze' : 'professor') ||
        u.nivel !== 3 ||
        !CENARIOS[u.lugar]
      )
        return false;
    }
    return true;
  })
);
await testar('níveis sobem, do primeiro ao último, sem pular nenhum', () => {
  const niveis = subida.degraus.map((d) => d.nivel);
  const certo =
    niveis[0] === 0 &&
    niveis.at(-1) === 3 &&
    niveis.every((n, i) => i === 0 || n - niveis[i - 1] === 0 || n - niveis[i - 1] === 1);
  return certo || niveis.join('');
});
await noJogo(() => {
  subida = null;
  entrarNoModo('arcade');
  escolhas.j1.indice = 0;
  comecarSubida();
});
await dormir(500);
await foto('escada0');
await noJogo(() => {
  subida.etapa = subida.degraus.length - 1;
  abrirEscada();
});
await dormir(700);
await foto('escada7');
await testar('nome completo na escada', () => $('arcade-texto').textContent.startsWith('Rafael “The Professor” Moreira · '));
await testar('título', () => $('arcade-titulo').textContent === 'Última luta: o chefão' || $('arcade-titulo').textContent);
await noJogo(() => {
  $('arcade-lutar').click();
});
await dormir(200);
await testar(
  'chefe em Go desde o começo',
  () =>
    (luta.j2.ficha === PERSONAGENS.find((f) => f.pasta === 'professor').acordado &&
      luta.j2.velocidade === luta.j2.ficha.velocidade &&
      luta.abertura === 'Chefão!' &&
      luta.computadores[0].nivel.nome === 'Insano' &&
      $('corte2').querySelector('img').src.includes('arte-acordado')) || [luta.abertura, luta.j2.velocidade]
);
await noJogo(() => {
  window.ditos = [];
  window.dizer = escrever;
  window.escrever = (l, f) => {
    ditos.push(f);
    dizer(l, f);
  };
  acabarConversa();
});
await esperar(() => luta.fase === 'lutando');
await esperar(() => luta.passos > 130);
await foto('chefe');
await testar('anuncia a forma', () => ditos.includes('Forma Suprema!') || ditos);
await noJogo(() => {
  luta.j2.vida = 0;
});
await esperar(() => telaAtual() === 'fim', 10000);
await dormir(400);
await foto('chefefim');
await testar(
  'botão final',
  () =>
    ($('revanche').textContent === 'Ver o final' && $('trocar').hidden && $('trocar-lugar').hidden && $('outro-nivel').hidden) ||
    $('revanche').textContent
);
await noJogo(() => {
  $('revanche').click();
});
await dormir(300);
await testar('final', () => telaAtual() === 'campeao');
await noJogo(() => {
  irAoInicio();
  subida = null;
  entrarNoModo('arcade');
  escolhas.j1.indice = 8;
  comecarSubida();
  subida.etapa = subida.degraus.length - 1;
  abrirEscada();
});
await dormir(500);
await foto('escadaprof');
await noJogo(() => {
  $('arcade-lutar').click();
});
await testar('contra o Professor, o Zé de espada acesa', () => luta.j2.ficha === PERSONAGENS[0].acordado);
await noJogo(() => {
  irAoInicio();
  $('um-jogador').click();
  $('niveis').children[2].click();
});
await testar(
  'luta comum continua',
  () => modo === 'livre' && contraComputador && $('titulo-selecao').textContent === 'Escolha seu larper'
);
await noJogo(() => {
  irAoInicio();
  $('dois-jogadores').click();
});
await testar('dois jogadores', () => modo === 'livre' && !contraComputador);

await fim();
