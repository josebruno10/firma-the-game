// Melhor de três, finalização cômica e replay do golpe final.
import { abrirJogo } from './base/jogo.mjs';

const { noJogo, testar, foto, fim } = await abrirJogo();

await noJogo(() => {
  window.requestAnimationFrame = () => 0;
  window.montar = (cena = [], modoDaVez = 'livre') => {
    preparo.clear();
    for (const um of cena) preparo.add(um);
    entrarNoModo(modoDaVez, true);
    escolhas.j1.indice = 0;
    escolhas.j2.indice = 2;
    cenario = CENARIOS[0];
    comecarLuta();
    acabarConversa();
    comecou();
  };
  window.comecou = () => Object.assign(luta, { fase: 'lutando', passos: 200, computadores: luta.computadores });
  // um lado derruba o outro com um soco de verdade
  window.nocaute = (time) => {
    comecou();
    luta.computadores.forEach((pc) => { pc.pensar = () => {}; });
    const [bate, cai] = time === 1 ? [luta.j1, luta.j2] : [luta.j2, luta.j1];
    cai.vida = 1;
    for (let i = 0; i < 80; i++) passo();
    bate.x = cai.x - 90 * (cai.x > 200 ? 1 : -1);
    cai.vida = 1;
    cai.desfaz = 0;
    for (let i = 0; i < 60 && luta.fase !== 'acabou'; i++) { bate.comandos.soco = 3; passo(); }
    return luta.fase === 'acabou' && luta.venceu === time;
  };
  window.depois = (quantos) => { while (luta.passos - luta.fim < quantos) passo(); };      // sem contar a pausa do impacto
  window.ate = (certo, limite = 900) => { let i = 0; while (!certo() && i < limite) { passo(); i++; } return certo() ? i : -1; };
  Math.random = ((sorteio) => () => (window.sempre ?? sorteio()))(Math.random);
});

/* ==================== melhor de três ==================== */

await testar('desligada, uma vitória acaba a luta', () => { window.sempre = 0.9; replay.ligado = false; montar(); const deu = nocaute(1); ate(() => telaAtual() === 'fim'); return deu && telaAtual() === 'fim' && $('serie').hidden; });
await testar('ligada, a primeira vitória só vale um round', () => {
  montar(['tres']);
  const [abriu, marcas] = [luta.abertura, !$('serie').hidden];
  const antes = lerPerfil().com.ze?.lutas ?? 0;
  const deu = nocaute(1);
  const semFinal = !daParaFinalizar();
  ate(() => serie.round === 2);
  return (abriu === 'Round 1' && marcas && deu && semFinal && telaAtual() === 'luta' && luta.fase === 'preparar' && luta.abertura === 'Round 2' && luta.j2.parteDaVida === 1 &&
    $('serie1').querySelectorAll('.ganho').length === 1 && (lerPerfil().com.ze?.lutas ?? 0) === antes) || [abriu, marcas, deu, semFinal, luta.fase, luta.abertura];
});
await foto('round-2');
await testar('empate repete o round sem dar ponto', () => {
  comecou();
  luta.tempo = 1;
  luta.j1.vida = luta.j1.vidaCheia;
  luta.j2.vida = luta.j2.vidaCheia;
  luta.computadores.forEach((pc) => { pc.pensar = () => {}; });
  passo();
  const empate = luta.fase === 'acabou' && luta.venceu === 0;
  ate(() => serie.round === 3);
  return empate && serie.vitorias[1] === 1 && serie.vitorias[2] === 0 && serie.round === 3;
});
await testar('um a um leva ao round final', () => { const deu = nocaute(2); ate(() => serie.round === 4); return (deu && luta.abertura === 'Round final') || luta.abertura; });
await testar('quem faz dois ganha, e a luta conta uma vez só no perfil', () => {
  const antes = lerPerfil().com.ze?.lutas ?? 0;
  const deu = nocaute(1);
  ate(() => telaAtual() === 'fim');
  return (deu && telaAtual() === 'fim' && $('detalhe').textContent === '2 rounds a 1' && lerPerfil().com.ze.lutas === antes + 1) || [$('detalhe').textContent, lerPerfil().com.ze.lutas, antes];
});
await testar('o tempo soma todos os rounds', () => luta.antes > 0 && tempoDaLuta() > TEMPO_DE_LUTA * 60 - luta.tempo);
await testar('a revanche começa do zero', () => { noModo('seguir')(); return serie.round === 1 && serie.vitorias[1] === 0 && luta.antes === 0; });
await testar('sair no meio não deixa resto', () => { nocaute(1); ate(() => serie.round === 2); irAoInicio(); montar(); return !serie.vale && serie.round === 1; });
await testar('na dupla também vale', () => {
  preparo.clear();
  preparo.add('tres');
  entrarNoModo('dupla', true);
  duplas = { j1: [{ indice: 0, skin: 0 }, { indice: 1, skin: 0 }], j2: [{ indice: 2, skin: 0 }, { indice: 3, skin: 0 }] };
  comecarLuta();
  acabarConversa();
  comecou();
  for (const lutador of doTime(2)) lutador.vida = 0;
  luta.j2.mudarAcao('derrota', true);
  passo();
  ate(() => serie.round === 2);
  return (serie.round === 2 && luta.reservas.length === 2 && doTime(2).every(({ vivo }) => vivo)) || [serie.round, luta.fase];
});

/* ==================== finalização ==================== */

