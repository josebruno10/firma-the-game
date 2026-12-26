// A classe Lutador é feita em três partes, cada uma em cima da anterior:
//   lutador-estado.js   -> o que ele guarda (vida, tempos, posição) e o que dá para perguntar sobre ele
//   lutador-combate.js  -> o que os golpes dele alcançam e o que acontece quando ele apanha
//   lutador.js          -> como ele anda, pula, defende, ataca e troca de quadro
// O desenho fica à parte, em lutador-desenho.js.

class EstadoDoLutador {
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

    // O CSS do Vitor (vitor-caixas.js e vitor-css.js).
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

  /** @param {'defesa' | 'esquiva'} como */
  ganharChance(como) {
    this.chance = como;
    this.contra = CONTRA[como];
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
}
