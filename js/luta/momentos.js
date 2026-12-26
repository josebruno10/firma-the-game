// O que acontece em cada momento de um golpe: quando começa, quando sai e enquanto segura o outro.

// Vê em que momento cada lutador está depois de andar. "antes" é a ação e a ficha do passo anterior.
/** @param {Lutador} lutador @param {{ acao: NomeAcao, ficha: Ficha }} antes */
function verMomento(lutador, antes) {
  const { acao, quadro, contador, golpe } = lutador;
  const mudouPara = (nome) => acao === nome && antes.acao !== nome;
  const chegouNo = (qual) => contador === 0 && quadro === qual;      // acabou de entrar neste quadro
  if (lutador.atacando && quadro === 0 && contador === 1) comecouAtaque(lutador);
  if (mudouPara('esquivar')) tocar('esquiva');
  if (mudouPara('provocar')) { tocar('provocar'); falar(quemE(lutador), lutador.ficha, 'provocar'); }
  if (lutador.provocou) terminouDeProvocar(lutador);
  if (mudouPara('especial')) anunciarEspecial(lutador);
  if (golpe && chegouNo(golpe.quadroAcerto)) golpeSaiu(lutador);
  if (golpe && chegouNo(ultimoAcerto(golpe))) golpeFinal(lutador);
  if (golpe && chegouNo(2)) prepararGolpe(lutador);
  if (chegouNo(golpe?.surge)) surgir(lutador, rivalDe(lutador));
  if (golpe?.textao && chegouNo(7)) tocar('resumir');
  soltarNoCaminho(lutador);
  if (lutador.ficha !== antes.ficha) {              // acordou: a arte do especial é outra
    prepararEntrada(lutador.lugar, lutador, rivalDe(lutador));
    if (lutador.ficha.forma) anunciarForma(lutador);
  }
  contarSocos(lutador);
  if (acao === 'transformar' && chegouNo(5)) { virarChad(lutador); tocar('forma'); }
  soltarSimbolos(lutador);
}

// Fez a pose inteira sem apanhar: a barra do especial encheu um pouco.
/** @param {Lutador} lutador */
function terminouDeProvocar(lutador) {
  lutador.provocou = false;
  contarProvocacao(lutador);
  anotarNoTreino({ atacante: lutador, tipo: 'provocar' });
  escrever(lutador, 'Provocou!');
  tocar('absorver');
  atualizarPlacar();
}

function comecouAtaque(lutador) {
  if (lutador.acao === 'especial') return;           // o especial tem o anúncio dele
  tocar('vento');
  const quem = quemE(lutador);
  if (lutador.acao === 'forte') falar(quem, lutador.ficha, 'forte', 0.8);
  else if (lutador.acao === 'atacar') {
    falar(quem, lutador.ficha, 'proprio', lutador.jaFalou ? 0.4 : 1);      // a primeira vez da luta sempre tem a fala
    lutador.jaFalou = true;
  } else falar(quem, lutador.ficha, 'golpe', 0.25);
}

// O golpe chegou no quadro em que acerta, pegando em alguém ou não.
/** @param {Lutador} lutador */
function golpeSaiu(lutador) {
  const { golpe, acao, ficha } = lutador;
  if (golpe.liga) ligarFlex(lutador, golpe.liga);
  if (golpe.quica) soltarCaixa(lutador);
  if (golpe.som) tocar(golpe.som);
  else if (golpe.voa) tocar(golpe.projetil ?? 'flecha');
  if (ficha.numeros && (acao === 'soco' || acao === 'atacar')) {
    const vez = lutador.socos++ % ficha.numeros.length;
    luta.numeros.push({ texto: ficha.numeros[vez], cor: ['#ffc13b', '#9be36a'][vez % 2], x: lutador.x + lutador.lado * 84, y: lutador.y - 150, vida: 48 });
  }
}

