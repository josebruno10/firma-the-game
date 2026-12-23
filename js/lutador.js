const LARGURA = 1024;
const ALTURA = 576;
const CHAO = 520;
const GRAVIDADE = 0.8;
const VIDA_CHEIA = 140;
const MARGEM = 45;          // distância mínima até a borda da tela
const MEIO_CORPO = 36;      // metade da largura que pode ser atingida
const ALTURA_CORPO = 150;
const ALTURA_ABAIXADO = 104;   // o soco passa por cima
const DISTANCIA_MAXIMA = 900;  // para os dois caberem sempre na tela
const MEMORIA_TECLA = 8;    // um aperto adiantado ainda vale por 8 passos

const CORTE_DEFESA = 0.2;     // parte do dano que ainda passa pela defesa
const ENERGIA_CHEIA = 100;    // barra do especial
const ESQUIVA = { passos: 14, velocidade: 13, descanso: 34 };
const EMPURRAO = { soco: 4, chute: 6, rasteira: 5, atacar: 5.5, forte: 13, especial: 16 };

// Combo: quem acerta pode emendar o próximo golpe sem esperar o anterior acabar.
// A ordem é até 3 golpes leves (soco, chute ou golpe próprio, em qualquer ordem),
// depois o forte, depois o especial.
const LEVES = ['soco', 'chute', 'rasteira', 'atacar'];
const MAX_LEVES = 3;
const REDUCAO_COMBO = [1, 0.8, 0.65, 0.5, 0.4];   // cada golpe seguido tira menos vida

/** @type {NomeAtaque[]} */
const ATAQUES = ['especial', 'forte', 'atacar', 'chute', 'soco'];

// Tamanho do mundo: muda com o cenário, porque a câmera anda para os lados.
const mundo = { sobra: 0 };
const limitarX = (x) => Math.max(MARGEM - mundo.sobra, Math.min(LARGURA - MARGEM + mundo.sobra, x));

class Lutador {
  /**
   * @param {Ficha} ficha
   * @param {number} x
   * @param {number} lado
   */
  constructor(ficha, x, lado, skin = skinPadrao(ficha)) {
    this.ficha = ficha;
    this.skin = skin;
    this.x = x;             // centro do corpo
    this.y = CHAO;          // linha dos pés
    this.vx = 0;
    this.vy = 0;
    this.lado = lado;       // 1 = virado para a direita, -1 = para a esquerda

    /** @type {Partial<Talento>} */
    const talento = TALENTOS[ficha.talento] ?? {};
    this.vidaCheia = Math.round(VIDA_CHEIA * (talento.vida ?? 1));
    this.velocidade = ficha.velocidade * (talento.velocidade ?? 1);
    this.pulo = ficha.pulo * (talento.pulo ?? 1);
    this.defesa = talento.defesa ?? 1;           // quanto do dano passa enquanto defende
    this.ganhoDeEnergia = talento.energia ?? 1;
    this.roubo = talento.roubo ?? 0;             // quanto do dano que causa volta como vida

    this.vida = this.vidaCheia;
    this.energia = 0;       // enche ao bater e ao apanhar; cheia, libera o especial

    // Contadores em passos (1/60 s).
    this.descanso = 0;      // espera para atacar de novo
    this.descansoEsquiva = 0;
    this.esquivando = 0;    // quanto falta para a esquiva acabar
    this.travado = 0;       // preso na defesa logo depois de segurar um golpe
    this.protecao = 0;      // sem poder ser atingido depois de um golpe
    this.sangrando = 0;     // quanto falta para parar de perder vida aos poucos
    this.paralisado = 0;    // quanto falta para voltar a se mexer
    this.dormindo = false;  // paralisado de sono
    this.flecha = 0;        // até onde já chegou o golpe que voa
    this.peso = GRAVIDADE;  // no golpe com salto a queda é mais rápida
    this.pouso = x;         // e já se sabe onde ele termina

    this.jaAcertou = false;
    this.acertos = 0;       // quantas vezes este golpe já pegou
    this.cura = 0;          // fração de vida roubada, guardada até somar 1
    this.venceu = false;
    this.podeEmendar = false;
    this.leves = 0;         // golpes leves já emendados neste combo
    this.apanhou = 0;       // golpes seguidos que levou sem conseguir reagir

    // Quem preenche isto é o teclado, o controle ou o computador. Os da primeira
    // linha valem enquanto a tecla está segurada; os outros são apertos.
    this.comandos = {
      esquerda: false, direita: false, abaixar: false, defender: false,
      pular: 0, soco: 0, chute: 0, atacar: 0, forte: 0, especial: 0, esquivar: 0
    };

    /** @type {NomeAcao} */
    this.acao = 'parado';
    this.quadro = 0;
    this.contador = 0;
  }

