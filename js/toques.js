// O toque de entrada: uma musiquinha de 8 bits para cada pessoa. Toca quando ela é escolhida e quando a câmera
// fecha nela antes da luta. Quem já gravou aquela fala entra com a própria voz, sem o toque.
//
// Para mudar o de alguém, troque as notas. A letra é a nota (c d e f g a b = dó ré mi fá sol lá si), # sobe meio
// tom, o número é a oitava (5 é mais agudo que 4), - é silêncio e :3 deixa a nota três vezes mais comprida.
//   tempo -> segundos de cada nota             forma -> o som: 'square', 'triangle' ou 'sawtooth'
//   baixo -> a segunda voz, mais grave, que toca junto
// Cada toque dura cerca de 1 segundo (de 0,9 a 1,2), e o baixo tem o mesmo comprimento das notas.

/** @type {Record<string, { tempo: number, forma: OscillatorType, notas: string, baixo: string }>} */
const TOQUES = {
  ze: { tempo: 0.1, forma: 'triangle', notas: 'g4 c5 e5 b5:2 a5 g5 e5 c6:3', baixo: 'c3:3 a2:3 f2:2 c3:3' },
  vitor: { tempo: 0.09, forma: 'square', notas: 'c5 g4 e5 g4 c5 g4 g5 e5 c6:4', baixo: 'c3 - c3 - a2 - g2 - c3:4' },
  carol: { tempo: 0.095, forma: 'sawtooth', notas: 'a4 c5 e5 a5 g#5 a5 b5 c6:4', baixo: 'a2:4 e3:3 a2:4' },
  baiano: { tempo: 0.1, forma: 'square', notas: 'd4 - d4 e4 - d4 - e4:2 d4:2', baixo: 'd2:2 a2 d2:2 a2:2 d2:4' },
  lucas: { tempo: 0.095, forma: 'sawtooth', notas: 'e3 e3 g3 e3 a3 g3 b3:2 e4:3', baixo: 'e2:4 a2:2 b2:2 e2:3' },
  ana: { tempo: 0.1, forma: 'triangle', notas: 'f5 - e5 c5 - a4 b4 c5:4', baixo: 'f3:4 g3:3 a3:4' },
  gabz: { tempo: 0.095, forma: 'square', notas: 'd5 c#5 d5 a4 f5 e5 d5:2 a5:3', baixo: 'd3:4 a2:4 d2:3' },
  kevyn: { tempo: 0.09, forma: 'square', notas: 'a4 b4 - a4 b4 - a4 b4 c5 b4:3', baixo: 'f3:3 g3:3 a3:3 g3:3' },
  professor: { tempo: 0.095, forma: 'sawtooth', notas: 'c4 c4 g4 d#4 f4 g4 a#4 c5:4', baixo: 'c2:3 d#2:2 f2:2 c2:4' }
};
const VOLUME_DO_TOQUE = 0.13;

const SEMITONS = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
function emHertz(nota) {
  const [, letra, sobe, oitava] = /^([a-g])(#?)(\d)$/.exec(nota);
  return 440 * 2 ** ((SEMITONS[letra] + (sobe ? 1 : 0) - 9) / 12 + Number(oitava) - 4);
}

/** 'g4 b5:2 -' vira a lista de [nota, quantos tempos]. @param {string} notas @returns {[string, number][]} */
const lerNotas = (notas) => notas.split(' ').map((escrita) => {
  const [nota, tempos = '1'] = escrita.split(':');
  return [nota, Number(tempos)];
});

/** Quantos segundos dura o toque de uma pessoa. @param {string} pasta */
const duracaoDoToque = (pasta) => (TOQUES[pasta] ? lerNotas(TOQUES[pasta].notas).reduce((total, [, tempos]) => total + tempos, 0) * TOQUES[pasta].tempo : 0);

/** O volume do toque que está no ar, para dar para parar no meio. @type {GainNode | null} */
let toqueNoAr = null;

/** @param {string} pasta @param {number} [atraso] segundos até começar */
function tocarEntrada(pasta, atraso = 0) {
  const toque = TOQUES[pasta];
  if (!toque || !prepararSom()) return;
  calarToque();
  if (VOLUME.efeitos > 0) abaixarMusica(atraso + duracaoDoToque(pasta));
  const c = som.contexto;
  const saida = toqueNoAr = c.createGain();
  saida.gain.value = VOLUME_DO_TOQUE * VOLUME.efeitos;
  saida.connect(c.destination);
  for (const [notas, forma, volume] of /** @type {[string, OscillatorType, number][]} */ ([[toque.notas, toque.forma, 1], [toque.baixo, 'triangle', 1.5]])) {
    let quando = c.currentTime + atraso;
    for (const [nota, tempos] of lerNotas(notas)) {
      const dura = tempos * toque.tempo;
      if (nota !== '-') {
        const oscilador = c.createOscillator();
        const ganho = c.createGain();
        oscilador.type = forma;
        oscilador.frequency.value = emHertz(nota);
        ganho.gain.setValueAtTime(volume, quando);
        ganho.gain.exponentialRampToValueAtTime(0.01, quando + dura * 0.98);
        oscilador.connect(ganho).connect(saida);
        oscilador.start(quando);
        oscilador.stop(quando + dura);
      }
      quando += dura;
    }
  }
}

function calarToque() {
  if (!toqueNoAr) return;
  toqueNoAr.gain.setTargetAtTime(0, som.contexto.currentTime, 0.015);      // some depressa, sem estalar
  toqueNoAr = null;
}
