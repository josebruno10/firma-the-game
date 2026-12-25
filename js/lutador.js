const LARGURA = 1024;
const ALTURA = 576;
const CHAO = 520;
const GRAVIDADE = 0.8;
const BARRAS = 2;           // barras de vida, tudo no mesmo round
const VIDA_CHEIA = 140 * BARRAS;
const MARGEM = 45;          // distância mínima até a borda da tela
const MEIO_CORPO = 36;      // metade da largura que pode ser atingida
const ALTURA_CORPO = 150;
const ALTURA_ABAIXADO = 104;   // o soco passa por cima
const DISTANCIA_MAXIMA = 900;  // para os dois caberem sempre na tela
const MEMORIA_TECLA = 8;    // um aperto adiantado ainda vale por 8 passos

// A defesa segura tudo, menos o golpe forte, que quebra ela e deixa tonto. Do especial passa um pouco.
const CORTE_DEFESA = 0.2;     // parte do dano do especial que passa
const TONTO = 45;             // passos parado depois de ter a defesa quebrada
const ENERGIA_CHEIA = 100;    // barra do especial
// Só o começo da esquiva desvia (janela). Desviar na hora do golpe abre o counter.
const ESQUIVA = { passos: 16, janela: 10, velocidade: 13, descanso: 40 };
// Passos para responder depois de defender ou de desviar. O golpe sai na hora e ninguém interrompe.
const CONTRA = { defesa: 22, esquiva: 45 };
const FORCA_DO_COUNTER = 1.5;
const ATRITO = 0.82;          // atacando ou ferido, desliza até parar
const EMPURRAO = { soco: 4, chute: 6, rasteira: 5, voadora: 3, atacar: 5.5, agarrar: 9, forte: 13, especial: 16 };
const PROVOCACAO = 20;         // quanto a barra do especial enche se ninguém interromper

// Combo: quem acerta pode emendar o próximo golpe sem esperar o anterior acabar.
// A ordem é até 3 golpes leves (soco, chute ou golpe próprio, em qualquer ordem),
// depois o forte, depois o especial.
const LEVES = ['soco', 'chute', 'rasteira', 'voadora', 'atacar'];
const MAX_LEVES = 3;
const REDUCAO_COMBO = [1, 0.8, 0.65, 0.5, 0.4];   // cada golpe seguido tira menos vida

/** @type {NomeAtaque[]} */
const ATAQUES = ['especial', 'agarrar', 'forte', 'atacar', 'chute', 'soco'];

// Tamanho do mundo: muda com o cenário, porque a câmera anda para os lados.
const mundo = { sobra: 0, gravidade: GRAVIDADE, impulso: 1 };      // as duas últimas mudam na gravidade de lua (regras.js)
const limitarX = (x) => Math.max(MARGEM - mundo.sobra, Math.min(LARGURA - MARGEM + mundo.sobra, x));

const COLADO = 50;            // distância de quem aparece nas costas do outro

// Ctrl + Z: o lutador guarda onde esteve e volta por esse caminho.
const LEMBRANCA = 120;        // passos guardados (2 segundos)
const REBOBINA = 4;           // passos desfeitos a cada passo do jogo

// Um quadro da imagem pintado de uma cor só.
const folhaDaSilhueta = document.createElement('canvas');
function silhueta(imagem, quadro, largura, alto, cor) {
  Object.assign(folhaDaSilhueta, { width: largura, height: alto });      // mudar o tamanho também limpa
  const c = folhaDaSilhueta.getContext('2d');
  c.drawImage(imagem, quadro * largura, 0, largura, alto, 0, 0, largura, alto);
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = cor;
  c.fillRect(0, 0, largura, alto);
  return folhaDaSilhueta;
}

// Quem está com os controles trocados aparece com defeito: cores separadas e faixas fora do lugar.
/** @param {QuadroPronto} pronto */
function desenharComDefeito(ctx, pronto, passos) {
  const { imagem, quadro, largura, altura: alto, centroX, peY } = pronto;
  const parado = menosMovimento.matches;
  const treme = parado ? 2 : 2 + (passos >> 2) % 3;
  ctx.globalAlpha = 0.6;
  ctx.drawImage(silhueta(imagem, quadro, largura, alto, '#ff2a5f'), -centroX - treme, -peY);
  ctx.drawImage(silhueta(imagem, quadro, largura, alto, '#2ae6ff'), -centroX + treme, -peY);
  ctx.globalAlpha = 1;
  const FAIXA = 8;
  for (let y = 0; y < alto; y += FAIXA) {
    const fora = !parado && ((y / FAIXA) * 7 + (passos >> 3) * 5) % 11 < 2 ? ((passos >> 3) % 2 ? 6 : -6) : 0;
    ctx.drawImage(imagem, quadro * largura, y, largura, FAIXA, fora - centroX, y - peY, largura, FAIXA);
  }
}

