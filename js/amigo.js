// Ajuda de fora. Uma vez por luta, cada lado pode chamar um amigo: ele cai do céu perto do adversário,
// dá o golpe forte dele e pula fora. Ninguém acerta quem só veio ajudar.
// Na dupla (dupla.js), o mesmo comando troca de lutador, com esta mesma chegada e esta mesma saída.
//
//   lutador.visita -> true para quem não é da luta
//   lutador.cena   -> 'chegando' (caindo), 'batendo' (só a visita) ou 'saindo'; vazio = lutando

const DO_ALTO = 640;                // de onde cai
const QUEDA = 28;                   // quanto desce por passo
const SAIDA = 24;                   // quanto sobe por passo ao ir embora
const MIRA = 7;                     // quanto o amigo ainda corrige o lugar enquanto cai

// De que distância o golpe forte de cada um pega bem.
/** @param {Ficha} ficha */
const distanciaBoa = ({ escala, golpes: { forte } }) => (forte.salto ? forte.salto.longe * 0.6 : forte.voa ? 170 : forte.alcance * escala * 0.8);

function sortearAmigos() {
  for (const time of [1, 2]) if (noModo('amigo')(time) && !valeRegra('umgolpe')) sortearAmigo(time);
}

// Quem vem ajudar este lado: alguém que não está nesta luta.
function sortearAmigo(time) {
  const ocupados = [...luta.todos, ...luta.reservas].map(({ ficha }) => ficha.pasta);
  const doOutro = luta.amigos[3 - time]?.ficha;
  const ficha = sortear(PERSONAGENS.filter((outra) => !ocupados.includes(outra.pasta) && outra !== doOutro));
  luta.amigos[time] = { ficha, usado: false };
  prepararVozes('amigo', ficha);
}

// Só chama quem está solto ou batendo: apanhando, não dá.
/** @param {Lutador} lutador */
const podeChamar = (lutador) => luta.amigos[lutador.time]?.usado === false && !luta.agarrao && (lutador.livre || lutador.atacando) && rivalDe(lutador).vivo;

// O mesmo comando chama o amigo ou, na dupla, troca com quem está esperando.
function atenderChamados() {
  for (const lutador of luta.todos) {
    if (lutador.visita || lutador.comandos.chamar === 0) continue;
    const parceiro = reservaDe(lutador);
    if (parceiro ? !podeTrocar(lutador) : !podeChamar(lutador)) continue;
    lutador.comandos.chamar = 0;
    if (parceiro) trocarDeLutador(lutador, parceiro);
    else chamarAmigo(lutador);
  }
}

/** @param {Lutador} dono */
function chamarAmigo(dono) {
  const amigo = luta.amigos[dono.time];
  const rival = rivalDe(dono);
  const lado = dono.x <= rival.x ? 1 : -1;
  const visita = new Lutador(amigo.ficha, limitarX(rival.x - lado * distanciaBoa(amigo.ficha)), lado);
  Object.assign(visita, { visita: true, cena: 'chegando', quem: 'amigo', time: dono.time, lugar: dono.lugar, cor: dono.cor, y: CHAO - DO_ALTO });
  amigo.usado = true;
  luta.amigo = visita;
  luta.todos = [...luta.todos, visita];
  if (luta.treino) luta.treino.ultimo = { atacante: dono, tipo: 'chamar' };
  escrever(dono, `Vem, ${amigo.ficha.nome}!`);
  tocar('chamar');
  mostrarAjuda(dono);
}

// Quem está chegando ou saindo não luta: cai ou sobe, e pronto. Devolve true se já se mexeu neste passo.
/** @param {Lutador} lutador */
function moverCena(lutador) {
  if (lutador.cena === 'batendo' && lutador.livre && lutador.noChao && lutador.comandos.forte === 0) lutador.cena = 'saindo';
  if (lutador.cena === 'chegando') {
    if (lutador.visita) mirar(lutador);
    lutador.y = Math.min(CHAO, lutador.y + QUEDA);
    lutador.mudarAcao('cair');
    lutador.animar();
    if (lutador.noChao) pousar(lutador);
    return true;
  }
  if (lutador.cena !== 'saindo') return false;
  lutador.y -= SAIDA;
  lutador.mudarAcao('pular');
  lutador.animar();
  return true;
}

// Enquanto cai, o amigo acompanha um pouco o rival, mas quem correr escapa.
/** @param {Lutador} visita */
function mirar(visita) {
  const falta = rivalDe(visita).x - visita.lado * distanciaBoa(visita.ficha) - visita.x;
  visita.x = limitarX(visita.x + Math.max(-MIRA, Math.min(MIRA, falta)));
}

/** @param {Lutador} lutador */
function pousar(lutador) {
  baque(lutador.x);
  lutador.mudarAcao('parado');
  lutador.cena = lutador.visita ? 'batendo' : '';
  if (lutador.visita) lutador.comandos.forte = MEMORIA_TECLA;
  else lutador.protecao = 20;       // quem entrou na dupla não apanha antes de reagir
}

// Quem subiu até sumir deixa a luta.
const despedirVisitas = () => { luta.todos = luta.todos.filter(({ cena, y }) => cena !== 'saindo' || y > -20); };

/** O amigo do outro lado, no meio do golpe dele. O computador também foge disso. @param {Lutador} lutador */
const visitaBatendo = (lutador) => luta.todos.find((outro) => outro.visita && outro.time !== lutador.time && outro.atacando && !outro.jaAcertou);

/* ==================== placar ==================== */

const TECLA_DE_CHAMAR = { j1: 'C', j2: ',' };

// O rosto embaixo da vida: o amigo que pode vir ou, na dupla, quem espera a vez com a vida que tem.
/** @param {Lutador} lutador */
function mostrarAjuda(lutador) {
  const quadro = $(`ajuda${lutador.time}`);
  const parceiro = reservaDe(lutador, true);
  const amigo = luta.amigos[lutador.time];
  quadro.hidden = !parceiro && !amigo;
  if (quadro.hidden) return;
  const { ficha, skin } = parceiro ?? { ficha: amigo.ficha, skin: skinPadrao(amigo.ficha) };
  desenharRetrato(quadro.querySelector('canvas'), ficha, skin);
  quadro.classList.toggle('ajuda--usada', parceiro ? !parceiro.vivo : amigo.usado);
  quadro.querySelector('kbd').textContent = controladoPeloPC(lutador) ? '' : controles[lutador.quem] !== null ? nomeDoBotao(10) : TECLA_DE_CHAMAR[lutador.quem];
  quadro.querySelector('i').style.transform = `scaleX(${parceiro ? parceiro.parteDaVida : 0})`;
}

function mostrarAjudas() {
  $('ajuda1').hidden = $('ajuda2').hidden = true;
  for (const lutador of luta.todos) if (!lutador.visita && lutador.lugar === lutador.time) mostrarAjuda(lutador);
}