  get noChao() { return this.y >= CHAO; }
  get vivo() { return this.vida > 0; }
  get parteDaVida() { return this.vida / this.vidaCheia; }     // de 0 a 1
  get atacando() { return this.golpe !== undefined; }
  get abaixado() { return this.acao === 'abaixar' || this.acao === 'rasteira'; }
  get livre() {
    return this.vivo && !this.atacando && this.travado === 0 && this.acao !== 'dano' && this.acao !== 'esquivar';
  }
  get congelado() { return this.paralisado > 0 && this.acao === 'dano'; }
  get especialPronto() { return this.energia >= ENERGIA_CHEIA; }

  /** @returns {Golpe | undefined} o golpe que está sendo dado agora */
  get golpe() { return this.ficha.golpes[this.acao]; }

  // Esquivando, protegido ou no começo do especial: nada acerta.
  get intocavel() {
    return this.protecao > 0 || this.acao === 'esquivar' ||
      (this.acao === 'especial' && this.quadro < this.golpe.quadroAcerto + (this.golpe.vezes ?? 1));
  }

  // Troca para o outro modo da ficha e fica nele até o fim da luta.
  acordar() {
    this.ficha = /** @type {Ficha} */ (this.ficha.acordado);
    this.velocidade = this.ficha.velocidade * (TALENTOS[this.ficha.talento]?.velocidade ?? 1);
  }

  /** @param {NomeAcao} nome */
  mudarAcao(nome, recomecar = false) {
    if (this.acao === nome && !recomecar) return;
    if (this.golpe?.acorda && this.quadro >= this.golpe.quadroAcerto) this.acordar();
    this.acao = nome;
    this.quadro = 0;
    this.contador = 0;
  }

  atualizar(adversario) {
    const c = this.comandos;
    for (const nome of ['descanso', 'descansoEsquiva', 'travado', 'protecao']) {
      if (this[nome] > 0) this[nome]--;
    }

    if (this.livre) {
      this.virarPara(adversario);
      const direcao = Number(c.direita) - Number(c.esquerda);
      const defendendo = c.defender && this.noChao;
      const agachado = c.abaixar && this.noChao;
      this.vx = defendendo || agachado ? 0 : direcao * this.velocidade;

      const ataque = ATAQUES.find((nome) => c[nome] > 0 && this.podeUsar(nome));
      if (ataque) {
        this.leves = 0;
        this.iniciarAtaque(ataque);
      } else if (c.esquivar > 0 && this.noChao && this.descansoEsquiva === 0) {
        c.esquivar = 0;
        this.esquivando = ESQUIVA.passos;
        this.vx = (direcao || -this.lado) * ESQUIVA.velocidade;   // sem direção, recua
        this.mudarAcao('esquivar');
      } else if (c.pular > 0 && this.noChao && !defendendo) {
        c.pular = 0;
        this.vy = -this.pulo;
      }
    } else if (this.acao === 'esquivar') {
      if (--this.esquivando <= 0) {
        this.descansoEsquiva = ESQUIVA.descanso;
        this.mudarAcao('parado');
      }
    } else {
      if (this.noChao) this.vx *= 0.82;      // atacando ou ferido, desliza até parar
      const ataque = ATAQUES.find((nome) => c[nome] > 0 && this.consegueEmendar(nome));
      if (ataque) {
        this.virarPara(adversario);
        this.vx = this.lado * 6;             // um passo à frente, para não perder o alcance
        this.iniciarAtaque(ataque);
      }
      if (this.golpe?.salto) this.saltar(adversario);
    }
    for (const nome of ['pular', 'soco', 'chute', 'atacar', 'forte', 'especial', 'esquivar']) {
      if (c[nome] > 0) c[nome]--;
    }

    this.mover();

    if (this.livre) {
      if (!this.noChao) this.mudarAcao(this.vy < 0 ? 'pular' : 'cair');
      else if (c.defender) this.mudarAcao('defender');
      else if (c.abaixar) this.mudarAcao('abaixar');
      else if (this.venceu && this.ficha.acoes.vitoria) this.mudarAcao('vitoria');
      else this.mudarAcao(this.vx !== 0 ? 'correr' : 'parado');
    }
    this.animar();
    this.voar();
  }

