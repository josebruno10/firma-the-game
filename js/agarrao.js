// Agarrão: o golpe que passa pela defesa. Só pega de perto e no chão, e erra quem pula, esquiva ou está apanhando.
// Quem erra fica aberto por um instante. Depois de pegar, são três partes:
//   segura -> o outro ainda escapa, se apertar agarrar também
//   ergue  -> sobe até em cima da cabeça
//   joga   -> voa para a frente ou, se quem agarrou estiver segurando para trás, para as costas
// Os números do golpe ficam em COMUNS.agarrar (habilidades.js) e o desenho de quem agarra é a ação "agarrar".
const AGARRA = {
  folga: 52,                          // até onde a mão alcança, a partir dos dois encostados
  segura: 22,                         // passos em que ainda dá para escapar
  ergue: 16,                          // passos até em cima da cabeça
  altura: 212
};

const espacoEntre = (a, b) => (a.ficha.espaco ?? 35) + (b.ficha.espaco ?? 35);
/** @param {Lutador} quem */
const estaAgarrando = (quem) => quem.golpe?.pega === true && !quem.agarrando && !quem.jaAcertou && quem.quadro <= quem.golpe.quadroAcerto;
/** @param {Lutador} alvo */
const podeSerAgarrado = (alvo) => alvo.vivo && alvo.noChao && !alvo.intocavel && !alvo.preso && !alvo.sumiu &&
  alvo.travado === 0 && alvo.acao !== 'dano' && alvo.acao !== 'esquivar';

// Chamada a cada passo da luta, depois dos golpes: quem acabou de apanhar não agarra mais.
function tentarAgarrar() {
  if (luta.agarrao) return;
  for (const quem of luta.todos) {
    const alvo = rivalDe(quem);
    const falta = (alvo.x - quem.x) * quem.lado;
    if (!estaAgarrando(quem) || quem.quadro !== quem.golpe.quadroAcerto || !podeSerAgarrado(alvo)) continue;
    if (falta <= 0 || falta > espacoEntre(quem, alvo) + AGARRA.folga) continue;
    if (estaAgarrando(alvo)) escaparDoAgarrao(quem, alvo);        // os dois tentaram juntos
    else comecarAgarrao(quem, alvo);
    return;
  }
}

/** @param {Lutador} quem @param {Lutador} alvo */
function comecarAgarrao(quem, alvo) {
  quem.agarrando = true;
  quem.quadro = 2;
  quem.contador = 0;
  alvo.contra = alvo.carregando = 0;
  alvo.podeEmendar = false;
  alvo.lado = -quem.lado;
  alvo.mudarAcao('dano', true);
  luta.agarrao = { quem, alvo, passos: 0 };
  colocarNaMao(quem, alvo, 0);
  luta.congelar = 5;
  escrever(quem, 'Agarrou!');
  tocar('agarrar');
  vibrar(quemE(alvo), 0.4, 120);
}

// Onde fica quem foi agarrado: de pé na frente (0) até deitado em cima da cabeça (1).
function colocarNaMao(quem, alvo, subiu) {
  const { lado } = quem;
  const perto = espacoEntre(quem, alvo) + 8;
  const parte = subiu * subiu * (3 - 2 * subiu);              // começa e termina devagar
  alvo.x = limitarX(quem.x + lado * perto);
  alvo.y = CHAO;
  alvo.preso = {
    x: alvo.x + (quem.x + lado * 75 - alvo.x) * parte,
    y: CHAO - AGARRA.altura * parte,
    angulo: -lado * (6 + 84 * parte) * Math.PI / 180
  };
}

function moverAgarrao() {
  if (!luta.agarrao) return;
  const { quem, alvo } = luta.agarrao;
  if (luta.fase !== 'lutando') { largarNoChao(quem, alvo); return; }      // o tempo acabou no meio
  const passos = ++luta.agarrao.passos;
  quem.vx = alvo.vx = alvo.vy = 0;
  quem.protecao = alvo.protecao = 2;                           // ninguém atrapalha
  if (passos <= AGARRA.segura) {
    colocarNaMao(quem, alvo, 0);
    if (alvo.comandos.agarrar > 0) escaparDoAgarrao(quem, alvo);
    return;
  }
  if (quem.quadro === 2) { quem.quadro = 3; tocar('vento'); }
  const subiu = (passos - AGARRA.segura) / AGARRA.ergue;
  if (subiu < 1) colocarNaMao(quem, alvo, subiu);
  else jogarLonge(quem, alvo);
}

/** @param {Lutador} quem @param {Lutador} alvo */
function soltarDaMao(quem, alvo) {
  luta.agarrao = null;
  quem.agarrando = false;
  quem.contador = 0;
  alvo.preso = null;
}

/** @param {Lutador} quem @param {Lutador} alvo */
function jogarLonge(quem, alvo) {
  const { esquerda, direita } = quem.comandos;
  const direcao = (Number(direita) - Number(esquerda)) * (quem.trocado > 0 ? -1 : 1);
  soltarDaMao(quem, alvo);
  if (direcao === -quem.lado) quem.lado = direcao;             // vira de costas e joga para trás
  quem.quadro = 4;
  quem.jaAcertou = true;
  alvo.protecao = 0;
  alvo.x = limitarX(quem.x + quem.lado * 40);
  alvo.y = CHAO - 170;
  alvo.lado = -quem.lado;
  aplicarGolpe(quem, alvo, {
    tipo: 'agarrar', golpe: quem.ficha.golpes.agarrar, ultimo: true, solto: true, direcao: quem.lado > 0 ? 1 : -1,
    area: { esquerda: alvo.x, direita: alvo.x, topo: alvo.y - 90, base: alvo.y - 40 }
  });
}

// Apertou a tempo: os dois vão para trás e ninguém perde vida.
/** @param {Lutador} quem @param {Lutador} alvo */
function escaparDoAgarrao(quem, alvo) {
  soltarDaMao(quem, alvo);
  quem.comandos.agarrar = alvo.comandos.agarrar = 0;
  for (const [lutador, direcao] of /** @type {[Lutador, number][]} */ ([[quem, -quem.lado], [alvo, quem.lado]])) {
    lutador.levarSusto(direcao);
    lutador.vx = direcao * 11;
  }
  if (luta.treino) luta.treino.ultimo = { atacante: quem, escapou: true };
  luta.congelar = 6;
  escrever(alvo, 'Escapou!');
  tocar('defesa');
}

/** @param {Lutador} quem @param {Lutador} alvo */
function largarNoChao(quem, alvo) {
  const alto = alvo.preso.y < CHAO - 30;
  soltarDaMao(quem, alvo);
  quem.quadro = quem.ficha.acoes.agarrar.quadros - 1;
  if (alto) { alvo.y = CHAO - 150; alvo.despenca = true; } else alvo.mudarAcao('parado');
}