class Lutador {
  /**
   * @param {Ficha} ficha
   * @param {number} x
   * @param {number} lado
   */
  constructor(ficha, x, lado, skin = skinPadrao(ficha)) {
    this.ficha = ficha;
    this.fichaDoComeco = ficha;
    this.skin = skin;
    this.x = x;             // centro do corpo
    this.y = CHAO;          // linha dos pés
    this.vx = 0;
    this.vy = 0;
    this.lado = lado;       // 1 = virado para a direita, -1 = para a esquerda

    // De que time é, quem controla e onde aparece. Os modos com mais gente mudam isto (turma.js).
    this.time = lado > 0 ? 1 : 2;
    /** @type {'j1' | 'j2' | 'pc' | 'amigo'} */
    this.quem = lado > 0 ? 'j1' : 'j2';
    this.lugar = this.time;                      // número das barras dele no placar
    this.cor = lado > 0 ? '#ffc13b' : '#5fdcd3'; // da setinha em cima da cabeça
    this.visita = false;                         // só passou para ajudar: ninguém acerta (amigo.js)
    /** @type {'' | 'chegando' | 'batendo' | 'saindo'} */
    this.cena = '';
    this.caido = 0;                              // há quantos passos está no chão, sem vida (dupla.js)
    this.teto = 0;                               // até onde a vida volta enquanto descansa

    /** @type {Partial<Talento>} */
    const talento = TALENTOS[ficha.talento] ?? {};
    this.vidaCheia = Math.round(VIDA_CHEIA / BARRAS * (talento.vida ?? 1)) * BARRAS;
    this.totalDeBarras = BARRAS;
    this.velocidade = ficha.velocidade * (talento.velocidade ?? 1);
    this.pulo = ficha.pulo * (talento.pulo ?? 1);
    this.defesa = talento.defesa ?? 1;           // quanto do dano passa enquanto defende
    this.ganhoDeEnergia = talento.energia ?? 1;
    this.roubo = talento.roubo ?? 0;             // quanto do dano que causa volta como vida
    this.furia = talento.furia;                  // bate mais forte quanto menos vida tem
    this.desfaz = talento.desfaz ?? 0;           // parte da vida que volta com o Ctrl + Z; 0 = não tem ou já usou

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
    this.tonto = false;     // paralisado porque quebraram a defesa
    this.semDefesa = false; // a defesa quebrou neste golpe
    this.perdeuBarra = false;
    this.contra = 0;        // quanto falta para perder a chance de responder
    /** @type {'' | 'defesa' | 'esquiva'} o que deu a chance de responder */
    this.chance = '';
    /** @type {'' | 'defesa' | 'esquiva'} o golpe de agora é uma resposta? */
    this.resposta = '';
    this.emendado = false;  // o golpe de agora saiu no meio de um combo
    this.inicioDaEsquiva = x;
    this.desviado = false;  // o outro desviou deste golpe
    this.flecha = 0;        // até onde já chegou o golpe que voa
    this.peso = GRAVIDADE;  // no golpe com salto a queda é mais rápida
    this.pouso = x;         // e já se sabe onde ele termina

    // Golpes que tiram o outro do chão.
    /** @type {Lutador | null} */
    this.segurando = null;  // quem está na mão dele
    this.agarrando = false; // no agarrão: quem muda os quadros é o agarrao.js
    /** @type {{ x: number, y: number, angulo: number } | null} */
    this.preso = null;      // está na mão do outro: onde ficam os pés e para que lado o corpo aponta
    this.suspenso = 0;      // quanto falta para despencar
    this.despenca = false;
    this.lancado = false;   // voando para longe: se chegar na beirada da tela, bate e volta
    this.bateu = false;     // bateu na beirada neste passo
    this.deitado = 0;       // quanto falta para se levantar
    this.caiu = false;      // bateu no chão neste passo
    this.sentido = 1;       // para que lado escorrega
    this.enfumacado = false;
    this.socos = 0;         // quantos já deu nesta luta
    this.seguidos = 0;      // quantas vezes usou o mesmo golpe, sem trocar
    this.ultimoAtaque = '';

    this.vez = 0;           // qual versão do golpe que alterna é a de agora
    this.trocado = 0;       // quanto falta para a esquerda e a direita voltarem ao lugar
    this.florido = false;   // o chão está cheio das pétalas dele
    this.lento = false;     // o chão está cheio das pétalas do outro
    this.colheita = 0;      // de 0 a 1: quantas pétalas entraram neste golpe
    this.inicioDoCorte = x;
    /** @type {{ x: number, y: number, lado: number, aparencia: [NomeAcao, number] }[]} */
    this.passado = [];
    this.voltando = false;  // está desfazendo os últimos passos

    // O CSS do Vitor (caixas.js).
    this.flex = 0;          // quanto falta para o display: flex desligar
    this.maximo = 0;        // quanto falta para perder a força máxima, que centraliza o outro
    this.constrangido = 0;  // quanto falta para passar a vergonha
    this.parou = false;     // com vergonha: neste passo o golpe não andou
    this.comemorando = 0;   // passos desde que as setas começaram a subir

    // O Lucas (lucas.js).
    this.radioativo = false; // sangrando, e verde
    this.despertou = false; // já mudou de modo por estar com pouca vida
    this.modo = 0;          // quanto falta para voltar do outro modo

    // O Professor (professor.js).
    this.carregando = 0;    // quanto falta para destravar depois do golpe
    this.jaFalou = false;   // já disse a fala do golpe próprio nesta luta
    this.perdeu = false;

    this.jaAcertou = false;
    this.acertos = 0;       // quantas vezes este golpe já pegou
    this.cura = 0;          // fração de vida roubada, guardada até somar 1
    this.venceu = false;
    this.provocou = false;  // terminou a provocação neste passo
    this.podeEmendar = false;
    this.leves = 0;         // golpes leves já emendados neste combo
    this.apanhou = 0;       // golpes seguidos que levou sem conseguir reagir

    // Quem preenche isto é o teclado, o controle ou o computador. Os da primeira
    // linha valem enquanto a tecla está segurada; os outros são apertos.
    this.comandos = {
      esquerda: false, direita: false, abaixar: false, defender: false,
      pular: 0, soco: 0, chute: 0, atacar: 0, forte: 0, especial: 0, esquivar: 0, agarrar: 0, provocar: 0, chamar: 0
    };

    /** @type {NomeAcao} */
    this.acao = 'parado';
    this.quadro = 0;
    this.contador = 0;
  }

