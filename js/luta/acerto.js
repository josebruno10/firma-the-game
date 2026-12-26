// Quando um golpe encosta: o dano, a pausa no impacto, o tremor, as faíscas, os avisos e os sons.

// Peso de cada golpe na tela: pausa no impacto, tremor e vibração do controle.
const IMPACTO = {
  soco: { congelar: 4, tremor: 4, faiscas: 8, vibra: 0.3 },
  chute: { congelar: 5, tremor: 6, faiscas: 10, vibra: 0.4 },
  rasteira: { congelar: 5, tremor: 5, faiscas: 10, vibra: 0.4 },
  voadora: { congelar: 5, tremor: 6, faiscas: 10, vibra: 0.4 },
  agarrar: { congelar: 6, tremor: 6, faiscas: 10, vibra: 0.6 },
  atacar: { congelar: 5, tremor: 6, faiscas: 12, vibra: 0.4 },
  forte: { congelar: 9, tremor: 13, faiscas: 20, vibra: 0.8 },
  especial: { congelar: 14, tremor: 18, faiscas: 34, vibra: 1 }
};

// Esquiva na hora certa: o golpe inteiro passa, o tempo para um instante e quem desviou pode responder.
/** @param {Lutador} atacante @param {Lutador} alvo @param {Golpe} golpe */
function desviarDoGolpe(atacante, alvo, golpe) {
  atacante.desviado = true;
  contarDesvio(alvo);
  gastarOnda(atacante);
  if (golpe.centraliza) atacante.maximo = 0;
  alvo.ganharChance('esquiva');
  alvo.ganharEnergia(8);
  if (alvo.vx * alvo.lado < 0) alvo.vx *= 0.3;       // recuando, para perto o bastante para responder
  anotarNoTreino({ atacante, desviou: true });
  luta.congelar = 8;
  escrever(alvo, 'Desviou!');
  for (let i = 0; i < 12; i++) {
    luta.faiscas.push({
      x: alvo.x, y: alvo.y - 30 - Math.random() * 110, cores: ['#ffffff', '#9ff0ea', '#5fdcd3'],
      vx: -6 + Math.random() * 12, vy: -3 + Math.random() * 3, vida: 14 + Math.random() * 10, tamanho: 6
    });
  }
  tocar('desvio');
  vibrar(quemE(alvo), 0.3, 80);
  atualizarPlacar();
}

// O golpe encostou: primeiro muda a vida e o que ele causa, depois vêm os avisos, as faíscas e os sons.
/** @param {Lutador} atacante @param {Lutador} alvo @param {Acerto} acerto */
function aplicarGolpe(atacante, alvo, acerto) {
  if (acerto.desviou) { desviarDoGolpe(atacante, alvo, acerto.golpe); return; }
  if (acerto.golpe.constrange) { constranger(atacante, alvo, acerto); return; }
  if (acerto.golpe.centraliza && !acerto.solto) { centralizar(atacante, alvo, acerto); return; }
  const solto = acerto.solto || acerto.junto;      // bateu sozinho, ou é o segundo que o mesmo golpe pega: não conta de novo
  const direcao = acerto.direcao ?? (atacante.x <= alvo.x ? 1 : -1);
  const { defendeu, dano, quebrou } = alvo.sofrer(acerto, direcao);
  contarGolpe(atacante, alvo, acerto.tipo, dano, defendeu, !solto && atacante.acertos === 0 && atacante.resposta === 'esquiva');
  if (!solto) {
    gastarOnda(atacante);
    atacante.contarAcerto(acerto.golpe, defendeu);
    atacante.podeEmendar = !acerto.golpe.arremate || atacante.jaAcertou;       // a pancada do fim não se perde no combo
  }
  if (!defendeu) prenderOuAdoecer(atacante, alvo, acerto, direcao);
  anotarNoTreino({
    atacante, tipo: acerto.tipo, golpe: acerto.golpe, defendeu, solto, resposta: solto ? '' : atacante.resposta,
    dano, combo: alvo.apanhou, primeiro: solto || atacante.acertos === 1
  });
  if (acerto.tipo !== 'especial') atacante.ganharEnergia(defendeu ? 5 : dano * 1.4);
  const absorveu = !defendeu && atacante.absorver(dano);
  soltarExtras(atacante, alvo, acerto.golpe, defendeu);

  /** @type {Pancada} */
  const pancada = {
    atacante, alvo, acerto, direcao, defendeu, quebrou, solto, absorveu,
    peso: IMPACTO[acerto.golpe.arremate && acerto.ultimo ? 'forte' : acerto.tipo],
    parcial: !solto && !atacante.jaAcertou && acerto.tipo !== 'especial',      // ainda vem outro acerto logo depois
    counter: !solto && atacante.resposta === 'esquiva',
    decisivo: !alvo.vivo || alvo.perdeuBarra
  };
  const silencio = pararOMundo(pancada);
  if (!defendeu) avisarAcerto(pancada);
  if (!defendeu && (solto || atacante.acertos === 1)) avisarResistencia(atacante, alvo, acerto.golpe);
  espalharFaiscas(pancada);
  tocarPancada(pancada, silencio);
  if (!silencio) atualizarPlacar();
}

