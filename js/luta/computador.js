// Controla o lutador do computador preenchendo os mesmos comandos do teclado.
// A força e a vida são sempre iguais às de qualquer jogador: só muda o jeito de lutar.
//
//   reacao   -> passos entre uma decisão e outra (menor = mais rápido)
//   hesita   -> chance de ficar sem fazer nada em uma decisão
//   agressao -> chance de atacar quando está ao alcance
//   reflexo  -> chance de defender ou esquivar quando vê um golpe vindo
//   combo    -> chance de emendar o próximo golpe quando acerta
//   especial -> chance de soltar o especial assim que dá
//   quebra   -> chance de usar o golpe forte em quem está defendendo
//   previne  -> chance de se proteger, ou de bater antes, quando alguém chega perto
//   aprende  -> quanto fica mais esperto com quem só aperta o mesmo botão
//   escapa   -> chance de escapar quando é agarrado
/** @type {Dificuldade[]} */
const DIFICULDADES = [
  { nome: 'Fácil', dica: 'Distraído, quase não defende', reacao: 15, hesita: 0.12, agressao: 0.5, reflexo: 0.28, combo: 0.2, especial: 0.3, quebra: 0.15, previne: 0, aprende: 0, escapa: 0.1, ajuda: 0.008 },
  { nome: 'Normal', dica: 'Ataca e defende na medida', reacao: 11, hesita: 0, agressao: 0.6, reflexo: 0.5, combo: 0.4, especial: 0.45, quebra: 0.4, previne: 0.1, aprende: 0.25, escapa: 0.25, ajuda: 0.014 },
  { nome: 'Difícil', dica: 'Defende bem e emenda combos', reacao: 9, hesita: 0, agressao: 0.66, reflexo: 0.6, combo: 0.55, especial: 0.55, quebra: 0.55, previne: 0.25, aprende: 0.3, escapa: 0.45, ajuda: 0.02 },
  { nome: 'Insano', dica: 'Reage a quase tudo', reacao: 7, hesita: 0, agressao: 0.74, reflexo: 0.7, combo: 0.75, especial: 0.7, quebra: 0.65, previne: 0.45, aprende: 0.35, escapa: 0.65, ajuda: 0.025 }
];

let dificuldade = 1;                // posição em DIFICULDADES
try {
  const guardada = Number(localStorage.getItem('firma-dificuldade') ?? 1);
  if (DIFICULDADES[guardada]) dificuldade = guardada;
} catch { /* sem memória no navegador */ }

function mudarDificuldade(i) {
  dificuldade = i;
  try { localStorage.setItem('firma-dificuldade', String(i)); } catch { /* idem */ }
}

class Computador {
  /** @param {Lutador} lutador */
  constructor(lutador, nivel = DIFICULDADES[dificuldade]) {
    this.lutador = lutador;
    this.nivel = nivel;
    this.espera = 30;
    this.pensouNoCombo = false;
    this.pensouNaResposta = false;
    /** @type {'esquivar' | 'pular'} */
    this.fuga = 'esquivar';
    this.fugirEm = -1;                // passos até esquivar ou pular o golpe que está vindo; -1 = não vai
    this.esperteza = 0;
    this.pensouNoAr = false;
  }

