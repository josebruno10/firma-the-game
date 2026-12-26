// O lutador em movimento: lê os comandos, escolhe a ação, anda e passa os quadros da animação.
// É a última parte da classe (veja lutador-estado.js): é ela que o jogo usa.

class Lutador extends CombateDoLutador {
  // Um passo do lutador.
  /** @param {Lutador} adversario */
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
      this.obedecer(adversario);
    } else if (this.acao === 'esquivar') {
      if (--this.esquivando <= 0) {
        this.descansoEsquiva = ESQUIVA.descanso;
        this.mudarAcao('parado');
      }
    } else {
      this.seguirAcao(adversario);
    }
    for (const nome of ['pular', 'soco', 'chute', 'atacar', 'forte', 'especial', 'esquivar', 'agarrar', 'provocar', 'chamar']) {
      if (c[nome] > 0) c[nome]--;
    }

    this.mover();

    if (this.livre) this.escolherPose();
    this.animar();
    this.voar();
  }

  // Livre: anda e começa o que foi apertado.
  /** @param {Lutador} adversario */
  obedecer(adversario) {
    const c = this.comandos;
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
  }

  // No meio de um golpe ou apanhando: escorrega, emenda o próximo golpe e faz os movimentos especiais do de agora.
  /** @param {Lutador} adversario */
  seguirAcao(adversario) {
    const c = this.comandos;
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

  // Qual desenho combina com o que ele está fazendo.
  escolherPose() {
    const c = this.comandos;
    if (!this.noChao) this.mudarAcao(this.vy < 0 ? 'pular' : 'cair');
    else if (c.defender) this.mudarAcao('defender');
    else if (c.abaixar) this.mudarAcao('abaixar');
    else if (this.venceu && this.ficha.acoes.vitoria) this.mudarAcao('vitoria');
    else if (this.perdeu && this.ficha.acoes.derrota.repete) this.lamentar();
    else this.mudarAcao(this.vx !== 0 ? 'correr' : 'parado');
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
}
