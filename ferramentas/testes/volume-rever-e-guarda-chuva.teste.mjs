// O volume de cada tipo de som, o botão de rever o replay e a torcida de guarda-chuva.
import { abrirJogo, dormir } from './base/jogo.mjs';

const { noJogo, testar, conferir, esperar, clicar, tecla, tela, cabe, foto, recarregar, cdp, fim } = await abrirJogo();
const cliqueDeVerdade = (id) => cdp('Runtime.evaluate', { expression: `document.getElementById('${id}').click()`, userGesture: true });

/* ==================== volume ==================== */

await testar('de fábrica, tudo soa como antes', () => VOLUME.musica === 0.5 && VOLUME.efeitos === 0.5 && VOLUME.vozes === 1);
await cliqueDeVerdade('opcoes');
await cabe('as opções cabem');
await foto('opcoes');
await clicar('Volume');
await cabe('a tela cabe', 'button, h2, p, label, input');
conferir('abre com a música marcada', await noJogo(() => telaAtual() === 'volume' && document.activeElement.id === 'volume-musica'));
await foto('tela');
await tecla('ArrowRight');
await tecla('KeyD');
await testar('as setas e o D aumentam', () => volumes.musica === 7 && VOLUME.musica === 0.7 && $('volume-musica').nextElementSibling.textContent === '70%');
await tecla('ArrowDown');
await tecla('ArrowLeft');
await testar('para baixo vai para os efeitos, e a esquerda diminui', () => document.activeElement.id === 'volume-efeitos' && volumes.efeitos === 9 && volumes.musica === 7 && Math.abs(VOLUME.efeitos - 0.45) < 1e-9);
await tecla('Enter');
await testar('Enter não tira do lugar', () => document.activeElement.id === 'volume-efeitos' && volumes.efeitos === 9);
await testar('a música toca nesta tela, no volume certo', async () => {
  cuidarDaMusica();
  await new Promise((pronto) => { setTimeout(pronto, 1500); });
  musica.baixaAte = 0;
  await new Promise((pronto) => { setTimeout(pronto, 900); });
  return Math.abs(musica.saida.gain.value - VOLUME_DA_MUSICA * 0.7) < 0.003 || [musica.nome, musica.saida?.gain.value];
});
await testar('o controle também muda', () => { telaDesde = -1000; $('volume-vozes').focus(); apertouNoControle('j1', 'esquerda'); apertouNoControle('j1', 'esquerda'); return volumes.vozes === 8 || volumes.vozes; });
await testar('muda também as vozes já carregadas', () => { const audio = pegarGravacao('j1', 'gabz', 'escolha'); mudarVolume('vozes', 3); const baixo = Math.abs(audio.volume - 0.3) < 1e-6 && !audio.muted; mudarVolume('vozes', 0); return (baixo && audio.muted && $('volume-vozes').nextElementSibling.textContent === 'Mudo') || [baixo, audio.muted, audio.volume]; });
await testar('efeitos no zero não tocam nada', () => { let tocou = 0; const era = EFEITOS.soco; EFEITOS.soco = () => { tocou++; }; mudarVolume('efeitos', 0); tocar('soco'); const nada = tocou; mudarVolume('efeitos', 4); EFEITOS.soco = era; return (nada === 0 && tocou === 1) || [nada, tocou]; });
await testar('com o som desligado, avisa, e aumentar liga de novo', () => {
  trocarSom();
  const avisou = $('volume-dica').textContent.includes('desligado');
  mudarVolume('efeitos', 3);
  const continua = !som.ligado;
  mudarVolume('efeitos', 5);
  return (avisou && continua && som.ligado && $('volume-dica').textContent === '') || [avisou, continua, som.ligado, $('volume-dica').textContent];
});
await testar('aumentar a música liga a música', () => { trocarMusica(); mudarVolume('musica', 6); const quieta = !musica.ligada; mudarVolume('musica', 8); return quieta && musica.ligada; });
await recarregar();
await testar('fica guardado', () => volumes.musica === 8 && volumes.efeitos === 5 && volumes.vozes === 0 && VOLUME.musica === 0.8 && VOLUME.vozes === 0);
await testar('guardado estragado não atrapalha', () => { guardar('firma-volumes', { musica: 40, efeitos: 'x', vozes: 2 }); const lidos = lerVolumes(); return lidos.musica === 5 && lidos.efeitos === 10 && lidos.vozes === 2; });
await noJogo(() => abrirMenu('opcoes'));
await clicar('Volume');
await clicar('Voltar ao padrão');
await testar('o padrão volta', () => volumes.musica === 5 && volumes.efeitos === 10 && volumes.vozes === 10 && VOLUME.vozes === 1);
await tecla('Escape');
conferir('Esc volta para Opções', await noJogo(() => telaAtual() === 'menu' && menuAberto === 'opcoes'));
await noJogo(() => { entrarNoModo('livre', true); cenario = CENARIOS[0]; comecarLuta(); acabarConversa(); pausar(); });
await cabe('a pausa cabe', 'button, h2');
await foto('pausa');
await clicar('Volume');
await testar('na pausa também abre, com a música do lugar', () => telaAtual() === 'volume' && qualMusica() === 'letreiro');
await foto('na-pausa');
await clicar('Pronto');
await testar('e volta para a pausa', () => (telaAtual() === 'pausa' && document.activeElement.id === 'volume-pausa' && luta !== null) || [telaAtual(), document.activeElement.id, telaDoVolume]);

/* ==================== rever o replay ==================== */