  /** @param {Lutador} adversario */
  pensar(adversario) {
    if (luta.agarrao) { this.noAgarrao(); return; }
    if (!adversario.vivo) { this.parar(); return; }      // na dupla, espera o próximo entrar
    this.emendar();
    this.esperteza = adversario.seguidos >= 4 ? this.nivel.aprende : 0;      // já sabe o que vem
    this.responder();
    this.chutarDoAr(adversario);
    if (this.fugirEm >= 0) {
      if (this.fugirEm-- === 0) this.lutador.comandos[this.fuga] = 2;
      return;
    }
    if (this.espera-- > 0) return;
    const { nivel } = this;
    this.espera = nivel.reacao + Math.floor(acaso() * Math.min(8, nivel.reacao + 1));

    const eu = this.lutador;
    const c = eu.comandos;
    const chance = (valor) => acaso() < valor;
    const alcanceDe = (lutador, golpe) => (golpe.certeiro || golpe.surge ? Infinity : golpe.alcance * lutador.ficha.escala + MEIO_CORPO);
    const { golpes } = eu.ficha;
    const deLonge = golpes.atacar.voa || golpes.atacar.alcance === 0;      // o golpe próprio não serve de medida para chegar perto
    const distancia = Math.abs(adversario.x - eu.x);
    const ameaca = visitaBatendo(eu) ?? adversario;                         // o amigo do outro também bate
    const ateEla = Math.abs(ameaca.x - eu.x);
    const vemGolpe = ameaca.atacando && ateEla < (ameaca.golpe.salto?.longe ?? alcanceDe(ameaca, ameaca.golpe) + 20);
    const vemGente = adversario.livre && distancia < alcanceDe(adversario, adversario.ficha.golpes.chute) + 40 &&
      (this.esperteza > 0 || adversario.vx * (eu.x - adversario.x) > 0);
    const vemOnda = luta.ondas.find((o) => o.dono !== eu && !o.pegou && (eu.x - o.x) * o.lado > 0 && Math.abs(eu.x - o.x) < o.passo * 28 + MEIO_CORPO);
    const daParaJogar = (golpe) => (golpe.voa ? distancia < alcanceDe(eu, golpe) - 60 : golpe.onda && distancia < golpe.onda.longe * eu.ficha.escala);
    const daParaAgarrar = adversario.livre && adversario.noChao && distancia < espacoEntre(eu, adversario) + AGARRA.folga - 8;
    const vemCaixa = luta.caixas.some((b) => b.dono !== eu && b.espera === 0 && Math.abs(b.x + b.vx * 14 - eu.x) < CAIXA.lado / 2 + 58 && b.y > CHAO - 238 - CAIXA.lado / 2);

    const { resiste, fraqueza = 1 } = adversario.ficha;
    const soChute = resiste !== undefined;                                  // o resto ele absorve
    const perigo = fugaDoPerigo(eu);

    let direcao = 0;        // 1 = avançar, -1 = recuar
    c.defender = c.abaixar = false;
    if (perigo && chance(nivel.reflexo + 0.15)) {
      if (perigo === 'pular') c.pular = MEMORIA_TECLA;
      else c[perigo] = true;
    } else if (chance(nivel.hesita)) {
      // distraído: fica parado desta vez
    } else if (vemGolpe && chance(nivel.reflexo + this.esperteza)) {
      if (ameaca.golpe.pegaEsquiva || ameaca.golpe.pega) {
        this.marcarFuga('pular', ameaca, ateEla);      // do sono só se escapa pulando, e do agarrão também dá
      } else if (ameaca.golpe.fura) {
        this.marcarFuga(chance(0.5) ? 'pular' : 'esquivar', ameaca, ateEla);
      // O golpe forte quebra a defesa, então dele é melhor escapar.
      } else if (ameaca.acao === 'forte' || ameaca.golpe.certeiro || chance(0.3)) {
        direcao = -1;
        if (ameaca.golpe.certeiro || chance(0.7)) this.marcarFuga('esquivar', ameaca, ateEla);
        else c.pular = MEMORIA_TECLA;
      } else if (ameaca.golpe.base <= 96 && chance(0.4)) {
        c.abaixar = true;             // o soco, a flecha e o fogo passam por cima
      } else {
        c.defender = true;
      }
    } else if (vemOnda && chance(nivel.reflexo)) {
      if (chance(0.4)) c.defender = true;
      else if (vemOnda.codigo) c.abaixar = true;        // o código passa por cima
      else c.pular = MEMORIA_TECLA;
    } else if (vemCaixa && chance(nivel.reflexo)) {
      if (chance(0.7)) c.defender = true;
      else c.esquivar = MEMORIA_TECLA;
    } else if (vemGente && chance(nivel.previne + this.esperteza)) {
      if (chance(0.6)) c.defender = true;
      else c.chute = MEMORIA_TECLA;
    } else if (this.querAjuda(adversario, distancia)) {
      c.chamar = 2;
    } else if (golpes.atacar.versoes?.[0].liga && this.usarCss(distancia)) {
      c.atacar = MEMORIA_TECLA;
    } else if (eu.especialPronto && !soChute && distancia < alcanceDe(eu, golpes.especial) - 25 && chance(nivel.especial)) {
      c.especial = MEMORIA_TECLA;
    } else if ((golpes.atacar.voa || golpes.atacar.onda) && distancia > 230 && daParaJogar(golpes.atacar) && chance(0.3)) {
      c[chance(0.35) ? 'forte' : 'atacar'] = MEMORIA_TECLA;     // joga de longe
    } else if ((golpes.forte.voa || golpes.forte.onda) && !golpes.atacar.voa && distancia > 210 && daParaJogar(golpes.forte) && chance(0.12)) {
      c.forte = MEMORIA_TECLA;
    } else if (distancia > alcanceDe(eu, deLonge ? golpes.chute : golpes.atacar) - 25) {
      direcao = chance(0.88) ? 1 : 0;
      const salto = alcanceDoPulo(eu);
      if (distancia > salto * 0.8 && distancia < salto * 1.25 && chance(0.03 + nivel.agressao * 0.06)) {      // chega pelo ar
        direcao = 1;
        c.pular = MEMORIA_TECLA;
        this.espera = 40;
      } else if (distancia > 430 && !eu.especialPronto && chance(0.04)) {
        direcao = 0;
        c.provocar = MEMORIA_TECLA;
      } else if (chance(0.03)) c.pular = MEMORIA_TECLA;
      else if (distancia > 320 && chance(0.12)) c.esquivar = MEMORIA_TECLA;
      else if ((golpes.forte.surge || distancia < golpes.forte.salto?.longe) && chance(0.07)) c.forte = MEMORIA_TECLA;      // chega pulando
    } else if (daParaAgarrar && !soChute && chance(adversario.acao === 'defender' ? nivel.quebra * 0.5 : nivel.agressao * 0.1)) {
      c.agarrar = MEMORIA_TECLA;
    } else if (adversario.acao === 'defender' && chance(nivel.quebra)) {
      c.forte = MEMORIA_TECLA;
    } else if (chance(nivel.agressao)) {
      const leves = golpes.atacar.alcance === 0 ? ['chute'] : ['chute', 'atacar'];
      if (!adversario.abaixado && distancia < alcanceDe(eu, golpes.soco) - 10) leves.push('soco');
      const leve = soChute || (fraqueza > 1 && chance(0.5)) ? 'chute' : sortear(leves);
      if (leve === 'chute') c.abaixar = chance(0.35);
      c[chance(0.22) && (!soChute || golpes.forte.chute) ? 'forte' : leve] = MEMORIA_TECLA;
    } else if (chance(0.3)) {
      c.defender = true;
    } else {
      direcao = chance(0.6) ? -1 : 0;
    }

    const paraDireita = adversario.x > eu.x ? direcao : -direcao;
    c.direita = paraDireita > 0;
    c.esquerda = paraDireita < 0;
  }