// O que fica no outro depois do golpe: preso até o último acerto, sangrando, doente ou na mão do atacante.
/** @param {Lutador} atacante @param {Lutador} alvo @param {Acerto} acerto */
function prenderOuAdoecer(atacante, alvo, { tipo, golpe }, direcao) {
  if (alvo.vivo && !alvo.voltando) {
    if (!atacante.jaAcertou && tipo === 'especial' && !golpe.agarra) segurar(atacante, alvo, direcao);
    else if (golpe.sangra) { alvo.sangrando = golpe.sangra; alvo.radioativo = false; }
    if (golpe.contamina) contaminar(atacante, alvo);
  }
  if (golpe.agarra && !atacante.segurando) atacante.segurando = alvo.voltando ? null : alvo;      // com Ctrl + Z o outro escapa da mão
}

// Pétalas, vida de volta e janelas de terminal.
/** @param {Lutador} atacante @param {Lutador} alvo @param {Golpe} golpe */
function soltarExtras(atacante, alvo, golpe, defendeu) {
  if (!defendeu && atacante.ficha.petalas) soltarPetalas(atacante, alvo.x, alvo.y - 80, atacante.ficha.petalas);
  if (!defendeu && golpe.cura) curarDoGolpe(atacante, golpe.cura);
  if (!defendeu && golpe.resposta) abrirJanela(golpe.resposta, alvo);
  if (alvo.trocado > 0 && golpe.troca) abrirJanela('trocado', alvo, alvo.trocado);
  if (golpe.floresce) { florescer(atacante, alvo.x, alvo.y - 130); tocar('florir'); }
  if (alvo.voltando) { abrirJanela('desfazer', alvo, 60); tocar('desfazer'); }
}

// A pausa no impacto e o tremor. Devolve true no golpe que para tudo em silêncio e só depois abre o corte.
/** @param {Pancada} pancada */
function pararOMundo({ atacante, alvo, acerto, defendeu, parcial, counter, decisivo, peso }) {
  luta.congelar = defendeu ? 4 : decisivo ? 18 : parcial ? 3 : peso.congelar + (counter ? 6 : 0);
  luta.tremor = menosMovimento.matches || defendeu ? 0 : decisivo ? 20 : parcial ? 3 : peso.tremor + (counter ? 5 : 0);
  const passos = !defendeu && !alvo.voltando && acerto.golpe.silencio;
  if (!passos) return false;
  luta.corte = { alvo, de: atacante.inicioDoCorte, ate: atacante.x, y: alvo.y - 96, passos };
  luta.congelar = passos;
  luta.tremor = 0;
  return true;
}