  get noChao() { return this.y >= CHAO; }
  get vivo() { return this.vida > 0; }
  get vidaPorBarra() { return this.vidaCheia / this.totalDeBarras; }
  get barras() { return Math.ceil(this.vida / this.vidaPorBarra); }      // quantas ainda tem, contando a de agora
  get parteDaVida() { return this.vida / this.vidaCheia; }     // de 0 a 1
  get atacando() { return this.golpe !== undefined; }
  get abaixado() { return this.acao === 'abaixar' || this.acao === 'rasteira'; }
  get livre() {
    return this.vivo && !this.atacando && this.travado === 0 && !['dano', 'esquivar', 'provocar', 'transformar'].includes(this.acao);
  }
  get congelado() { return this.paralisado > 0 && this.acao === 'dano'; }
  get especialPronto() { return this.energia >= ENERGIA_CHEIA; }

  /** @returns {Golpe | undefined} o golpe que está sendo dado agora */
  get golpe() {
    const golpe = this.ficha.golpes[this.acao];
    return golpe?.versoes ? golpe.versoes[this.vez % golpe.versoes.length] : golpe;
  }

  // A ação que tem os desenhos de agora: a versão de um golpe pode usar outra.
  /** @returns {NomeAcao} */
  get desenho() { return this.golpe?.acao ?? this.acao; }

  // No golpe com "surge": sumiu, e depois está atrás do outro sem ele perceber.
  get sumiu() { return this.golpe?.surge > 0 && this.quadro >= this.golpe.surge - 2 && this.quadro < this.golpe.quadroAcerto; }
  get espreitando() { return this.golpe?.surge > 0 && this.quadro >= this.golpe.surge && this.quadro <= this.golpe.quadroAcerto; }

  get naSombra() { return this.enfumacado && (this.suspenso > 0 || this.despenca); }

  get desviando() { return this.acao === 'esquivar' && ESQUIVA.passos - this.esquivando < ESQUIVA.janela; }

  get derrubado() { return this.suspenso > 0 || this.despenca || this.deitado > 0; }

  // Quanto o talento aumenta o dano agora: mais um tanto a cada parte da vida que já perdeu.
  get raiva() { return this.furia ? 1 + this.furia.soma * Math.floor((1 - this.parteDaVida) / this.furia.cada + 1e-6) : 1; }

  // Protegido, caído, sumido, respondendo ou no começo do especial: nada acerta.
  get intocavel() {
    return this.protecao > 0 || this.derrubado || this.voltando || this.sumiu || this.acao === 'transformar' || this.cena === 'chegando' ||
      (this.resposta !== '' && LEVES.includes(this.acao) && this.quadro <= this.golpe.quadroAcerto) ||
      (this.acao === 'especial' && this.quadro <= this.golpe.quadroAcerto + ((this.golpe.vezes ?? 1) - 1) * (this.golpe.aCada ?? 1));
  }

  // Muda quantas barras de vida ele tem. O tamanho de cada uma continua o mesmo.
  darBarras(quantas) {
    this.vidaCheia = this.vidaPorBarra * quantas;
    this.totalDeBarras = quantas;
    this.vida = this.vidaCheia;
  }

  // Troca para o outro modo da ficha, ou volta para o primeiro.
  trocarDeModo() {
    this.ficha = /** @type {Ficha} */ (this.ficha.acordado ?? this.fichaDoComeco);
    this.modo = this.ficha.dura ?? 0;
    this.velocidade = this.ficha.velocidade * (TALENTOS[this.ficha.talento]?.velocidade ?? 1);
  }

  /** @param {NomeAcao} nome */
  mudarAcao(nome, recomecar = false) {
    if (this.acao === nome && !recomecar) return;
    if ((this.golpe?.acorda || this.golpe?.apaga) && this.quadro >= this.golpe.quadroAcerto) this.trocarDeModo();
    if (this.acao === 'transformar') {
      this.trocarDeModo();
      this.protecao = 20;
    }
    this.acao = nome;
    this.quadro = 0;
    this.contador = 0;
  }