  // Golpe com salto: dá um passo para trás, passa por cima do outro e cai de frente para as costas dele.
  /** @param {Lutador} adversario */
  saltar(adversario) {
    const { altura, passos, longe } = this.golpe.salto;
    if (this.quadro < 2) {
      this.vx = -this.lado * 3.5;
    } else if (this.quadro === 2 && this.contador === 0 && this.noChao) {
      const perto = Math.abs(adversario.x - this.x) < longe;
      this.pouso = limitarX(perto ? adversario.x + this.lado * 88 : this.x + this.lado * longe);
      this.vx = (this.pouso - this.x) / Math.round(passos * 0.62);       // chega do outro lado antes de descer
      this.vy = -4 * altura / passos;
      this.peso = 8 * altura / passos ** 2;
    } else if (!this.noChao) {
      if (Math.abs(this.pouso - this.x) < Math.abs(this.vx) / 2) this.vx = 0;
      this.virarPara(adversario);
    }
  }

  // Golpe que voa: a cada passo depois do disparo a ponta vai mais longe, até acertar.
  voar() {
    const { golpe } = this;
    if (!golpe?.voa || this.jaAcertou || this.quadro < golpe.quadroAcerto) return;
    const passos = (this.quadro - golpe.quadroAcerto) * this.ficha.acoes[this.acao].ritmo + this.contador;
    this.flecha = Math.min(golpe.alcance, golpe.voa * (passos + 2));
  }

  virarPara(adversario) {
    const distancia = adversario.x - this.x;
    if (Math.abs(distancia) > 6) this.lado = Math.sign(distancia);
  }

  /** @param {NomeAtaque} nome */
  podeUsar(nome) {
    if (this.descanso > 0) return false;
    if (LEVES.includes(nome)) return true;   // os leves também saem no ar
    return this.noChao && (nome !== 'especial' || this.especialPronto);
  }

  /** @param {NomeAtaque} nome */
  consegueEmendar(nome) {
    if (!this.podeEmendar || !this.atacando || !this.vivo) return false;
    const emLeve = LEVES.includes(this.acao);
    if (LEVES.includes(nome)) return emLeve && this.leves < MAX_LEVES;
    if (nome === 'forte') return emLeve && this.noChao;
    return this.acao !== 'especial' && this.noChao && this.especialPronto;
  }

  /** @param {NomeAtaque} nome */
  iniciarAtaque(nome) {
    this.comandos[nome] = 0;
    this.jaAcertou = false;
    this.acertos = 0;
    this.flecha = 0;
    this.podeEmendar = false;
    if (LEVES.includes(nome)) this.leves++;
    if (nome === 'especial') this.energia = 0;
    const rasteira = nome === 'chute' && this.comandos.abaixar && this.noChao;
    this.mudarAcao(rasteira ? 'rasteira' : nome, true);
  }