  parar() {
    const { comandos } = this.lutador;
    for (const nome of SEGURADOS) comandos[nome] = false;
    this.fugirEm = -1;
  }

  // Chama o amigo quando o outro está ao alcance. Na dupla, troca quando está pior do que quem descansa.
  /** @param {Lutador} adversario */
  querAjuda(adversario, distancia) {
    const eu = this.lutador;
    const parceiro = reservaDe(eu);
    if (parceiro) return podeTrocar(eu) && distancia > 190 && eu.parteDaVida < 0.45 && parceiro.parteDaVida > eu.parteDaVida + 0.15 && acaso() < this.nivel.ajuda * 12;
    return podeChamar(eu) && distancia < 380 && !adversario.intocavel && acaso() < this.nivel.ajuda;
  }

  // Agarrado, decide uma vez se escapa. Agarrando, às vezes joga para trás.
  noAgarrao() {
    const eu = this.lutador;
    const { alvo, passos } = luta.agarrao;
    if (passos !== this.nivel.reacao) return;
    const c = eu.comandos;
    c.esquerda = c.direita = c.defender = c.abaixar = false;
    if (alvo === eu) { if (acaso() < this.nivel.escapa) c.agarrar = 2; }
    else if (acaso() < 0.3) c[eu.lado > 0 ? 'esquerda' : 'direita'] = true;
  }

