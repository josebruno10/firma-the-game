// Botões apertados sem sentido, dos dois lados, com todo mundo contra todo mundo. Depois as mãos saem do teclado e tudo
// precisa voltar ao normal: ninguém preso, ninguém no ar, nenhum número quebrado.
import { abrirJogo } from './base/jogo.mjs';

const { noJogo, conferir, fim } = await abrirJogo();
const VOLTAS = 3;

// A mesma semente repete as mesmas lutas. Para repetir uma falha: SEMENTE=123 node ferramentas/testes/lutas-ao-acaso.teste.mjs
const semente = Number(process.env.SEMENTE) || Math.floor(Math.random() * 1e6);

const { lutas, ruins } = await noJogo(
  (voltas, numero) => {
    som.ligado = false;
    window.requestAnimationFrame = () => 0;
    window.mostrarResultado = () => {};
    const GOLPES = ['pular', 'soco', 'chute', 'atacar', 'forte', 'especial', 'esquivar', 'agarrar', 'provocar', 'chamar'];
    const ruins = {};
    let lutas = 0;
    const falha = (qual, onde) => {
      ruins[qual] ??= [];
      if (ruins[qual].length < 3) ruins[qual].push(onde);
    };

    const comecar = (a, b, lugar) => {
      entrarNoModo('livre', false);
      escolhas.j1.indice = a;
      escolhas.j2.indice = b;
      cenario = CENARIOS[lugar];
      comecarLuta();
      acabarConversa();
      luta.fase = 'lutando';
      luta.passos = 200;
      luta.j1.x = 362;
      luta.j2.x = 662;
      semear(numero + lutas); // o acaso() do jogo passa a repetir a mesma sequência
    };
    const apertar = (l) => {
      if (acaso() < 0.12) l.comandos[GOLPES[Math.floor(acaso() * GOLPES.length)]] = 8;
      if (acaso() < 0.05) for (const qual of ['esquerda', 'direita', 'abaixar', 'defender']) l.comandos[qual] = acaso() < 0.3;
      if (acaso() < 0.01) l.energia = 100;
    };
    const soltarTudo = (l) => {
      for (const qual in l.comandos) l.comandos[qual] = SEGURADOS.includes(qual) ? false : 0;
    };

    const olharLutador = (l, quem) => {
      if (![l.x, l.y, l.vx, l.vy, l.vida, l.energia].every(Number.isFinite)) falha('número quebrado', `${quem} ${l.acao}`);
      if (l.y > CHAO + 0.01) falha('abaixo do chão', quem);
      if (l.x < MARGEM - mundo.sobra - 1 || l.x > LARGURA - MARGEM + mundo.sobra + 1)
        falha('fora do mundo', `${quem} ${Math.round(l.x)} ${l.acao}`);
      if (l.vida > l.vidaCheia || l.vida < 0) falha('vida fora do limite', `${quem} ${l.vida}`);
      if (l.energia < 0 || l.energia > 100) falha('energia fora do limite', quem);
      if (!l.ficha.acoes[l.desenho]) falha('ação sem desenho', l.desenho);
    };
    const olharLuta = (quem) => {
      const longe = Math.abs(luta.j1.x - luta.j2.x);
      if (longe > DISTANCIA_MAXIMA + 60 && !luta.j1.preso && !luta.j2.preso)
        falha('longe demais', `${quem} ${Math.round(longe)}`);
      if (luta.caixas.length > 2 || luta.faiscas.length > 900 || luta.petalas.length > 900 || luta.numeros.length > 40)
        falha('lista cresceu', quem);
    };
    const olharDescanso = (l, quem) => {
      const emPe =
        l.livre &&
        l.noChao &&
        ['parado', 'vitoria'].includes(l.acao) &&
        !l.preso &&
        l.suspenso === 0 &&
        !l.despenca &&
        l.paralisado === 0;
      const caido = l.acao === 'derrota' && l.noChao && !l.preso;
      if (l.vivo ? !emPe : !caido) falha('travou', `${quem} ${l.acao} y${Math.round(l.y)} ${luta.fase}`);
    };

    for (let volta = 0; volta < voltas; volta++) {
      PERSONAGENS.forEach((um, a) =>
        PERSONAGENS.forEach((outro, b) => {
          const quem = `${um.pasta} x ${outro.pasta}`;
          try {
            comecar(a, b, (volta * 3 + a + b) % CENARIOS.length);
            lutas++;
            const dois = [luta.j1, luta.j2];
            for (let i = 0; i < 1500 && luta.fase === 'lutando'; i++) {
              dois.forEach(apertar);
              passo();
              for (const l of dois) olharLutador(l, quem);
              olharLuta(quem);
            }
            dois.forEach(soltarTudo);
            for (let i = 0; i < 420; i++) passo();
            for (const l of dois) olharDescanso(l, quem);
            if (luta.escuro > 0.01) falha('ficou escuro', quem);
            if (luta.centraliza) falha('div presa', quem);
          } catch (erro) {
            falha('erro', `${quem} ${erro.stack.slice(0, 260)}`);
          }
        })
      );
    }
    return { lutas, ruins };
  },
  VOLTAS,
  semente
);

conferir(`${lutas} lutas (semente ${semente})`, Object.keys(ruins).length === 0, ruins);
await fim();
