// Melhor de três: a luta vale dois rounds vencidos. Cada round é uma luta nova, com a vida cheia, e o
// perfil só conta quando alguém fecha a série. Empatou, o round se repete.

const ROUNDS_PARA_VENCER = 2;

/** @type {{ vale: boolean, segue: boolean, round: number, vitorias: Record<number, number>, passos: number, conta: Conta | null }} */
let serie = { vale: false, segue: false, round: 1, vitorias: { 1: 0, 2: 0 }, passos: 0, conta: null };

// Chamada quando uma luta é criada: ou é um round a mais, ou começa tudo de novo.
function prepararSerie() {
  if (serie.segue) serie.segue = false;
  else serie = { vale: noModo('cena')().includes('tres') && !noModo('treino'), segue: false, round: 1, vitorias: { 1: 0, 2: 0 }, passos: 0, conta: null };
}

function nomeDoRound() {
  const { vitorias, round } = serie;
  return vitorias[1] === 1 && vitorias[2] === 1 ? 'Round final' : `Round ${round}`;
}

// O round acabou. Devolve true se com ele a luta inteira acabou.
function contarRound() {
  if (!serie.vale) return true;
  if (luta.venceu) serie.vitorias[luta.venceu]++;
  serie.passos += TEMPO_DE_LUTA * 60 - luta.tempo;
  mostrarSerie();
  return Math.max(serie.vitorias[1], serie.vitorias[2]) >= ROUNDS_PARA_VENCER;
}

function proximoRound() {
  serie.segue = true;
  serie.round++;
  comecarLuta();
  acabarConversa();                 // já se falaram
}

// Um quadradinho por vitória, embaixo do relógio.
function mostrarSerie() {
  $('serie').hidden = !serie.vale;
  for (const time of [1, 2]) {
    $(`serie${time}`).replaceChildren(...Array.from({ length: ROUNDS_PARA_VENCER }, (_, i) => {
      const marca = document.createElement('i');
      marca.classList.toggle('ganho', i < serie.vitorias[time]);
      return marca;
    }));
  }
  $('serie').setAttribute('aria-label', `Rounds: ${serie.vitorias[1]} a ${serie.vitorias[2]}`);
}

const placarDaSerie = () => (serie.vale ? `${Math.max(serie.vitorias[1], serie.vitorias[2])} rounds a ${Math.min(serie.vitorias[1], serie.vitorias[2])}` : '');