  // Descendo em cima do outro: decide uma vez por pulo.
  /** @param {Lutador} adversario */
  chutarDoAr(adversario) {
    const eu = this.lutador;
    if (eu.noChao) { this.pensouNoAr = false; return; }
    if (this.pensouNoAr || !eu.livre || eu.vy < 3 || Math.abs(adversario.x - eu.x) > 140) return;
    this.pensouNoAr = true;
    if (acaso() < this.nivel.agressao) eu.comandos.chute = 2;
  }

  // Golpe próprio que liga o flex: centraliza assim que dá, liga de longe e não deixa faltar quadrado.
  usarCss(distancia) {
    const eu = this.lutador;
    const chance = (valor) => acaso() < valor * (0.6 + this.nivel.agressao);
    if (eu.maximo > 0) return chance(0.5);
    if (eu.flex === 0) return distancia > 210 && chance(0.4);
    return distancia > 120 && !luta.caixas.some((b) => b.dono === eu) && chance(0.35);
  }

  // A esquiva só desvia no começo, e quem pula cedo cai em cima do golpe. Por isso ele calcula quando
  // o golpe chega. Quanto pior o nível, mais erra.
  /** @param {'esquivar' | 'pular'} fuga @param {Lutador} adversario */
  marcarFuga(fuga, adversario, distancia) {
    const { golpe, ficha } = adversario;
    const ritmo = ficha.acoes[adversario.desenho].ritmo * (adversario.constrangido > 0 ? 1.5 : 1);
    const voando = golpe.voa ? Math.max(0, distancia - MEIO_CORPO - adversario.flecha * ficha.escala) / (golpe.voa * ficha.escala) : 0;
    const falta = Math.max(0, (golpe.quadroAcerto - adversario.quadro) * ritmo - adversario.contador) + voando;
    const erro = (acaso() - 0.5) * this.nivel.reacao * 1.6;
    this.fuga = fuga;
    this.fugirEm = Math.max(0, Math.round(falta - (fuga === 'pular' ? 17 : 4) + erro));
    this.lutador.comandos.direita = this.lutador.comandos.esquerda = false;
  }

  // Defendeu ou desviou: decide uma vez se aproveita a chance, depois do tempo de reação.
  responder() {
    const eu = this.lutador;
    if (eu.contra === 0) { this.pensouNaResposta = false; return; }
    if (this.pensouNaResposta || eu.contra > CONTRA[eu.chance] - this.nivel.reacao) return;
    this.pensouNaResposta = true;
    if (acaso() > this.nivel.combo + this.esperteza) return;
    const golpe = eu.chance === 'esquiva' && acaso() < 0.4 ? 'forte' : acaso() < 0.5 ? 'soco' : 'chute';
    eu.comandos[golpe] = MEMORIA_TECLA;
  }

  // Decide uma vez a cada golpe que acerta.
  emendar() {
    const eu = this.lutador;
    if (!eu.podeEmendar) { this.pensouNoCombo = false; return; }
    if (this.pensouNoCombo) return;
    this.pensouNoCombo = true;
    if (acaso() > this.nivel.combo) return;
    if (eu.especialPronto) eu.comandos.especial = MEMORIA_TECLA;
    else if (eu.leves >= 2) eu.comandos.forte = MEMORIA_TECLA;
    else if (acaso() < 0.5) eu.comandos.chute = MEMORIA_TECLA;
    else eu.comandos[eu.ficha.golpes.atacar.alcance === 0 && eu.maximo === 0 ? 'soco' : 'atacar'] = MEMORIA_TECLA;
  }
}
