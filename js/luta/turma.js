// Quem está na luta. Na luta comum são dois, um de cada time. Alguns modos têm mais gente: por isso o
// resto do jogo não procura "o outro", e sim o rival de alguém.
//
//   luta.todos    -> quem está em cena agora
//   luta.reservas -> quem está esperando a vez, na luta em dupla
//   lutador.time  -> 1 ou 2
//   lutador.visita -> só veio ajudar (amigo.js): não conta como rival de ninguém

// O rival mais perto que ainda está de pé. Se todos caíram, o primeiro.
/** @param {Lutador} lutador @returns {Lutador} */
function rivalDe(lutador) {
  let melhor = null;
  for (const outro of luta.todos) {
    if (outro.time === lutador.time || outro.visita) continue;
    if (!melhor || (outro.vivo && (!melhor.vivo || Math.abs(outro.x - lutador.x) < Math.abs(melhor.x - lutador.x)))) melhor = outro;
  }
  return melhor;
}

/** @param {Lutador} lutador @returns {Lutador[]} */
const rivaisDe = (lutador) => luta.todos.filter((outro) => outro.time !== lutador.time && !outro.visita);

/** @param {number} time @returns {Lutador[]} */
const doTime = (time) => [...luta.todos, ...luta.reservas].filter((lutador) => lutador.time === time && !lutador.visita);
const timeCaiu = (time) => doTime(time).every((lutador) => !lutador.vivo);

// Quanto da vida o time ainda tem, de 0 a 1.
function vidaDoTime(time) {
  const soma = (nome) => doTime(time).reduce((total, lutador) => total + lutador[nome], 0);
  return soma('vida') / soma('vidaCheia');
}