  atualizar(adversario) {
    if (this.voltando) { this.rebobinar(); return; }
    if (this.desfaz > 0) this.lembrar();
    const c = this.comandos;
    for (const nome of ['descanso', 'descansoEsquiva', 'travado', 'protecao', 'contra', 'trocado', 'flex', 'maximo', 'constrangido', 'carregando', 'modo']) {
      if (this[nome] > 0) this[nome]--;
    }
    this.parou = this.atacando && this.constrangido % 3 === 1;      // de vergonha, o golpe perde um passo a cada três
    if (this.parou) return;

    this.mudarSozinho();
    const resposta = this.qualResposta();
    if (resposta) {
      this.responder(resposta, adversario);
    } else if (this.livre) {
      this.virarPara(adversario);
      const direcao = (Number(c.direita) - Number(c.esquerda)) * (this.trocado > 0 ? -1 : 1);
      const defendendo = c.defender && this.noChao;
      const agachado = c.abaixar && this.noChao;
      this.vx = defendendo || agachado ? 0 : direcao * this.velocidade * (this.lento ? LENTIDAO : 1) * (this.constrangido > 0 ? LENTIDAO_CSS : 1);

      const ataque = ATAQUES.find((nome) => c[nome] > 0 && this.podeUsar(nome));
      if (ataque) {
        this.leves = 0;
        this.iniciarAtaque(ataque);
      } else if (c.esquivar > 0 && this.noChao && this.descansoEsquiva === 0) {
        c.esquivar = 0;
        this.esquivando = ESQUIVA.passos;
        this.inicioDaEsquiva = this.x;
        this.vx = (direcao || -this.lado) * ESQUIVA.velocidade;   // sem direção, recua
        this.mudarAcao('esquivar');
      } else if (c.provocar > 0 && this.noChao && this.descanso === 0) {
        c.provocar = 0;
        this.vx = 0;
        this.mudarAcao('provocar');
      } else if (c.pular > 0 && this.noChao && !defendendo) {
        c.pular = 0;
        this.vy = -this.pulo * mundo.impulso;
      }
    } else if (this.acao === 'esquivar') {
      if (--this.esquivando <= 0) {
        this.descansoEsquiva = ESQUIVA.descanso;
        this.mudarAcao('parado');
      }
    } else {
      if (this.noChao) this.vx *= this.deitado > 0 ? 0.92 : ATRITO;      // caído, escorrega mais
      const ataque = ATAQUES.find((nome) => c[nome] > 0 && this.consegueEmendar(nome));
      if (ataque) {
        this.virarPara(adversario);
        this.vx = this.lado * 6;             // um passo à frente, para não perder o alcance
        this.iniciarAtaque(ataque);
        this.emendado = true;
      }
      if (this.golpe?.sobe && this.quadro >= 2 && this.quadro < this.golpe.surge) this.vy = -this.golpe.sobe;
      if (this.golpe?.salto) this.saltar(adversario);
      if (this.golpe?.corta) this.cortar(adversario);
      if (this.espreitando && adversario.acao !== 'esquivar') this.seguirDePerto(adversario);
    }
    for (const nome of ['pular', 'soco', 'chute', 'atacar', 'forte', 'especial', 'esquivar', 'agarrar', 'provocar', 'chamar']) {
      if (c[nome] > 0) c[nome]--;
    }

    this.mover();

    if (this.livre) {
      if (!this.noChao) this.mudarAcao(this.vy < 0 ? 'pular' : 'cair');
      else if (c.defender) this.mudarAcao('defender');
      else if (c.abaixar) this.mudarAcao('abaixar');
      else if (this.venceu && this.ficha.acoes.vitoria) this.mudarAcao('vitoria');
      else if (this.perdeu && this.ficha.acoes.derrota.repete) this.lamentar();
      else this.mudarAcao(this.vx !== 0 ? 'correr' : 'parado');
    }
    this.animar();
    this.voar();
  }

  // Com pouca vida, uma vez por luta, vai para o outro modo. Quando o tempo dele acaba, volta.
  mudarSozinho() {
    if (!this.livre || !this.noChao || this.venceu || this.perdeu) return;
    const { desperta, dura } = this.ficha;
    if (dura && this.modo === 0) this.trocarDeModo();
    else if (!dura && desperta && !this.despertou && this.parteDaVida <= desperta) {
      this.despertou = true;
      this.vx = 0;
      this.mudarAcao('transformar');
    }
  }

  // Defendeu ou desviou agora há pouco: qual golpe foi apertado para responder?
  /** @returns {NomeAtaque | undefined} */
  qualResposta() {
    if (this.contra === 0 || !this.noChao || !(this.livre || this.acao === 'defender' || this.acao === 'esquivar')) return undefined;
    const servem = this.chance === 'esquiva' ? [...LEVES, 'forte'] : LEVES;        // depois de defender, só os rápidos
    return ATAQUES.find((nome) => servem.includes(nome) && this.comandos[nome] > 0);
  }

  // Avança o bastante para o golpe alcançar o outro.
  /** @param {NomeAtaque} nome @param {Lutador} adversario */
  responder(nome, adversario) {
    this.virarPara(adversario);
    this.travado = 0;
    this.contra = 0;
    this.leves = 0;
    this.iniciarAtaque(nome);
    this.resposta = this.chance;
    const { golpe } = this;
    const passos = golpe.quadroAcerto * this.ficha.acoes[this.desenho].ritmo;
    const falta = golpe.voa || golpe.alcance === 0 ? 0 : Math.abs(adversario.x - this.x) - golpe.alcance * this.ficha.escala;
    this.vx = this.lado * Math.max(6, Math.min(32, falta * (1 - ATRITO) / (1 - ATRITO ** passos)));
  }