  mover() {
    this.x = limitarX(this.x + this.vx);
    this.y += this.vy;
    if (this.y >= CHAO) {
      this.y = CHAO;
      this.vy = 0;
    } else {
      this.vy += this.golpe?.salto ? this.peso : GRAVIDADE;
    }
  }

  animar() {
    const { quadros, ritmo } = this.ficha.acoes[this.acao];
    if (this.congelado && this.quadro === Math.min(2, quadros - 1)) { this.paralisado--; return; }
    if (++this.contador < ritmo) return;
    this.contador = 0;

    if (this.quadro < quadros - 1) {
      this.quadro++;
      const { golpe } = this;
      if (golpe?.avanco && this.quadro === golpe.quadroAcerto - 1) this.vx = this.lado * golpe.avanco;
    } else if (this.atacando) {
      this.descanso = this.golpe.descanso;
      this.mudarAcao('parado');
    } else if (this.acao === 'dano') {
      this.protecao = 14;
      this.apanhou = 0;
      this.mudarAcao('parado');
    } else if (this.acao !== 'derrota') {
      this.quadro = 0;      // as outras ações se repetem
    }
  }

  // Retângulo que pode ser atingido.
  get corpo() {
    return {
      esquerda: this.x - MEIO_CORPO, direita: this.x + MEIO_CORPO,
      topo: this.y - (this.abaixado ? ALTURA_ABAIXADO : ALTURA_CORPO), base: this.y
    };
  }

  // Retângulo do golpe, na frente do lutador.
  get areaDoGolpe() {
    const { golpe } = this;
    const { peY, escala } = this.ficha;
    const ponta = this.x + this.lado * (golpe.voa ? this.flecha : golpe.alcance) * escala;
    // Do golpe que voa só a frente machuca: depois que ela passa, dá para sair da esquiva.
    const rabo = golpe.voa ? Math.max(0, this.flecha - golpe.voa * 3) * escala : 0;
    const costas = golpe.dosLados ? 2 * this.x - ponta : this.x + this.lado * rabo;
    return {
      esquerda: Math.min(costas, ponta), direita: Math.max(costas, ponta),
      topo: this.y - (peY - golpe.topo) * escala, base: this.y - (peY - golpe.base) * escala
    };
  }

  // Devolve os dados do golpe se ele encostou neste passo, ou null.
  /** @returns {Acerto | null} */
  acerta(adversario) {
    const { golpe } = this;
    if (!golpe || this.jaAcertou) return null;
    if (golpe.voa ? this.flecha === 0 : this.quadro !== golpe.quadroAcerto + this.acertos) return null;
    if (golpe.projetil && this.flecha >= golpe.alcance) return null;        // caiu no chão
    const escapou = golpe.pegaEsquiva && adversario.acao === 'esquivar' ? adversario.protecao > 0 : adversario.intocavel;
    if (!adversario.vivo || escapou) return null;
    const a = this.areaDoGolpe;
    const b = adversario.corpo;
    const encostou = a.esquerda < b.direita && a.direita > b.esquerda && a.topo < b.base && a.base > b.topo;
    const ultimo = this.acertos + 1 >= (golpe.vezes ?? 1);
    return encostou ? { tipo: /** @type {NomeAtaque} */ (this.acao), golpe, area: a, ultimo } : null;
  }