for (const [golpe, tipo] of [['soco', 'estrela'], ['chute', 'bola'], ['atacar', 'carimbo'], ['forte', 'balao'], ['especial', 'galinha'], ['agarrar', 'galinha']]) {
  await testar(`${golpe}: ${tipo}`, (qual, esperado) => {
    montar();
    nocaute(1);
    pedirFinal('j1', qual);
    const cedo = luta.final;
    depois(46);
    const convite = $('aviso').textContent;
    apertouNoFim('j1', qual);
    const veio = luta.final?.tipo;
    pedirFinal('j1', 'soco');       // um só por luta
    for (let i = 0; i < FINALIZACOES[esperado].dura - 5; i++) { passo(); desenharLuta(i * 16); }
    const texto = $('aviso').textContent;
    const passos = ate(() => telaAtual() === 'fim');
    for (let i = 0; i < 5; i++) desenharLuta(i);
    return (!cedo && convite === 'Finalize!' && veio === esperado && luta.final.tipo === esperado && texto === FINALIZACOES[esperado].texto && passos >= 0 && passos < 10) || [Boolean(cedo), convite, veio, texto, passos];
  }, golpe, tipo);
}
await foto('galinha');
await testar('sem apertar nada, a luta segue sozinha', () => { montar(); nocaute(1); const passos = ate(() => telaAtual() === 'fim'); return (!luta.final && passos > 90 && passos < 150) || passos; });
await testar('quem perdeu não finaliza', () => { montar(); nocaute(2); depois(60); pedirFinal('j1', 'soco'); return luta.final === null; });
await testar('o computador faz às vezes', () => { window.sempre = 0.1; montar(); nocaute(2); depois(70); const fez = Boolean(luta.final); window.sempre = 0.9; montar(); nocaute(2); depois(70); return fez && !luta.final; });
await testar('no tempo esgotado não tem', () => { montar(); luta.j2.vida -= 9; luta.tempo = 1; passo(); for (let i = 0; i < 60; i++) passo(); return luta.fase === 'acabou' && !daParaFinalizar() && $('aviso').textContent === 'Tempo!'; });
await testar('na sobrevivência, só quando a fila acaba', () => {
  entrarNoModo('sobrevivencia');
  escolhas.j1.indice = 0;
  comecarFila();
  const deu = nocaute(1);
  for (let i = 0; i < 60; i++) passo();
  return deu && !daParaFinalizar();
});

/* ==================== replay ==================== */

await testar('depois do nocaute, passa o golpe de novo e só então mostra o resultado', () => {
  replay.ligado = true;
  montar();
  nocaute(1);
  const ate1 = ate(() => replay.tocando);
  const [vida, x] = [luta.j2.vida, luta.j2.x];
  const deVerdade = luta;
  const primeira = replay.copias[0].luta.fase;
  const ultima = replay.copias.at(-1).luta.fase;
  desenharReplay(1000);
  const intacta = luta === deVerdade && lente.zoom === 1 && palco.classList.contains('replay');
  const durou = ate(() => telaAtual() === 'fim');
  return (ate1 > 0 && primeira === 'lutando' && ultima === 'acabou' && intacta && luta.j2.vida === vida && luta.j2.x === x && durou > 100 && durou < 240 && !palco.classList.contains('replay')) || [ate1, primeira, ultima, intacta, durou];
});
await testar('as cópias não mudam junto com a luta', () => {
  montar();
  luta.j2.vida = 50;
  for (let i = 0; i < 40; i++) { luta.j1.comandos.direita = true; passo(); }
  const [a, b] = [replay.copias[0].luta, replay.copias.at(-1).luta];
  return a.j1 !== luta.j1 && a.todos[0] === a.j1 && a.j1.x < b.j1.x && a.j1 instanceof Lutador;
});
await testar('um golpe pula, andar não', () => {
  montar();
  nocaute(1);
  ate(() => replay.tocando);
  for (let i = 0; i < 20; i++) passo();
  apertouNoFim('j1', 'direita');
  const seguiu = replay.tocando;
  apertouNoFim('j1', 'soco');
  return seguiu && !replay.tocando && telaAtual() === 'fim';
});
await testar('todos os quadros se desenham, em qualquer luta', () => {
  for (let quem = 0; quem < PERSONAGENS.length; quem++) {
    montar(['noite', 'chuva', 'perigos']);
    escolhas.j1.indice = quem;
    comecarLuta();
    acabarConversa();
    comecou();
    const pc = [new Computador(luta.j1, DIFICULDADES[3]), new Computador(luta.j2, DIFICULDADES[3])];
    luta.computadores = [];
    luta.j1.vida = luta.j2.vida = 60;
    for (let i = 0; i < 5000 && luta.fase === 'lutando'; i++) { if (!luta.congelar) { pc[0].pensar(luta.j2); pc[1].pensar(luta.j1); } passo(); }
    if (luta.venceu && ate(() => replay.tocando) < 0) return [quem, luta.fase, luta.venceu];
    for (let i = 0; replay.tocando; i++) { if (i % 6 === 0) desenharReplay(performance.now()); passo(); }
  }
  return true;
});
await testar('guarda poucos passos e solta tudo no fim', () => { montar(); luta.computadores = []; for (let i = 0; i < 90; i++) passo(); const inteiro = replay.copias.length; luta.j2.vida = 50; for (let i = 0; i < 400; i++) passo(); const cheio = replay.copias.length; irAoInicio(); montar(); return (inteiro === 0 && cheio === REPLAY.antes + REPLAY.depois && replay.copias.length === 0) || cheio; });
await testar('desligado, vai direto', () => { trocarReplay(); montar(); nocaute(1); const passos = ate(() => telaAtual() === 'fim'); const certo = passos < 150 && replay.copias.length === 0; trocarReplay(); return certo || passos; });
await testar('no treino não grava', () => { entrarNoModo('treinolivre'); comecarLuta(); acabarConversa(); comecou(); for (let i = 0; i < 60; i++) passo(); return replay.copias.length === 0; });
await fim();