await noJogo(() => {
  window.requestAnimationFrame = () => 0;
  window.ate = (certo, limite = 900) => { let i = 0; while (!certo() && i < limite) { passo(); i++; } return certo() ? i : -1; };
  window.acabar = (jeito = 'nocaute') => {
    entrarNoModo('livre', true);
    escolhas.j1.indice = 6;
    escolhas.j2.indice = 2;
    comecarLuta();
    acabarConversa();
    Object.assign(luta, { fase: 'lutando', passos: 200 });
    luta.computadores.forEach((pc) => { pc.pensar = () => {}; });
    luta.j2.vida = 40;
    for (let i = 0; i < 80; i++) passo();
    if (jeito === 'tempo') luta.tempo = 1;
    else { luta.j2.vida = 0; luta.j2.mudarAcao('derrota', true); }
    passo();
  };
});
await testar('quem pulou vê de novo, e volta para o mesmo resultado', () => {
  acabar();
  ate(() => replay.tocando);
  for (let i = 0; i < 20; i++) passo();
  apertouNoFim('j1', 'soco');
  const [pulou, aparece, titulo] = [telaAtual() === 'fim', !$('rever').hidden, $('resultado').textContent];
  const [contas, estaLuta] = [JSON.stringify(lerPerfil()), luta];
  $('rever').click();
  const passando = replay.tocando && telaAtual() === 'luta' && palco.classList.contains('replay');
  desenharReplay(500);
  const durou = ate(() => telaAtual() === 'fim');
  const igual = luta === estaLuta && $('resultado').textContent === titulo && JSON.stringify(lerPerfil()) === contas && document.activeElement.id === 'rever' && !palco.classList.contains('replay');
  return (pulou && aparece && passando && durou > 100 && igual) || [pulou, aparece, passando, durou, igual];
});
await cabe('o resultado cabe com o botão');
await foto('resultado');
await testar('dá para rever quantas vezes quiser, e pular', () => {
  for (let vez = 0; vez < 3; vez++) {
    $('rever').click();
    for (let i = 0; i < 15; i++) passo();
    apertouNoFim('j1', 'direita');
    if (!replay.tocando) return 'andar pulou';
    apertouNoFim('j1', 'chute');
    if (telaAtual() !== 'fim' || replay.tocando) return vez;
  }
  return true;
});
await testar('uma fala no meio não deixa texto preso no resultado', () => { $('rever').click(); const antes = luta.numeros.length; escreverFala('j1', 'Teste'); const depois = luta.numeros.length; apertouNoFim('j1', 'soco'); ate(() => telaAtual() === 'fim'); return antes === depois; });
await testar('a revanche começa limpa', () => { $('revanche').click(); return replay.copias.length === 0 && !replay.visto && telaAtual() === 'luta'; });
await testar('no tempo esgotado não há o que rever', () => { acabar('tempo'); ate(() => telaAtual() === 'fim'); return $('rever').hidden; });
await testar('com o replay desligado, também não', () => { trocarReplay(); acabar(); ate(() => telaAtual() === 'fim'); const certo = $('rever').hidden; trocarReplay(); return certo; });
await testar('sair para o início solta as cópias', () => { acabar(); ate(() => telaAtual() === 'fim'); irAoInicio(); return replay.copias.length === 0 && !replay.tocando; });

/* ==================== guarda-chuva ==================== */

await noJogo(() => {
  window.verLugar = (pasta, cena, festa = 0) => {
    preparo.clear();
    for (const um of cena) preparo.add(um);
    entrarNoModo('livre', false);
    escolhas.j1.indice = 0;
    escolhas.j2.indice = 3;
    cenario = CENARIOS.find((um) => um.pasta === pasta);
    let quantos = 0;
    const era = desenharGuardaChuva;
    desenharGuardaChuva = (...tudo) => { quantos++; era(...tudo); };
    comecarLuta();
    acabarConversa();
    Object.assign(luta, { fase: 'lutando', passos: 200, festa });
    $('aviso').textContent = '';
    desenharLuta(1500);
    desenharGuardaChuva = era;
    return quantos;
  };
});
await testar('na chuva, todo mundo que assiste abre o seu', () => ['letreiro', 'fachada', 'ponto'].every((pasta) => verLugar(pasta, ['chuva']) === PERSONAGENS.length - 2));
await testar('sem chuva, ninguém', () => ['letreiro', 'fachada', 'ponto'].every((pasta) => verLugar(pasta, ['noite', 'vento', 'neblina', 'raios']) === 0));
await testar('embaixo do telhado também não', () => ['quadra', 'patio', 'sala', 'biblioteca', 'laboratorio'].every((pasta) => verLugar(pasta, ['chuva']) === 0));
await testar('cada pessoa tem uma cor', () => CORES_DO_GUARDA_CHUVA.length >= PERSONAGENS.length && new Set(CORES_DO_GUARDA_CHUVA.map(String)).size === CORES_DO_GUARDA_CHUVA.length && MAO_DO_GUARDA_CHUVA.length === 8);
for (const [pasta, cena, festa] of [['letreiro', ['chuva'], 0], ['fachada', ['chuva'], 200], ['ponto', ['chuva', 'noite'], 0], ['ponto', ['chuva'], 200]]) {
  await noJogo((...tudo) => { verLugar(...tudo); }, pasta, cena, festa);
  await dormir(80);
  await foto(`${pasta}-${cena.join('-')}${festa ? '-festa' : ''}`);
}
await testar('desenha sem demorar', () => {
  verLugar('letreiro', ['chuva'], 200);
  // A melhor de quatro medidas: o computador ocupado com outra coisa não conta como jogo lento.
  const cada = Math.min(...[0, 1, 2, 3].map(() => { const antes = performance.now(); for (let i = 0; i < 40; i++) desenharLuta(i * 16); return (performance.now() - antes) / 40; }));
  return cada < 16 || cada;
});

await fim();