  /** @param {'defesa' | 'esquiva'} como */
  ganharChance(como) {
    this.chance = como;
    this.contra = CONTRA[como];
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

  // Golpe que corta: no instante do acerto aparece do outro lado de quem estiver ao alcance.
  /** @param {Lutador} adversario */
  cortar(adversario) {
    const { golpe } = this;
    if (this.quadro !== golpe.quadroAcerto - 1 || this.contador !== this.ritmoDeAgora - 1) return;
    const alcance = golpe.alcance * this.ficha.escala;
    const falta = (adversario.x - this.x) * this.lado;
    this.inicioDoCorte = this.x;
    this.vx = 0;
    this.x = limitarX(falta > 0 && falta < alcance ? adversario.x + this.lado * 130 : this.x + this.lado * alcance * 0.8);
  }

  // Colado nas costas do outro, virado para ele.
  /** @param {Lutador} alvo */
  seguirDePerto(alvo) {
    this.x = limitarX(alvo.x - this.lado * (this.golpe.colado ?? COLADO));
    this.y = CHAO;
    this.vx = this.vy = 0;
  }

  // Perdeu no tempo, ainda de pé: vai direto para o fim da derrota.
  lamentar() {
    if (this.acao === 'derrota') return;
    this.mudarAcao('derrota');
    const { quadros, repete } = this.ficha.acoes.derrota;
    this.quadro = quadros - repete - 2;
  }

  // Chegou voando na beirada da tela: bate e volta um pouco.
  baterNaBeirada() {
    if (!this.lancado) return;
    this.lancado = false;
    this.bateu = true;
    this.vx *= -0.3;
    this.sentido *= -1;
  }

  // Leva um susto: para o que estava fazendo, sem perder vida.
  levarSusto(direcao) {
    this.contra = this.travado = 0;
    this.podeEmendar = false;
    this.vx = direcao * 5;
    this.mudarAcao('dano', true);
  }

  // Tira tudo o que segura o lutador: sono, tontura, queda...
  limpar() {
    this.perdeuBarra = this.semDefesa = this.tonto = this.dormindo = this.enfumacado = this.despenca = this.lancado = this.radioativo = false;
    this.paralisado = this.sangrando = this.suspenso = this.deitado = this.trocado = 0;
    this.preso = null;
    this.vx = this.vy = 0;
  }

  // Saiu da luta em dupla: larga tudo o que estava fazendo e vai recuperar um pouco de vida.
  descansar() {
    this.limpar();
    for (const nome of ['descanso', 'descansoEsquiva', 'esquivando', 'travado', 'protecao', 'contra', 'flex', 'maximo', 'constrangido', 'carregando', 'apanhou', 'leves', 'caido']) this[nome] = 0;
    this.florido = this.lento = this.podeEmendar = this.voltando = false;
    this.segurando = null;
    this.y = CHAO;
    this.teto = Math.min(this.vidaCheia, this.vida + DESCANSO_MAXIMO);
    this.mudarAcao('parado', true);
  }

  // Ctrl + Z: em vez de perder a barra, volta pelo caminho que fez e recupera um pouco de vida.
  desfazer() {
    this.vida += Math.round(this.vidaCheia * this.desfaz);
    this.desfaz = this.apanhou = this.constrangido = 0;
    this.limpar();
    this.voltando = true;
    this.mudarAcao('parado', true);
  }

  lembrar() {
    this.passado.push({ x: this.x, y: this.y, lado: this.lado, aparencia: this.aparencia });
    if (this.passado.length > LEMBRANCA) this.passado.shift();
  }

  rebobinar() {
    this.passado.length = Math.max(0, this.passado.length - REBOBINA);
    const antes = this.passado[this.passado.length - 1];
    if (antes) {
      this.x = antes.x;
      this.y = antes.y;
      this.lado = antes.lado;
      return;
    }
    this.voltando = false;
    this.protecao = 45;
  }

  // Golpe que voa: a cada passo depois do disparo a ponta vai mais longe, até acertar.
  voar() {
    const { golpe } = this;
    if (!golpe?.voa || (this.jaAcertou && !golpe.atravessa) || this.quadro < golpe.quadroAcerto) return;
    const passos = (this.quadro - golpe.quadroAcerto) * this.ficha.acoes[this.desenho].ritmo + this.contador;
    this.flecha = Math.min(golpe.alcance, golpe.voa * (passos + 2));
  }

  virarPara(adversario) {
    if (adversario.espreitando) return;            // não percebeu quem está atrás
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
    if (!this.podeEmendar || !this.atacando || !this.vivo || nome === 'agarrar') return false;
    if (this.golpe.aereo && !this.noChao) return false;        // um por pulo: o combo continua no chão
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
    this.colheita = 0;
    this.flecha = 0;
    const { versoes } = this.ficha.golpes[nome];
    if (versoes) this.vez = !versoes[0].liga ? this.vez + 1 : this.maximo > 0 ? 2 : this.flex > 0 ? 1 : 0;
    this.segurando = null;
    this.resposta = '';
    this.emendado = false;
    this.desviado = false;
    this.podeEmendar = false;
    if (LEVES.includes(nome)) this.leves++;
    if (nome === 'especial') this.energia = 0;
    /** @type {NomeAtaque} */
    const ataque = !this.noChao && (nome === 'soco' || nome === 'chute') ? 'voadora'
      : nome === 'chute' && this.comandos.abaixar ? 'rasteira' : nome;
    this.seguidos = ataque === this.ultimoAtaque ? this.seguidos + 1 : 1;
    this.ultimoAtaque = ataque;
    this.mudarAcao(ataque, true);
  }

  mover() {
    if (this.suspenso > 0) {            // parado no ar; no fim, cai pesado
      this.y += (CHAO - 120 - this.y) * 0.18;
      this.vx = 0;
      this.despenca = --this.suspenso === 0;
      this.vy = 18;
      return;
    }
    const destino = this.x + this.vx;
    this.x = limitarX(destino);
    if (this.x !== destino) this.baterNaBeirada();
    this.y += this.vy;
    if (this.y >= CHAO) {
      this.y = CHAO;
      this.vy = 0;
      if (this.despenca) this.deitar(this.sentido, this.enfumacado ? 20 : 9);
      else if (this.golpe?.aereo && this.quadro < 3) { this.quadro = 3; this.contador = 0; }      // tocou o chão
    } else {
      this.vy += this.golpe?.salto ? this.peso : mundo.gravidade;
    }
  }

  // Bate no chão, escorrega e fica caído um instante.
  deitar(direcao, impulso) {
    this.despenca = this.lancado = false;
    this.deitado = 28;
    this.caiu = true;
    this.y = CHAO;
    this.vy = 0;
    this.vx = direcao * impulso;
    this.mudarAcao(this.vivo ? 'dano' : 'derrota', true);
    this.quadro = Math.min(5, this.ficha.acoes[this.acao].quadros - 1);      // depois de se levantar, já volta a lutar
  }

  // Emendado, o golpe lento se prepara mais depressa. Sem isso ele chegava quando o outro já
  // estava protegido, e passava direto.
  get ritmoDeAgora() {
    const { golpe } = this;
    if (this.emendado && golpe?.emenda && this.quadro < golpe.quadroAcerto) return golpe.emenda;
    const { ritmo, quadros, repete = 0, vagar = 4 } = this.ficha.acoes[this.desenho];
    if (golpe?.aereo && this.quadro === 3) return 7;           // amortece, e dá tempo de emendar
    if (golpe?.pega && this.quadro === quadros - 1 && !this.jaAcertou) return golpe.erra;
    return repete && this.quadro >= quadros - repete ? Math.round(ritmo * vagar) : ritmo;      // os que se repetem passam devagar
  }

  animar() {
    const { quadros, repete } = this.ficha.acoes[this.desenho];
    const ritmo = this.ritmoDeAgora;
    if (this.carregando > 0 && this.livre && this.carregando % 14 > 4) return;      // a animação trava enquanto carrega
    if (this.preso || this.agarrando || this.suspenso > 0 || this.despenca) return;
    if (this.golpe?.aereo && this.quadro === 2 && !this.noChao) return;      // segura o chute até cair
    if (this.deitado > 0) { this.deitado--; return; }
    if (this.congelado && this.quadro === Math.min(2, quadros - 1)) { this.paralisado--; return; }
    if (++this.contador < ritmo) return;
    this.contador = 0;

    if (this.quadro < quadros - 1) {
      this.quadro++;
      const { golpe } = this;
      if (golpe?.avanco && this.quadro === golpe.quadroAcerto - 1) this.vx = this.lado * golpe.avanco;
      // Não conseguiu agarrar ninguém: vai direto para o fim do golpe.
      if (golpe?.agarra && !this.segurando && this.quadro > golpe.quadroAcerto) this.quadro = Math.max(this.quadro, golpe.agarra);
      if (golpe?.pega && this.quadro > golpe.quadroAcerto) this.quadro = quadros - 1;
    } else if (this.atacando) {
      const { descanso } = this.golpe;
      this.mudarAcao('parado');       // pode trocar de modo, e com ele a trava
      this.descanso = descanso + (this.ficha.trava ?? 0);
      this.carregando = this.ficha.trava && !this.venceu ? this.descanso : 0;
    } else if (this.acao === 'dano') {
      this.protecao = Math.max(this.protecao, 14);
      this.apanhou = 0;
      this.mudarAcao('parado');
    } else if (this.acao === 'provocar') {
      this.provocou = true;
      this.ganharEnergia(PROVOCACAO);
      this.mudarAcao('parado');
    } else if (this.acao === 'transformar') {
      this.mudarAcao('parado');
    } else if (this.acao !== 'derrota') {
      this.quadro = 0;      // as outras ações se repetem
    } else if (repete) {
      this.quadro = quadros - repete;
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
    const costas = golpe.corta ? this.inicioDoCorte : golpe.dosLados ? 2 * this.x - ponta : this.x + this.lado * rabo;
    const frente = golpe.corta ? this.x : ponta;
    return {
      esquerda: Math.min(costas, frente), direita: Math.max(costas, frente),
      topo: this.y - (peY - golpe.topo) * escala, base: this.y - (peY - golpe.base) * escala
    };
  }

  // Devolve os dados do golpe se ele encostou neste passo, ou null.
  /** @returns {Acerto | null} */
  acerta(adversario) {
    const { golpe } = this;
    if (!golpe || this.jaAcertou || this.desviado || golpe.liga || golpe.quica || golpe.pega) return null;
    if (golpe.aereo && this.noChao) return null;
    if (golpe.certeiro || golpe.aereo ? this.quadro < golpe.quadroAcerto : golpe.voa ? this.flecha === 0 : this.quadro !== golpe.quadroAcerto + this.acertos * (golpe.aCada ?? 1)) return null;
    if (golpe.projetil && this.flecha >= golpe.alcance) return null;        // caiu no chão
    if (!adversario.vivo || adversario.intocavel || (golpe.fura && !adversario.noChao)) return null;
    const a = this.areaDoGolpe;
    const b = adversario.corpo;
    const desvia = adversario.desviando && !golpe.pegaEsquiva;
    if (desvia) {                       // vale de onde a esquiva começou, porque ela já saiu do lugar
      b.esquerda = Math.min(b.esquerda, adversario.inicioDaEsquiva - MEIO_CORPO);
      b.direita = Math.max(b.direita, adversario.inicioDaEsquiva + MEIO_CORPO);
    }
    const encostou = golpe.certeiro || (a.esquerda < b.direita && a.direita > b.esquerda && a.topo < b.base && a.base > b.topo);
    const ultimo = this.acertos + 1 >= (golpe.vezes ?? 1);
    if (!encostou) return null;
    return {
      tipo: /** @type {NomeAtaque} */ (this.acao), golpe, area: a, ultimo, desviou: desvia,
      forca: this.raiva * (this.resposta === 'esquiva' ? FORCA_DO_COUNTER : 1) * (1 + (golpe.colhe ?? 0) * this.colheita) * (ultimo ? golpe.arremate ?? 1 : 1)
    };
  }

  /** @param {Acerto} acerto */
  sofrer({ tipo, golpe, ultimo, forca = 1 }, direcao) {
    this.perdeuBarra = false;
    const defendendo = this.acao === 'defender' && !golpe.fura;
    const passa = (golpe.chute ? this.ficha.fraqueza : this.ficha.resiste) ?? 1;      // o ponto fraco e o que ele absorve
    if (defendendo && tipo !== 'forte') {
      const dano = tipo === 'especial' ? Math.min(this.vida - 1, Math.ceil(golpe.dano * CORTE_DEFESA * this.defesa * passa)) : 0;
      this.vida -= dano;
      this.vx = direcao * 6;
      this.ganharChance('defesa');
      this.travado = 14;
      this.ganharEnergia(6);
      return { defendeu: true, dano };
    }
    const reducao = REDUCAO_COMBO[Math.min(this.apanhou, REDUCAO_COMBO.length - 1)];
    const firmeza = defendendo ? this.defesa : 1;
    // Um golpe não passa de uma barra para a outra: ele para no fim dela.
    const nestaBarra = this.vida - (this.barras - 1) * this.vidaPorBarra;
    const vale = !valeRegra('especial') || tipo === 'especial' || golpe.centraliza;
    const dano = !vale ? 0 : Math.min(nestaBarra, Math.max(1, Math.round(golpe.dano * reducao * firmeza * forca * passa)));
    this.vida -= dano;
    this.perdeuBarra = dano === nestaBarra && this.vivo;
    if (this.perdeuBarra && this.desfaz > 0) {
      this.desfazer();
      return { defendeu: false, dano };
    }
    if (golpe.troca) this.trocado = golpe.troca;
    this.contra = 0;
    this.dormindo = golpe.dorme === true && this.apanhou === 0;
    this.paralisado = golpe.dorme && !this.dormindo ? 0 : Math.round((golpe.paralisa ?? 0) * reducao);
    this.semDefesa ||= defendendo;
    const quebrou = this.semDefesa && ultimo && !golpe.dorme;
    this.tonto = quebrou || (golpe.tonteia > 0 && ultimo);
    if (this.tonto) this.paralisado = Math.max(this.paralisado, quebrou ? TONTO : Math.round(golpe.tonteia * reducao));
    if (ultimo) this.semDefesa = false;
    this.apanhou++;
    this.podeEmendar = false;
    this.travado = 0;
    this.vx = direcao * (ultimo ? golpe.joga ?? EMPURRAO[tipo] : 2);     // no meio da sequência quase não sai do lugar
    if (this.perdeuBarra) {             // tempo para os dois se separarem e recomeçarem
      this.paralisado = 0;
      this.protecao = 80;
      this.vx = direcao * 17;
    }
    this.sentido = direcao;
    this.suspenso = golpe.suspende ?? 0;
    this.enfumacado = this.suspenso > 0;
    if (golpe.lanca) {                  // sai voando e só se levanta depois de cair
      this.despenca = this.lancado = true;
      this.vx = direcao * golpe.lanca.longe;
      this.vy = -golpe.lanca.sobe;
    }
    this.ganharEnergia(dano);
    this.mudarAcao(this.vivo ? 'dano' : 'derrota', true);
    return { defendeu: false, dano, quebrou };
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
    this.curar(inteiro);
    return inteiro > 0;
  }

  curar(quanto) {
    this.vida = Math.min(this.barras * this.vidaPorBarra, this.vida + quanto);       // barra perdida não volta
  }

  ganharEnergia(quanto) {
    this.energia = Math.min(ENERGIA_CHEIA, this.energia + quanto * this.ganhoDeEnergia * (this.florido ? ENERGIA_NO_JARDIM : 1));
  }

  // Qual desenho aparece agora. Fora do chão ou caído, são os da derrota.
  /** @returns {[acao: NomeAcao, quadro: number]} */
  get aparencia() {
    if (this.voltando && this.passado.length) return this.passado[this.passado.length - 1].aparencia;
    if (this.preso) return ['dano', 2];
    if (this.suspenso > 0) return ['derrota', 1];
    if (this.despenca) return ['derrota', this.vy < -3 ? 1 : 2];
    if (this.deitado > 0) return ['derrota', this.deitado > 9 || !this.vivo ? 5 : 2];
    return [this.desenho, this.quadro];
  }

  desenhar(ctx) {
    const { ficha } = this;
    const [acao, quadroDeAgora] = this.aparencia;
    const { quadros } = ficha.acoes[acao];
    let quadroDaFolha = Math.min(quadroDeAgora, quadros - 1);
    // Recuando de frente para o adversário: a corrida toca ao contrário.
    if ((this.acao === 'correr' || this.acao === 'esquivar') && this.vx * this.lado < 0) quadroDaFolha = quadros - 1 - quadroDaFolha;

    if (!this.sumiu && luta?.final?.alvo !== this) {
      const altura = Math.min(1, (CHAO - this.y) / 220);
      ctx.fillStyle = `rgba(29, 16, 38, ${0.45 - altura * 0.25})`;
      const meia = 54 - altura * 20;
      const sombraEm = this.preso?.x ?? this.x;
      ctx.fillRect(sombraEm - meia, CHAO - 3, meia * 2, 6);
      ctx.fillRect(sombraEm - meia + 9, CHAO - 6, meia * 2 - 18, 12);
    }

    if (this.voltando) this.desenharFantasmas(ctx);
    const pronto = quadroPronto(ficha, acao, quadroDaFolha, this.skin);
    const { imagem, quadro, largura, altura: alto, centroX, peY } = pronto;
    // Na esquiva, duas cópias transparentes ficam para trás como rastro. Na Forma Suprema elas são digitais
    // e aparecem em qualquer movimento rápido.
    /** @type {[atraso: number, opacidade: number, cor?: string][]} */
    const copias = ficha.forma && Math.abs(this.vx) > 3 && !this.derrubado ? [[7, 0.35, TONS.verde[2]], [3.5, 0.55, TONS.go[2]], [0, 1]]
      : this.acao === 'esquivar' ? [[4, 0.2], [2, 0.4], [0, 1]] : [[0, 1]];
    const treme = this.congelado && !this.dormindo && !menosMovimento.matches ? (this.paralisado >> 2) % 2 * 4 - 2 : 0;
    for (const [atraso, opacidade, cor] of copias) {
      ctx.save();
      ctx.globalAlpha = opacidade;
      if (this.preso) {
        ctx.translate(Math.round(this.preso.x), Math.round(this.preso.y));
        ctx.rotate(this.preso.angulo);
      } else ctx.translate(Math.round(this.x - this.vx * atraso) + treme, Math.round(this.y));
      if (this.congelado && this.dormindo) ctx.filter = 'saturate(0.6) brightness(0.8)';
      else if (this.congelado && !this.tonto && this.paralisado % 16 < 10) ctx.filter = 'sepia(1) saturate(5) brightness(1.25)';     // dourado
      ctx.scale(this.lado * ficha.olhaPara * ficha.escala, ficha.escala * (ficha.acoes[acao].achatar ?? 1));
      if (this.naSombra) {
        // engolido pela sombra: só o contorno claro e o miolo preto
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) ctx.drawImage(silhueta(imagem, quadro, largura, alto, '#8b8a9c'), dx - centroX, dy - peY);
        ctx.drawImage(silhueta(imagem, quadro, largura, alto, '#0b0a11'), -centroX, -peY);
      } else if (cor) {
        ctx.drawImage(silhueta(imagem, quadro, largura, alto, cor), -centroX, -peY);
      } else if (this.trocado > 0) {
        desenharComDefeito(ctx, pronto, this.trocado);
      } else {
        ctx.drawImage(
          imagem,
          quadro * largura, 0, largura, alto,
          -centroX, -peY, largura, alto
        );
        if (this.radioativo && this.sangrando > 0) {      // contaminado: verde, até a doença passar
          ctx.globalAlpha = opacidade * Math.min(0.5, this.sangrando / 80);
          ctx.drawImage(silhueta(imagem, quadro, largura, alto, CESIO[1]), -centroX, -peY);
        }
      }
      ctx.restore();
    }
  }

  // Por onde ele ainda vai passar enquanto volta no tempo.
  desenharFantasmas(ctx) {
    const { escala, olhaPara, acoes } = this.ficha;
    for (let i = 4; i > 0; i--) {
      const antes = this.passado[this.passado.length - 1 - i * 10];
      if (!antes) continue;
      const [acao, quadro] = antes.aparencia;
      const pronto = quadroPronto(this.ficha, acao, Math.min(quadro, acoes[acao].quadros - 1), this.skin);
      ctx.save();
      ctx.globalAlpha = 0.8 - i * 0.14;
      ctx.translate(Math.round(antes.x), Math.round(antes.y));
      ctx.scale(antes.lado * olhaPara * escala, escala);
      ctx.drawImage(silhueta(pronto.imagem, pronto.quadro, pronto.largura, pronto.altura, '#5cc8ff'), -pronto.centroX, -pronto.peY);
      ctx.restore();
    }
  }
}
