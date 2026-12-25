// O acaso da luta. Tudo que é sorteado e muda o resultado (o que o computador faz, para onde o quadrado
// quica, onde cai cada pétala) sai daqui, e não de Math.random. Com a mesma semente os sorteios se
// repetem iguais, e é assim que o desafio do dia é o mesmo para todo mundo. O que é só enfeite, como as
// faíscas, continua no Math.random.
let semente = 1;

/** @param {number} [numero] sem número, cada luta é diferente */
function semear(numero = Date.now()) { semente = numero | 0; }

// Um número de 0 a 1, sem chegar no 1 (gerador mulberry32).
function acaso() {
  semente = (semente + 0x6D2B79F5) | 0;
  let t = Math.imul(semente ^ (semente >>> 15), semente | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** @template T @param {T[]} lista @returns {T} */
const sortear = (lista) => lista[Math.floor(acaso() * lista.length)];