  /** @param {Acerto} acerto */
  sofrer({ tipo, golpe, ultimo }, direcao) {
    // O golpe forte quebra a defesa. Os outros passam só um pouco e não nocauteiam.
    if (this.acao === 'defender' && tipo !== 'forte') {
      const dano = Math.min(this.vida - 1, Math.ceil(golpe.dano * CORTE_DEFESA * this.defesa));
      this.vida -= dano;
      this.vx = direcao * 10;
      this.travado = 14;
      this.ganharEnergia(6);
      return { defendeu: true, dano };
    }
    const reducao = REDUCAO_COMBO[Math.min(this.apanhou, REDUCAO_COMBO.length - 1)];
    const firmeza = this.acao === 'defender' ? this.defesa : 1;
    const dano = Math.max(1, Math.round(golpe.dano * reducao * firmeza));
    this.vida = Math.max(0, this.vida - dano);
    this.dormindo = golpe.dorme === true && this.apanhou === 0;
    this.paralisado = golpe.dorme && !this.dormindo ? 0 : Math.round((golpe.paralisa ?? 0) * reducao);
    this.apanhou++;
    this.podeEmendar = false;
    this.travado = 0;
    this.vx = direcao * (ultimo ? golpe.joga ?? EMPURRAO[tipo] : 2);     // no meio da sequência quase não sai do lugar
    this.ganharEnergia(dano);
    this.mudarAcao(this.vivo ? 'dano' : 'derrota', true);
    return { defendeu: false, dano };
  }

  // Golpe de vários acertos: se o primeiro passou pela defesa, os outros saem nos quadros seguintes.
  /** @param {Golpe} golpe */
  contarAcerto(golpe, defendeu) {
    this.acertos++;
    this.jaAcertou = defendeu || this.acertos >= (golpe.vezes ?? 1);
  }

  // Talento de roubar vida: parte do dano volta para quem bateu.
  absorver(dano) {
    if (!this.vivo || this.roubo === 0) return false;
    this.cura += dano * this.roubo;
    const inteiro = Math.floor(this.cura + 1e-6);     // a folga evita perder 1 no arredondamento
    this.cura -= inteiro;
    this.vida = Math.min(this.vidaCheia, this.vida + inteiro);
    return inteiro > 0;
  }

  ganharEnergia(quanto) {
    this.energia = Math.min(ENERGIA_CHEIA, this.energia + quanto * this.ganhoDeEnergia);
  }

  desenhar(ctx) {
    const { ficha } = this;
    const { quadros } = ficha.acoes[this.acao];
    const imagem = imagemDa(ficha, this.acao, this.skin);
    let quadro = this.quadro;
    // Recuando de frente para o adversário: a corrida toca ao contrário.
    if ((this.acao === 'correr' || this.acao === 'esquivar') && this.vx * this.lado < 0) quadro = quadros - 1 - quadro;

    const altura = Math.min(1, (CHAO - this.y) / 220);
    ctx.fillStyle = `rgba(29, 16, 38, ${0.45 - altura * 0.25})`;
    const meia = 54 - altura * 20;
    ctx.fillRect(this.x - meia, CHAO - 3, meia * 2, 6);
    ctx.fillRect(this.x - meia + 9, CHAO - 6, meia * 2 - 18, 12);

    // Na esquiva, duas cópias transparentes ficam para trás como rastro.
    const copias = this.acao === 'esquivar' ? [[4, 0.2], [2, 0.4], [0, 1]] : [[0, 1]];
    const [largura, alto] = ficha.quadro;
    const treme = this.congelado && !this.dormindo && !menosMovimento.matches ? (this.paralisado >> 2) % 2 * 4 - 2 : 0;
    for (const [atraso, opacidade] of copias) {
      ctx.save();
      ctx.globalAlpha = opacidade;
      ctx.translate(Math.round(this.x - this.vx * atraso) + treme, Math.round(this.y));
      if (this.congelado && this.dormindo) ctx.filter = 'saturate(0.6) brightness(0.8)';
      else if (this.congelado && this.paralisado % 16 < 10) ctx.filter = 'sepia(1) saturate(5) brightness(1.25)';     // dourado
      ctx.scale(this.lado * ficha.olhaPara * ficha.escala, ficha.escala * (ficha.acoes[this.acao].achatar ?? 1));
      ctx.drawImage(
        imagem,
        quadro * largura, 0, largura, alto,
        -ficha.centroX, -ficha.peY, largura, alto
      );
      ctx.restore();
    }
  }
}