// O que aparece escrito embaixo da vida, do mais importante para o menos.
/** @param {Pancada} pancada */
function avisarAcerto({ atacante, alvo, acerto, quebrou, solto, counter }) {
  luta.festa = 75;
  if (counter && !alvo.voltando && !alvo.perdeuBarra) narrar('counter');
  if (alvo.voltando) escrever(alvo, 'Ctrl + Z!');
  else if (alvo.perdeuBarra) escrever(atacante, 'Tirou uma barra!');
  else if (quebrou) escrever(atacante, 'Quebrou a defesa!');
  else if (solto) { /* o texto dela já aparece na arena */ }
  else if (atacante.acertos === 1 && atacante.resposta) escrever(atacante, counter ? 'Counter!' : 'Contra-ataque!');
  else if (atacante.acertos === 1) mostrarNome(atacante, acerto.golpe);
}

/** @param {Pancada} pancada */
function espalharFaiscas({ alvo, acerto, direcao, defendeu, parcial, absorveu, peso }) {
  const { topo, base } = acerto.area;
  const y = Math.max(alvo.y - 120, Math.min(alvo.y - 20, (topo + base) / 2));
  const cores = defendeu ? ['#ffffff', '#a8d8fa', '#4f9fe8'] : acerto.golpe.suspende ? ['#ffffff', '#8b8a9c', '#35323f'] : ['#fff0bd', '#ffc13b', '#dd5426'];
  for (let i = 0; i < (defendeu ? 8 : parcial ? 6 : peso.faiscas); i++) {
    luta.faiscas.push({
      x: alvo.x - direcao * (defendeu ? 40 : 15), y, cores,
      vx: direcao * (defendeu ? -1 : 1) * (1 + Math.random() * 8), vy: -5 + Math.random() * 7,
      vida: 14 + Math.random() * 12, tamanho: Math.random() < 0.4 ? 8 : 6
    });
  }
  if (!absorveu) return;
  for (let i = 0; i < 9; i++) {       // a vida roubada voa para quem bateu
    luta.faiscas.push({
      x: alvo.x, y: y - 10 + Math.random() * 40, cores: SANGUE,
      vx: -direcao * (5 + Math.random() * 6), vy: -4 + Math.random() * 3, vida: 16 + Math.random() * 10, tamanho: 6
    });
  }
  tocar('absorver');
}

// Som, voz de quem apanhou e vibração dos controles.
/** @param {Pancada} pancada @param {boolean} silencio */
function tocarPancada({ atacante, alvo, acerto, defendeu, quebrou, counter, decisivo, peso }, silencio) {
  if (!silencio) tocar(defendeu ? 'defesa' : decisivo ? 'nocaute' : counter ? 'counter' : quebrou ? 'quebra' : acerto.tipo);
  if (!alvo.vivo && alvo.ficha.despedida) abrirJanela(alvo.ficha.despedida, alvo, Infinity);
  if (!alvo.vivo) falar(quemE(alvo), alvo.ficha, 'derrota', 1, atacante.ficha);
  else if (!defendeu) falar(quemE(alvo), alvo.ficha, 'apanhar', LEVES.includes(acerto.tipo) ? 0.25 : 1);

  if (alvo.vivo) {
    vibrar(quemE(alvo), defendeu ? 0.2 : peso.vibra, defendeu ? 80 : 180);
    vibrar(quemE(atacante), peso.vibra * 0.4, 90);
  } else {
    vibrar('j1', 1, 500);
    vibrar('j2', 1, 500);
  }
}

// Vida que volta para quem bateu: sobe um "+" verde.
/** @param {Lutador} lutador */
function curarDoGolpe(lutador, quanto) {
  const antes = lutador.vida;
  lutador.curar(quanto);
  if (lutador.vida > antes) luta.numeros.push({ texto: `+${Math.round(lutador.vida - antes)}`, cor: '#9be36a', x: lutador.x, y: lutador.y - 190, vida: 40, tamanho: 44 });
}
