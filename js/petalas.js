// Pétalas que ficam no chão da luta. Quem tem "petalas" na ficha solta algumas a cada golpe que
// acerta. Poucas são só enfeite; com o chão cheio, o outro anda mais devagar e a barra do
// especial de quem soltou enche mais rápido.

const PETALAS_PARA_FLORIR = 70;     // quantas enchem o chão
const VIDA_DA_PETALA = 60 * 24;     // passos até sumir
const LENTIDAO = 0.75;              // multiplica a velocidade de quem pisa no chão cheio
const ENERGIA_NO_JARDIM = 1.4;      // multiplica a energia que o dono das pétalas ganha

/**
 * @param {Lutador | null} dono null = só enfeite, não conta para encher o chão
 * @param {number} x
 * @param {number} y
 */
function soltarPetalas(dono, x, y, quantas) {
  for (let i = 0; i < quantas; i++) {
    luta.petalas.push({
      dono, x: x - 20 + acaso() * 40, y: y - 30 + acaso() * 60,
      vx: (acaso() - 0.5) * 15, vy: -2 - acaso() * 5,
      desenho: Math.floor(acaso() * 10), lado: acaso() < 0.5 ? 1 : -1, giro: acaso() * 6,
      chao: CHAO - 8 + acaso() * 42, pousou: false, sobe: false,
      vida: dono ? VIDA_DA_PETALA - acaso() * 200 : 110 + acaso() * 60
    });
  }
}

// Explosão de pétalas que voltam girando para a espada de quem bateu.
/** @param {Lutador} quem */
function florescer(quem, x, y) {
  const antes = luta.petalas.length;
  soltarPetalas(null, x, y, 44);
  luta.petalas.slice(antes).forEach((p, i) => {
    const giro = i * 2.4;
    Object.assign(p, { vx: Math.cos(giro) * (6 + i % 5 * 2), vy: Math.sin(giro) * (5 + i % 4 * 2) - 2, vida: 80 });
    if (i % 3) p.volta = quem;                                  // uma em cada três cai ali mesmo
  });
}

/** @param {Lutador} dono */
const petalasDe = (dono) => luta.petalas.filter((p) => p.dono === dono && !p.sobe);

function moverPetalas() {
  for (const p of luta.petalas) {
    p.vida--;
    if (p.pousou) continue;
    p.giro += 0.09;
    if (p.volta && p.vida < 70) {
      const puxa = (70 - p.vida) / 170;
      p.x += (p.volta.x + p.volta.lado * 40 - p.x) * puxa * 2 + Math.cos(p.giro * 3) * 3;
      p.y += (p.volta.y - 190 - p.y) * puxa * 2 + Math.sin(p.giro * 3) * 3;
      if (p.vida < 42) p.vida = 0;
      continue;
    }
    p.x += p.vx + Math.sin(p.giro) * 0.9;
    p.y += p.vy;
    p.vx *= 0.95;
    p.vy = p.sobe ? p.vy - 0.12 : Math.min(1.9, p.vy + 0.22);      // cai devagar, balançando
    if (p.y >= p.chao && p.vy > 0) { p.y = p.chao; p.pousou = true; }
  }
  luta.petalas = luta.petalas.filter((p) => p.vida > 0);
}

// Confere se o chão encheu. Depois de cheio, só deixa de valer quando sobra metade.
function florirChao() {
  for (const dono of luta.todos) {
    if (!dono.ficha.petalas || dono.visita) continue;
    const outro = rivalDe(dono);
    const quantas = petalasDe(dono).length;
    const florido = quantas >= PETALAS_PARA_FLORIR * (dono.florido ? 0.5 : 1);
    if (florido && !dono.florido) { escrever(dono, 'O chão floriu!'); tocar('florir'); }
    dono.florido = outro.lento = florido;
    if (florido && !menosMovimento.matches && luta.passos % 5 === 0) {      // o vento levanta umas nos pés do outro
      const perto = petalasDe(dono).filter((p) => p.pousou && Math.abs(p.x - outro.x) < 110);
      const p = sortear(perto);
      if (p) Object.assign(p, { pousou: false, vy: -2.5 - acaso() * 2, vx: (acaso() - 0.5) * 4 });
    }
  }
}

// Todas as pétalas do dono sobem de uma vez. Devolve de 0 a 1 quanto o chão estava cheio.
/** @param {Lutador} dono */
function colherPetalas(dono) {
  const minhas = petalasDe(dono);
  for (const p of minhas) Object.assign(p, { sobe: true, pousou: false, vy: -1 - acaso() * 3, vx: (acaso() - 0.5) * 5, vida: 50 + acaso() * 40 });
  return Math.min(1, minhas.length / PETALAS_PARA_FLORIR);
}

// As do fundo são desenhadas antes dos lutadores, e as da frente, depois.
function desenharPetalas(naFrente) {
  for (const p of luta.petalas) {
    if (p.chao > CHAO + 6 !== naFrente) continue;
    ctx.globalAlpha = Math.min(1, p.vida / 40);
    desenharQuadro(PROJETEIS.petala, p.pousou ? p.desenho : p.desenho + Math.floor(p.giro), p.x, p.y, 2, p.lado);
  }
  ctx.globalAlpha = 1;
}
