// Controla o lutador do computador preenchendo os mesmos comandos do teclado.
// A força e a vida são sempre iguais às de qualquer jogador: só muda o jeito de lutar.
//
//   reacao   -> passos entre uma decisão e outra (menor = mais rápido)
//   hesita   -> chance de ficar sem fazer nada em uma decisão
//   agressao -> chance de atacar quando está ao alcance
//   reflexo  -> chance de defender ou esquivar quando vê um golpe vindo
//   combo    -> chance de emendar o próximo golpe quando acerta
//   especial -> chance de soltar o especial assim que dá
/** @type {Dificuldade[]} */
const DIFICULDADES = [
  { nome: 'Fácil', dica: 'Distraído, quase não defende', reacao: 15, hesita: 0.12, agressao: 0.5, reflexo: 0.28, combo: 0.2, especial: 0.3 },
  { nome: 'Normal', dica: 'Ataca e defende na medida', reacao: 11, hesita: 0, agressao: 0.6, reflexo: 0.5, combo: 0.4, especial: 0.45 },
  { nome: 'Difícil', dica: 'Defende bem e emenda combos', reacao: 9, hesita: 0, agressao: 0.66, reflexo: 0.6, combo: 0.55, especial: 0.55 },
  { nome: 'Insano', dica: 'Reage a quase tudo', reacao: 7, hesita: 0, agressao: 0.74, reflexo: 0.7, combo: 0.75, especial: 0.7 }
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
    this.esquivarEm = -1;             // passos até esquivar do golpe que está vindo; -1 = não vai
  }

  /** @param {Lutador} adversario */
  pensar(adversario) {
    this.emendar();
    this.responder();
    if (this.esquivarEm >= 0) {
      if (this.esquivarEm-- === 0) this.lutador.comandos.esquivar = 2;
      return;
    }
    if (this.espera-- > 0) return;
    const { nivel } = this;
    this.espera = nivel.reacao + Math.floor(Math.random() * Math.min(8, nivel.reacao + 1));

    const eu = this.lutador;
    const c = eu.comandos;
    const chance = (valor) => Math.random() < valor;
    const sorteia = (lista) => lista[Math.floor(Math.random() * lista.length)];
    const alcanceDe = (lutador, golpe) => golpe.alcance * lutador.ficha.escala + MEIO_CORPO;
    const { golpes } = eu.ficha;
    const distancia = Math.abs(adversario.x - eu.x);
    const vemGolpe = adversario.atacando && distancia < (adversario.golpe.salto?.longe ?? alcanceDe(adversario, adversario.golpe) + 20);

    let direcao = 0;        // 1 = avançar, -1 = recuar
    c.defender = c.abaixar = false;
    if (chance(nivel.hesita)) {
      // distraído: fica parado desta vez
    } else if (vemGolpe && chance(nivel.reflexo)) {
      const falta = distancia - adversario.flecha * adversario.ficha.escala;        // até o que vem voando chegar
      if (adversario.golpe.pegaEsquiva) {
        if (falta < 420) c.pular = MEMORIA_TECLA;       // do sono só se escapa pulando
        else this.espera = 3;
      // O golpe forte quebra a defesa, então dele é melhor escapar.
      } else if (adversario.acao === 'forte' || chance(0.3)) {
        direcao = -1;
        if (chance(0.7)) this.marcarEsquiva(adversario, distancia);
        else c.pular = MEMORIA_TECLA;
      } else if (adversario.golpe.base <= 96 && chance(0.4)) {
        c.abaixar = true;             // o soco, a flecha e o fogo passam por cima
      } else {
        c.defender = true;
      }
    } else if (eu.especialPronto && distancia < alcanceDe(eu, golpes.especial) - 25 && chance(nivel.especial)) {
      c.especial = MEMORIA_TECLA;
    } else if (golpes.atacar.voa && distancia > 230 && distancia < alcanceDe(eu, golpes.atacar) - 60 && chance(0.3)) {
      c[chance(0.35) ? 'forte' : 'atacar'] = MEMORIA_TECLA;     // joga de longe
    } else if (golpes.forte.voa && !golpes.atacar.voa && distancia > 210 && distancia < alcanceDe(eu, golpes.forte) - 50 && chance(0.12)) {
      c.forte = MEMORIA_TECLA;
    } else if (distancia > alcanceDe(eu, golpes.atacar.voa ? golpes.chute : golpes.atacar) - 25) {
      direcao = chance(0.88) ? 1 : 0;
      if (chance(0.04)) c.pular = MEMORIA_TECLA;
      else if (distancia > 320 && chance(0.12)) c.esquivar = MEMORIA_TECLA;
      else if (distancia < golpes.forte.salto?.longe && chance(0.07)) c.forte = MEMORIA_TECLA;      // chega pulando
    } else if (adversario.acao === 'defender' && chance(0.6)) {
      c.forte = MEMORIA_TECLA;
    } else if (chance(nivel.agressao)) {
      const leves = ['chute', 'atacar'];
      if (!adversario.abaixado && distancia < alcanceDe(eu, golpes.soco) - 10) leves.push('soco');
      const leve = sorteia(leves);
      if (leve === 'chute') c.abaixar = chance(0.35);
      c[chance(0.22) ? 'forte' : leve] = MEMORIA_TECLA;
    } else if (chance(0.3)) {
      c.defender = true;
    } else {
      direcao = chance(0.6) ? -1 : 0;
    }

    const paraDireita = adversario.x > eu.x ? direcao : -direcao;
    c.direita = paraDireita > 0;
    c.esquerda = paraDireita < 0;
  }

  // A esquiva só desvia no começo, então ele calcula quando o golpe chega. Quanto pior o nível, mais erra.
  /** @param {Lutador} adversario */
  marcarEsquiva(adversario, distancia) {
    const { golpe, ficha } = adversario;
    const ritmo = ficha.acoes[adversario.acao].ritmo;
    const voando = golpe.voa ? Math.max(0, distancia - MEIO_CORPO - adversario.flecha * ficha.escala) / (golpe.voa * ficha.escala) : 0;
    const falta = Math.max(0, (golpe.quadroAcerto - adversario.quadro) * ritmo - adversario.contador) + voando;
    const erro = (Math.random() - 0.5) * this.nivel.reacao * 1.6;
    this.esquivarEm = Math.max(0, Math.round(falta - 4 + erro));
    this.lutador.comandos.direita = this.lutador.comandos.esquerda = false;
  }

  // Defendeu ou desviou: decide uma vez se aproveita a chance, depois do tempo de reação.
  responder() {
    const eu = this.lutador;
    if (eu.contra === 0) { this.pensouNaResposta = false; return; }
    if (this.pensouNaResposta || eu.contra > CONTRA[eu.chance] - this.nivel.reacao) return;
    this.pensouNaResposta = true;
    if (Math.random() > this.nivel.combo) return;
    const golpe = eu.chance === 'esquiva' && Math.random() < 0.4 ? 'forte' : Math.random() < 0.5 ? 'soco' : 'chute';
    eu.comandos[golpe] = MEMORIA_TECLA;
  }

  // Decide uma vez a cada golpe que acerta.
  emendar() {
    const eu = this.lutador;
    if (!eu.podeEmendar) { this.pensouNoCombo = false; return; }
    if (this.pensouNoCombo) return;
    this.pensouNoCombo = true;
    if (Math.random() > this.nivel.combo) return;
    if (eu.especialPronto) eu.comandos.especial = MEMORIA_TECLA;
    else if (eu.leves >= 2) eu.comandos.forte = MEMORIA_TECLA;
    else eu.comandos[Math.random() < 0.5 ? 'chute' : 'atacar'] = MEMORIA_TECLA;
  }
}
