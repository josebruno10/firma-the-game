// A conversa antes da luta: quem fala, a legenda e a câmera que chega perto.

const conversa = { falas: [], indice: 0, passos: 0, espera: 0 };      // espera: passos que esta fala fica, no mínimo
const APROXIMA = 2;                 // quanto a câmera fecha em quem fala
const lente = { zoom: 1, x: LARGURA / 2, y: ALTURA / 2 };

// De quem é a vez de falar. Contra o mesmo lutador, os dois se alternam.
const quemFala = ({ pasta }) => {
  if (luta.j1.ficha.pasta === luta.j2.ficha.pasta) return conversa.indice % 2 === 0 ? 'j1' : 'j2';
  return luta.j1.ficha.pasta === pasta ? 'j1' : 'j2';
};

// Legenda embaixo da tela. Sem texto, some.
/** @param {{ time: number, ficha: Ficha }} [lutador] @param {string} [texto] */
function legendar(lutador = undefined, texto = '') {
  $('legenda').hidden = !texto;
  if (!texto) return;
  $('legenda').className = `legenda legenda--${lutador.time === 1 ? 'j1' : 'j2'}`;
  $('legenda-nome').textContent = !luta || luta.fase === 'conversa' ? nomeInteiro(lutador.ficha) : lutador.ficha.nome;
  $('legenda-texto').textContent = texto;
}

function comecarConversa(falas) {
  if (falas.length === 0) return;
  Object.assign(conversa, { falas, indice: -1 });
  luta.fase = 'conversa';
  $('aviso').textContent = '';
  proximaFala();
}

function proximaFala() {
  const fala = conversa.falas[++conversa.indice];
  if (!fala) { acabarConversa(); return; }
  const quem = quemFala(fala);
  conversa.passos = 0;
  legendar(luta[quem], fala.texto);
  const gravada = (VOZES[fala.pasta] ?? []).filter((arquivo) => arquivo === fala.arquivo);
  const chegou = gravada.length === 0 && !conversa.falas.slice(0, conversa.indice).some(({ pasta }) => pasta === fala.pasta);
  conversa.espera = Math.max(50 + fala.texto.length * 2.6, chegou ? duracaoDoToque(fala.pasta) * 60 : 0);
  if (chegou) tocarEntrada(fala.pasta);
  tocarVoz(quem, luta[quem].ficha, 'entrada', gravada);
}

// Fica na tela o tempo de ler ou, se houver gravação, até ela acabar.
function conversar() {
  const fala = conversa.falas[conversa.indice];
  const voz = falando[quemFala(fala)];
  const ouvindo = voz?.fala === 'entrada' && !voz.audio.paused && conversa.passos < 420;
  if (++conversa.passos > conversa.espera && !ouvindo) proximaFala();
}

// Um botão de ação passa para a próxima fala.
function pularFala() {
  if (conversa.passos < 12) return;
  calar();
  proximaFala();
}

function acabarConversa() {
  if (luta.fase !== 'conversa') return;
  luta.fase = 'preparar';
  luta.passos = 0;
  legendar();
  palco.classList.remove('conversa');
  $('aviso').textContent = luta.abertura;
}

// Aproxima e afasta aos poucos. Com "reduzir movimento", a câmera não mexe.
function moverLente() {
  const fechada = luta.fase === 'conversa' && !menosMovimento.matches;
  const quem = fechada ? luta[quemFala(conversa.falas[conversa.indice])] : null;
  const alvo = quem
    ? { zoom: APROXIMA, x: quem.x - camera + quem.lado * 70, y: ALTURA - ALTURA / APROXIMA / 2 }
    : { zoom: 1, x: LARGURA / 2, y: ALTURA / 2 };
  for (const nome in lente) lente[nome] += (alvo[nome] - lente[nome]) * 0.14;
  if (!quem && Math.abs(lente.zoom - 1) < 0.004) Object.assign(lente, alvo);
}
