// A música de 8 bits, as dicas entre as lutas, a luta rápida e a troca de amigo no arcade.
import { abrirJogo, dormir } from './base/jogo.mjs';

const { noJogo, testar, conferir, clicarEm, clicar, tecla, tela, cabe, foto, recarregar, esperar, cdp, fim } = await abrirJogo();

/* ==================== música ==================== */

await testar('uma para o menu, uma por lugar, uma para o chefão e uma para o gigachad', () => ['menu', 'chefao', 'gigachad', ...CENARIOS.map(({ pasta }) => pasta)].every((nome) => MUSICAS[nome]) && Object.keys(MUSICAS).length === CENARIOS.length + 3);
await testar('as partes têm quatro compassos certinhos', () => {
  const ruins = Object.entries(MUSICAS).flatMap(([nome, { a, b, baixo, bateria, ordem }]) => [
    ...[a, b].map(({ melodia, acordes }, i) => [nome + 'ab'[i], lerNotas(melodia).reduce((soma, [, tempos]) => soma + tempos, 0) === 32 && acordes.split(' ').length === 4]),
    [`${nome} baixo`, /^[158-]{8}$/.test(baixo)], [`${nome} bateria`, /^[ksh-]{8}$/.test(bateria)], [`${nome} ordem`, /^[ab]+$/.test(ordem)]
  ]).filter(([, certo]) => !certo).map(([nome]) => nome);
  return ruins.length === 0 || ruins;
});
await testar('todas as notas existem', () => Object.values(MUSICAS).every(({ a, b }) => [a, b].every((parte) => { const { melodia, acordes } = lerParte(parte); return melodia.every((nota) => !nota || Number.isFinite(emHertz(nota[0]))) && acordes.flat().every(Number.isFinite); })));
await cdp('Runtime.evaluate', { expression: "document.getElementById('opcoes').click()", userGesture: true });      // o som só começa com um clique de verdade
conferir('começa sozinha depois do primeiro clique', await esperar(() => musica.nome === 'menu' && musica.passo > 4, 6000), await noJogo(() => [musica.nome, som.contexto?.state]));
await cabe('as opções cabem na tela');
await foto('opcoes');
await clicar('Música');
await testar('desliga em Opções, sem desligar o resto', () => !musica.ligada && som.ligado && musica.saida === null && lerGuardado('firma-musica', true) === false);
await dormir(120);
await testar('e continua desligada', () => musica.nome === '');
await clicar('Música');
conferir('liga de novo', await esperar(() => musica.nome === 'menu', 3000));
await noJogo(() => { entrarNoModo('livre', true); cenario = CENARIOS[6]; escolhas.j1.indice = 0; escolhas.j2.indice = 1; comecarLuta(); acabarConversa(); luta.computadores = []; });
conferir('na luta toca a do lugar', await esperar(() => musica.nome === 'laboratorio', 3000), await noJogo(() => musica.nome));
await testar('acelera nos últimos 20 segundos', () => {
  luta.fase = 'lutando';
  const cada = (tempo) => { luta.tempo = tempo; const antes = musica.quando; tocarPasso(); return musica.quando - antes; };
  const [normal, rapido] = [cada(60 * 60), cada(15 * 60)];
  luta.tempo = 60 * 60;
  return Math.abs(rapido / normal - 0.8) < 0.01 || [normal, rapido];
});
await noJogo(() => pausar());
conferir('para na pausa', await esperar(() => musica.nome === '', 2000));
await testar('contra o chefão é outra', () => { mostrarTela('luta'); escolhas.j2.indice = 8; comecarLuta(); acabarConversa(); luta.j2.trocarDeModo(); return qualMusica() === 'chefao'; });
await testar('com o Lucas de gigachad é um phonk, e só enquanto dura', () => {
  escolhas.j1.indice = 4;
  escolhas.j2.indice = 1;
  comecarLuta();
  acabarConversa();
  const antes = qualMusica();
  luta.j1.trocarDeModo();
  const durante = qualMusica();
  luta.j1.trocarDeModo();
  return (antes === cenario.pasta && durante === 'gigachad' && qualMusica() === cenario.pasta) || [antes, durante, qualMusica()];
});
await testar('uma voz ou um toque deixa ela baixinha', () => { musica.baixaAte = 0; tocarEntrada('ze'); return musica.baixaAte > som.contexto.currentTime; });
await testar('sem som, sem música', () => { const era = som.ligado; som.ligado = false; cuidarDaMusica(); const calada = musica.saida === null; som.ligado = era; return calada; });
await testar('é mais baixa que os golpes', () => VOLUME_DA_MUSICA < 0.1);

/* ==================== dicas ==================== */

