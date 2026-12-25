// Replay do golpe final, em câmera lenta. Quando alguém está perto de cair, o jogo guarda uma cópia de cada um dos últimos passos;
// depois do nocaute, desenha essas cópias de novo, devagar e de perto. Qualquer botão de golpe pula.
// As cópias ficam até a próxima luta, para rever na tela do resultado. Dá para desligar em Opções.

const REPLAY = { antes: 46, depois: 34, lento: 0.45, zoom: 1.5 };      // passos guardados antes e depois do nocaute; quanto anda por passo

const replay = {
  ligado: lerGuardado('firma-replay', true),
  /** @type {CopiaDaLuta[]} */
  copias: [],
  onde: 0,
  tocando: false,
  visto: false,                     // já passou nesta luta: o resultado mostra o botão de rever
  revendo: false
};

function trocarReplay() {
  replay.ligado = !replay.ligado;
  guardar('firma-replay', replay.ligado);
  limparReplay();
}

function limparReplay() {
  Object.assign(replay, { copias: [], onde: 0, tocando: false, visto: false, revendo: false });
  palco.classList.remove('replay');
}

// Uma cópia rasa de tudo o que a tela mostra. Quem aponta para um lutador passa a apontar para a cópia dele.
function copiarLuta() {
  /** @type {Map<any, any>} */
  const copias = new Map();
  for (const lutador of [...luta.todos, ...luta.reservas]) copias.set(lutador, Object.assign(Object.create(Lutador.prototype), lutador));
  const copiar = (/** @type {any} */ coisa) => {
    if (copias.has(coisa)) return copias.get(coisa);
    if (coisa === null || typeof coisa !== 'object' || Object.getPrototypeOf(coisa) !== Object.prototype) return coisa;
    const nova = { ...coisa };
    for (const nome in nova) if (copias.has(nova[nome])) nova[nome] = copias.get(nova[nome]);
    return nova;
  };
  const nova = { ...luta };
  for (const nome in nova) nova[nome] = Array.isArray(nova[nome]) ? nova[nome].map(copiar) : copiar(nova[nome]);
  if (luta.perigos) nova.perigos = { ...luta.perigos, soltos: luta.perigos.soltos.map(copiar) };
  return { luta: nova, camera };
}

// Copiar tudo a cada passo pesa no celular, então só vale quando um golpe já pode decidir.
const podeAcabar = () => valeRegra('umgolpe') || vidaDoTime(1) < 0.6 || vidaDoTime(2) < 0.6;

// No fim de cada passo.
function gravarReplay() {
  if (!replay.ligado || luta.treino || !(luta.fase === 'lutando' || (luta.fase === 'acabou' && luta.passos <= luta.fim + REPLAY.depois))) return;
  if (!podeAcabar()) { replay.copias = []; return; }
  replay.copias.push(copiarLuta());
  if (replay.copias.length > REPLAY.antes + REPLAY.depois) replay.copias.shift();
}

// Devolve false se não há o que mostrar: a luta acabou no tempo, o modo ainda continua ou o replay está desligado.
function comecarReplay() {
  if (!replay.ligado || replay.copias.length < 30 || !luta.venceu || !timeCaiu(3 - luta.venceu) || !luta.decisiva || !noModo('fecho')()) return false;
  $('aviso').textContent = '';
  legendar();
  rodarReplay();
  return true;
}

function rodarReplay() {
  Object.assign(replay, { onde: 0, tocando: true, visto: true });
  palco.classList.add('replay');
  tocar('rebobinar');
}

// O botão da tela do resultado. A luta já terminou e não conta de novo: no fim, volta para a mesma tela.
function reverReplay() {
  replay.revendo = true;
  mostrarTela('luta');
  tirarFoco();
  rodarReplay();
}

function andarNoReplay() {
  const antes = Math.floor(replay.onde);
  replay.onde += REPLAY.lento;
  const agora = Math.floor(replay.onde);
  if (agora >= replay.copias.length) { acabarReplay(); return; }
  if (agora !== antes && replay.copias[agora].luta.fase === 'acabou' && replay.copias[antes].luta.fase !== 'acabou') tocar('nocaute');
}

function acabarReplay() {
  if (!replay.tocando) return;
  const { revendo } = replay;
  Object.assign(replay, { onde: 0, tocando: false, revendo: false });
  palco.classList.remove('replay');
  if (!revendo) { terminarLuta(); return; }
  mostrarTela('fim');
  $('rever').focus();
}

// Troca a luta de verdade pela cópia só enquanto desenha.
function desenharReplay(agora) {
  const [deVerdade, ondeEstava] = [luta, camera];
  const copia = replay.copias[Math.min(replay.copias.length - 1, Math.floor(replay.onde))];
  luta = copia.luta;
  camera = copia.camera;
  const caido = luta.todos.find((lutador) => lutador.time !== deVerdade.venceu && !lutador.visita) ?? luta.todos[0];
  const perto = menosMovimento.matches ? 1 : 1 + (REPLAY.zoom - 1) * Math.min(1, replay.onde / 14);
  Object.assign(lente, { zoom: perto, x: caido.x - camera - caido.lado * -60, y: ALTURA - ALTURA / perto / 2 });
  try { desenharLuta(agora); } finally {
    luta = deVerdade;
    camera = ondeEstava;
    Object.assign(lente, { zoom: 1, x: LARGURA / 2, y: ALTURA / 2 });
  }
}
