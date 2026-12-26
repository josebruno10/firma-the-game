// Faíscas, fumaça, sangue e a tela que escurece. O que se mexe aqui não muda o resultado da luta,
// menos o sangramento.

const SANGUE = ['#ffd0d8', '#e03a5a', '#7d1030'];

const FUMACA = ['#565366', '#35323f', '#15131c'];
const POEIRA = ['#f4ead0', '#c4b18d', '#9c8a6c'];

// Alguém bateu com tudo no chão.
function baque(x, y = CHAO - 8) {
  tocar('baque');
  if (!menosMovimento.matches) luta.tremor = Math.max(luta.tremor, 14);
  for (let i = 0; i < 14; i++) {
    luta.faiscas.push({ x: x - 50 + Math.random() * 100, y, cores: POEIRA, vx: -5 + Math.random() * 10, vy: -5 + Math.random() * 3, vida: 14 + Math.random() * 12, tamanho: Math.random() < 0.5 ? 10 : 6 });
  }
}

// Quem levou a onda de sombra solta fumaça preta no ar e enquanto escorrega.
/** @param {Lutador} lutador */
function soltarFumaca(lutador) {
  if (lutador.caiu) { lutador.caiu = false; baque(lutador.x); }
  if (lutador.bateu) { lutador.bateu = false; baque(lutador.x, lutador.y - 90); }      // na beirada da tela
  if (!lutador.enfumacado) return;
  if (!lutador.derrubado) { lutador.enfumacado = false; return; }
  const alto = lutador.deitado > 0 ? 34 : 150;
  for (let i = 0; i < 2; i++) {
    luta.faiscas.push({
      x: lutador.x - 45 + Math.random() * 90, y: lutador.y - Math.random() * alto, cores: FUMACA,
      vx: -0.8 + Math.random() * 1.6, vy: -1.5 - Math.random(), peso: 0, vida: 20 + Math.random() * 14, tamanho: 6 + Math.floor(Math.random() * 3) * 2
    });
  }
}

// O golpe que escurece deixa só os dois na tela. A luz volta aos poucos.
function apagarTela() {
  const apaga = luta.todos.some((l) => l.naSombra ||
    (l.golpe?.escurece && l.quadro > 0 && l.quadro < l.ficha.acoes[l.acao].quadros - 2));
  luta.escuro = Math.max(0, Math.min(1, luta.escuro + (apaga ? 0.1 : -0.07)));
}

// Perde 1 de vida a cada meio segundo, mas não chega a ser nocauteado por isso.
function sangrar(lutador) {
  if (lutador.sangrando <= 0 || !lutador.vivo) return;
  lutador.sangrando--;
  if (lutador.sangrando % 10 === 0) {
    luta.faiscas.push({ x: lutador.x - 12 + Math.random() * 24, y: lutador.y - 112, cores: lutador.radioativo ? CESIO : SANGUE, vx: -1 + Math.random() * 2, vy: -1, vida: 20, tamanho: 6 });
  }
  if (lutador.sangrando % 30 === 0 && !lutador.ficha.resiste) {
    lutador.vida = Math.max(1, lutador.vida - 1);
    atualizarPlacar();
  }
}

// Quem está paralisado solta faíscas douradas.
const OURO = ['#fff0a8', '#f2b93b', '#b9791c'];
function faiscar(lutador) {
  if (!lutador.congelado || lutador.dormindo || lutador.tonto || lutador.paralisado % 3 !== 0) return;
  luta.faiscas.push({
    x: lutador.x - 40 + Math.random() * 80, y: lutador.y - 20 - Math.random() * 130, cores: OURO,
    vx: 0, vy: -2.5, vida: 18, tamanho: Math.random() < 0.4 ? 8 : 6
  });
}

function moverFaiscas() {
  for (const f of luta.faiscas) {
    f.x += f.vx;
    f.y += f.vy;
    f.vy += f.peso ?? 0.4;
    f.vida--;
  }
  luta.faiscas = luta.faiscas.filter((f) => f.vida > 0);
  for (const n of luta.numeros) {
    n.vida--;
    if (!menosMovimento.matches) n.y -= (1 + n.vida / 24) * (n.sobe ?? 1);      // sobe depressa e vai parando
  }
  luta.numeros = luta.numeros.filter((n) => n.vida > 0);
}