await testar('tem uma contra cada larper', () => PERSONAGENS.every(({ pasta }) => DICAS_CONTRA[pasta]));
await testar('nenhuma sai com pedaço faltando', () => {
  dicasNaFila = [];
  const todas = DICAS.map(() => proximaDica());
  const ruins = todas.filter((texto) => /undefined|null|\?\?\?|\(\)/.test(texto) || texto.length > 125);
  return (ruins.length === 0 && new Set(todas).size === DICAS.length) || ruins;
});
await testar('quem perde recebe uma sobre quem ganhou', () => { const sorteio = Math.random; Math.random = () => 0.1; const dica = proximaDica('carol'); Math.random = sorteio; return dica === DICAS_CONTRA.carol; });
await noJogo(() => { luta.j1.vida = 0; luta.j1.mudarAcao('derrota'); luta.fase = 'lutando'; acabarLuta(); mostrarResultado(); });
await testar('aparece no resultado', () => $('dica-fim').textContent.startsWith('Dica ') && $('dica-fim').offsetWidth > 0);
await cabe('o resultado cabe na tela');

/* ==================== luta rápida ==================== */

await noJogo(() => { localStorage.removeItem('firma-ultima'); irAoInicio(); });
await testar('sem nenhuma luta guardada, sorteia', () => $('rapida-quem').textContent === 'Sorteada');
await clicarEm('#rapida');
await testar('e já começa lutando, sem conversa', () => telaAtual() === 'luta' && luta.fase === 'preparar' && contraComputador && luta.j1.ficha !== luta.j2.ficha);
await noJogo(() => {
  irAoInicio();
  entrarNoModo('livre', false);
  escolhas.j1.indice = 7;
  escolhas.j2.indice = 4;
  roupas.j1[7] = 2;
  cenario = CENARIOS[5];
  comecarLuta();
  irAoInicio();
  Object.assign(escolhas.j1, { indice: 0 });
  roupas.j1[7] = 0;
  cenario = CENARIOS[0];
});
await testar('mostra quem é a última', () => $('rapida-quem').textContent === 'Kevyn x Lucas' || $('rapida-quem').textContent);
await clicarEm('#rapida');
await testar('repete larpers, roupa, lugar e quantas pessoas', () => (luta.j1.ficha.pasta === 'kevyn' && luta.j2.ficha.pasta === 'lucas' && luta.j1.skin === 2 && cenario === CENARIOS[5] && !contraComputador) || [luta.j1.ficha.pasta, luta.j1.skin, cenario.pasta]);
await recarregar();
await testar('vale depois de fechar o jogo', () => $('rapida-quem').textContent === 'Kevyn x Lucas');
await testar('uma guardada estragada não quebra', () => { guardar('firma-ultima', { j1: 'alguem', j2: 'ze', lugar: 'refeitorio' }); mostrarRapida(); return $('rapida-quem').textContent === 'Sorteada'; });
await testar('arcade e outros modos não trocam a última', () => { guardar('firma-ultima', {}); entrarNoModo('arcade'); escolhas.j1.indice = 1; comecarSubida(); lutarNoArcade(); return ultimaLuta() === null; });

/* ==================== amigo no arcade ==================== */

await noJogo(() => { subida = null; entrarNoModo('arcade'); escolhas.j1.indice = 1; ajudantes.j1 = 'gabz'; comecarSubida(); subida.etapa = 3; subida.derrotas = 2; });
await testar('a escada diz quem é o amigo', () => $('arcade-amigo').textContent === 'Amigo: Gabz' && $('dica-arcade').textContent.length > 10);
await cabe('a escada cabe na tela');
await clicarEm('#arcade-amigo');
conferir('abre a escolha', (await tela()) === 'amigo', await tela());
await testar('já marca o de agora', () => /** @type {any} */ (document.activeElement).dataset.pasta === 'gabz');
await clicar('Carol');
await testar('troca sem recomeçar', () => (telaAtual() === 'arcade' && subida.amigo === 'carol' && subida.etapa === 3 && subida.derrotas === 2) || [telaAtual(), subida?.etapa]);
await clicarEm('#arcade-amigo');
await tecla('Escape');
await testar('Esc volta sem trocar', () => telaAtual() === 'arcade' && subida.amigo === 'carol' && subida.etapa === 3);
await noJogo(() => { lutarNoArcade(); acabarConversa(); luta.fase = 'lutando'; luta.j1.vida = 0; luta.j1.mudarAcao('derrota'); acabarLuta(); mostrarResultado(); });
await testar('perdeu: o botão aparece no resultado', () => !$('trocar-amigo').hidden && $('trocar').hidden);
await foto('perdeu-no-arcade');
await noJogo(() => { lutarNoArcade(); acabarConversa(); luta.fase = 'lutando'; luta.j2.vida = 0; luta.j2.mudarAcao('derrota'); acabarLuta(); mostrarResultado(); });
await testar('ganhou: não aparece', () => $('trocar-amigo').hidden);
await fim();
