// Um aluno que joga de verdade cada passo do tutorial, com todos os lutadores.
import { abrirJogo } from './base/jogo.mjs';

const { noJogo, testar, fim } = await abrirJogo();

await noJogo(() => {
  window.requestAnimationFrame = () => 0;
  som.ligado = false;
  localStorage.removeItem('firma-treino');

  // De onde o aluno solta os golpes que pegam de longe. Os outros ele solta de perto.
  const DE_LONGE = { 'Onda do Chute Machado': 205, 'Forma Suprema': 250, 'Força máxima do CSS': 300 };
  const distancia = () => Math.abs(luta.j2.x - luta.j1.x);
  const paraEle = () => (luta.j2.x > luta.j1.x ? 'direita' : 'esquerda');
  const paraLonge = () => (luta.j2.x > luta.j1.x ? 'esquerda' : 'direita');
  const deFrente = () => luta.j1.lado === Math.sign(luta.j2.x - luta.j1.x);

  /** Anda até ficar a esta distância, de frente para o outro. Devolve true quando chega. */
  const chegar = (longe, folga = 12) => {
    const falta = distancia() - longe;
    if (Math.abs(falta) <= folga && deFrente()) return true;
    luta.j1.comandos[falta < -folga ? paraLonge() : paraEle()] = true;
    return false;
  };
  const emendar = (c, l) => {
    if (l.podeEmendar) c[l.leves % 2 ? 'soco' : 'chute'] = 2;
    else if (chegar(100, 25)) c.soco = 2;
  };
  const esquivar = (c, l, o) => {
    if (o.atacando && o.quadro === o.golpe.quadroAcerto - 1 && l.livre) c.esquivar = 2;
  };

  // O que ele aperta em cada passo: c são os botões dele, l é ele e o é o outro.
  const PASSOS = {
    Andar(c, l, o, k) {
      c[k % 60 < 30 ? 'direita' : 'esquerda'] = true;
    },
    Pular(c) {
      c.pular = 2;
    },
    Abaixar(c) {
      c.abaixar = true;
    },
    Rasteira(c, l) {
      if (distancia() >= 115) {
        chegar(100);
        return;
      }
      c.abaixar = true;
      if (l.acao === 'abaixar') c.chute = 2;
    },
    Voadora(c, l) {
      const salto = (l.velocidade * l.pulo * 2) / GRAVIDADE;
      c[l.noChao && distancia() < salto * 0.7 ? paraLonge() : paraEle()] = true;
      if (l.noChao && distancia() >= salto * 0.7 && distancia() <= salto * 1.1) c.pular = 2;
      if (!l.noChao && l.vy > 3 && distancia() < 120) c.chute = 2;
    },
    Agarrar(c) {
      if (chegar(85, 10)) c.agarrar = 2;
    },
    'Escapar do agarrão'(c) {
      if (luta.agarrao?.passos > 9) c.agarrar = 2;
    },
    'Chamar o amigo'(c) {
      if (luta.amigos[1]?.usado === false) c.chamar = 2;
    },
    Provocar(c, l) {
      if (l.acao !== 'provocar') c.provocar = 2;
    },
    Defender(c) {
      c.defender = true;
    },
    'Contra-ataque'(c, l) {
      if (l.contra > 0) c.soco = 2;
      else c.defender = true;
    },
    Esquivar: esquivar,
    Counter(c, l, o) {
      if (l.contra > 0) c.soco = 2;
      else esquivar(c, l, o);
    },
    Combo: emendar,
    'Barra do especial': emendar,
    Pétalas: emendar
  };
  const usarGolpe = (c, l, { titulo, usa: [comando] }) => {
    const golpe = l.ficha.golpes[comando];
    if (comando === 'atacar' && golpe.versoes?.[0].liga) {
      if (!luta.caixas.length) c.atacar = 2;
      return;
    }
    const longe = DE_LONGE[titulo] ?? (golpe.voa || golpe.salto ? 170 : 95);
    if (chegar(longe, longe > 150 ? 40 : 20) || (longe >= 205 && distancia() >= longe - 40 && deFrente())) c[comando] = 2;
  };

  /** Faz o tutorial de alguém. Devolve true, ou onde ele ficou preso. */
  window.fazerTutorial = (quem, basico) => {
    escolhas.j1.indice = quem;
    entrarNoModo('tutorial');
    comecarTutorial(basico);
    for (let k = 0, desde = 0, indice = 0; telaAtual() === 'luta'; k++) {
      const { j1, j2, treino } = luta;
      if (treino.indice !== indice) {
        indice = treino.indice;
        desde = k;
      }
      const agora = treino.passos[indice];
      if (k - desde > 4000) return `parou em "${agora.titulo}": ${j1.acao}, ${j2.acao}, a ${Math.round(distancia())}`;
      if (luta.congelar <= 0) {
        for (const comando of SEGURADOS) j1.comandos[comando] = false;
        if (!treino.pronto) (PASSOS[agora.titulo] ?? ((c, l) => usarGolpe(c, l, agora)))(j1.comandos, j1, j2, k);
      }
      passo();
    }
    irAoInicio();
    return true;
  };
});

for (const [quem, nome] of (await noJogo(() => PERSONAGENS.map((ficha) => ficha.nome))).entries())
  await testar(`${nome} faz a parte nova do tutorial`, (quem) => fazerTutorial(quem, false), quem);
await testar('o tutorial inteiro, com os passos de todo mundo', () => fazerTutorial(0, true));

await fim();