// Antes de o golpe sair: abre a janela de terminal ou levanta as pétalas do chão.
/** @param {Lutador} lutador */
function prepararGolpe(lutador) {
  const { golpe } = lutador;
  if (golpe.bugs) tocar('glitch');
  if (golpe.janela) { abrirJanela(golpe.janela, lutador, 70); tocar('digitar'); }
  if (golpe.colhe) { lutador.colheita = colherPetalas(lutador); tocar('florir'); }
}

// O projétil com "solta" deixa pétalas pelo caminho.
/** @param {Lutador} lutador */
function soltarNoCaminho(lutador) {
  const { golpe, flecha, jaAcertou } = lutador;
  if (!golpe?.projetil || !PROJETEIS[golpe.projetil].solta || flecha === 0 || jaAcertou || flecha >= golpe.alcance || luta.passos % 2) return;
  const { peY, escala } = lutador.ficha;
  soltarPetalas(null, lutador.x + lutador.lado * (flecha - golpe.voa) * escala, lutador.y - (peY - (golpe.topo + golpe.base) / 2) * escala, 2);
}

// O corte já acertou, mas o mundo parou. Agora ele abre: chuva de pétalas, som e a vida desce.
function abrirCorte() {
  const { alvo } = luta.corte;
  luta.corte = null;
  tocar(alvo.vivo ? 'especial' : 'nocaute');
  if (!menosMovimento.matches) luta.tremor = 20;
  for (let i = 0; i < 4; i++) soltarPetalas(null, alvo.x - 90 + i * 60, alvo.y - 130, 16);
  atualizarPlacar();
}

const AGARRAO = 92;                 // distância entre os dois durante um golpe de vários acertos

// Prende o outro na frente até o último acerto.
function segurar(atacante, alvo, direcao) {
  atacante.vx = alvo.vx = alvo.vy = 0;
  alvo.y = CHAO;
  alvo.x = limitarX(atacante.x + direcao * AGARRAO);
}

// Golpe que agarra: até largar, o outro vai pelos pés na mão do atacante e bate no chão dos dois lados.
// As posições da mão são as mesmas do desenho (especial_gigante, em ferramentas/alunos/baiano_acordado.py).
/** @param {Lutador} atacante */
function carregarNaMao(atacante) {
  const alvo = atacante.segurando;
  if (!alvo) return;
  const { golpe, lado, quadro, contador } = atacante;
  if (!golpe?.agarra || quadro >= golpe.agarra) {
    atacante.segurando = null;
    alvo.preso = null;
    alvo.x = limitarX(atacante.x + lado * 150);
    alvo.deitar(lado, 6);
    return;
  }
  const { ritmo } = atacante.ficha.acoes[atacante.acao];
  const volta = golpe.aCada * ritmo;                      // passos de uma batida até a outra
  const passos = (quadro - golpe.quadroAcerto) * ritmo + contador;
  const batidas = Math.floor(passos / volta);
  const parte = (passos % volta) / volta;
  const [de, ate] = batidas === 0 ? [50, -90] : batidas % 2 ? [-90, 90] : [90, -90];      // graus: 0 = de cabeça para cima
  const giro = (batidas >= golpe.vezes - 1 ? 90 : de + (ate - de) * parte ** 2) * Math.PI / 180;

  for (const s of [-1, 1]) atacante.x += (limitarX(atacante.x + s * 150) - atacante.x - s * 150) * 0.3;      // longe da parede
  atacante.vx = alvo.vx = alvo.vy = 0;
  alvo.lado = -lado;
  alvo.x = limitarX(atacante.x + lado * AGARRAO);
  alvo.y = CHAO;
  alvo.preso = { x: atacante.x + lado * Math.sin(giro) * 92, y: CHAO - 28 - Math.cos(giro) * 216, angulo: lado * giro };
  if (batidas > 0 && passos % volta === 0 && !atacante.parou) baque(alvo.preso.x + lado * Math.sin(giro) * 90);
}
