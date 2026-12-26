// Onde cada um pode ficar: ninguém atravessa o outro nem sai da tela, e a câmera acompanha.

/** @param {Lutador} a @param {Lutador} b */
function separar(a, b) {
  if (a.time === b.time || a.visita || b.visita) return;
  const espaco = (a.ficha.espaco ?? 35) + (b.ficha.espaco ?? 35);
  const distancia = Math.abs(a.x - b.x);
  if ([a, b].some((l) => l.preso || l.voltando || l.sumiu || l.espreitando || l.golpe?.corta || l.acao === 'esquivar' || (l.golpe?.salto && !l.noChao))) return;      // a esquiva e o salto atravessam
  if (!a.vivo || !b.vivo || distancia >= espaco || Math.abs(a.y - b.y) > 110) return;
  const empurrao = (espaco - distancia) / 2;
  const sentido = a.x <= b.x ? -1 : 1;
  a.x = limitarX(a.x + empurrao * sentido);
  b.x = limitarX(b.x - empurrao * sentido);
}

// Quem foge demais para na beirada da tela.
function manterNaTela() {
  const [esquerdo, direito] = pontas();
  const excesso = direito.x - esquerdo.x - DISTANCIA_MAXIMA;
  if (excesso <= 0) return;
  const parte = esquerdo.vx < 0 && direito.vx > 0 ? 0.5 : esquerdo.vx < 0 ? 1 : 0;
  esquerdo.x += excesso * parte;
  direito.x -= excesso * (1 - parte);
  esquerdo.baterNaBeirada();
  direito.baterNaBeirada();
}

// Quem está mais à esquerda e quem está mais à direita. Quem caiu só conta se era o último do time, ou se
// ninguém ficou de pé: na dupla, os dois podem cair juntos enquanto os parceiros esperam a vez.
/** @returns {[Lutador, Lutador]} */
function pontas() {
  const naLuta = luta.todos.filter((lutador) => !lutador.visita).sort((a, b) => a.x - b.x);
  const contam = naLuta.filter((lutador) => lutador.vivo || timeCaiu(lutador.time));
  const emFila = contam.length > 0 ? contam : naLuta;
  return [emFila[0], emFila[emFila.length - 1]];
}

// A câmera segue o ponto médio entre os dois, com um pouco de atraso.
function moverCamera() {
  const [a, b] = pontas();
  const alvo = Math.max(-mundo.sobra, Math.min(mundo.sobra, (a.x + b.x) / 2 - LARGURA / 2));
  camera += (alvo - camera) * 0.12;
}
