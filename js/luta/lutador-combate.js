// Bater e apanhar: a área de cada golpe, quando ele encosta e o que muda em quem levou.
// É a segunda parte da classe (veja lutador-estado.js).

class CombateDoLutador extends EstadoDoLutador {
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
}
