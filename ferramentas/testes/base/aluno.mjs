// Um aluno que faz o tutorial com os dedos, em um celular. O tutorial inteiro demora, então cada teste faz uma parte.
import { abrirNoCelular } from './celular.mjs';
import { dormir } from './jogo.mjs';

const CRUZ = '#direcional';
const PARA = { esquerda: [-40, 0], direita: [40, 0], cima: [0, -40], baixo: [0, 40] };
const botao = (comando) => `#acoes [data-comando=${comando}]`;

/** Do passo "comeco" até antes do passo "final". Sem "final", vai até se formar. */
export async function fazerTutorial(comeco, final = Infinity) {
  const jogo = await abrirNoCelular();
  const { noJogo, esperar, conferir, tela, toca, encosta, levanta, foto, fim } = jogo;

  /** Põe o outro nesta distância e vira de frente para ele. */
  const ficarA = (distancia) => noJogo((longe) => {
    const { j1, j2 } = luta;
    if (!j1.noChao || !j2.noChao) return;
    j2.x = limitarX(j1.x + longe);
    j1.lado = j2.x > j1.x ? 1 : -1;
  }, distancia);

  /** Segura a cruz para um lado por um tempo. */
  const segura = async (lado, ms) => { await encosta(1, CRUZ, ...PARA[lado]); await dormir(ms); await levanta(1); };

  const esquivarNaHora = async () => {
    const vem = await esperar(() => {
      const { acao, quadro, ficha, contador } = luta.j2;
      return acao === 'forte' && quadro * ficha.acoes.forte.ritmo + contador >= 9;
    });
    if (vem) await toca(botao('esquivar'));
    return vem;
  };

  // Os passos que pedem mais do que apertar o botão que aparece na dica.
  const PASSOS = {
    async Andar() { await segura('esquerda', 330); await segura('direita', 330); },
    async Pular() { await segura('cima', 60); await dormir(100); },
    async Abaixar() { await segura('baixo', 700); },
    async Rasteira() {
      await ficarA(80);
      await encosta(1, CRUZ, ...PARA.baixo);
      await dormir(90);
      await encosta(2, botao('chute'));
      await dormir(60);
      await levanta(2);
      await dormir(250);
      await levanta(1);
      await dormir(300);
    },
    async Voadora(usa) {
      await ficarA(110);
      await segura('cima', 60);
      await esperar(() => luta.j1.vy > 0 || luta.j1.noChao, 900);
      await toca(botao(usa.at(-1)));
      await dormir(500);
    },
    async Agarrar() { await ficarA(80); await toca(botao('agarrar')); await dormir(700); },
    async 'Escapar do agarrão'() {
      if (await esperar(() => luta.agarrao !== null)) await toca(botao('agarrar'));
      await dormir(300);
    },
    async 'Chamar o amigo'() { await toca('#ajuda1'); await esperar(() => luta.treino.pronto > 0 || luta.todos.length === 2, 2500); },
    async Provocar() { await toca(botao('provocar')); await dormir(1200); },
    async Defender() { await encosta(1, botao('defender')); await esperar(() => luta.treino.pronto > 0, 6000); await levanta(1); },
    async 'Contra-ataque'() {
      await encosta(1, botao('defender'));
      await esperar(() => luta.j1.contra > 0, 6000);
      await levanta(1);
      await toca(botao('soco'));
      await dormir(400);
    },
    async Esquivar() { if (await esquivarNaHora()) await dormir(500); },
    async Counter() {
      if (!await esquivarNaHora()) return;
      if (await esperar(() => luta.j1.contra > 0, 250)) await toca(botao('soco'));
      await dormir(500);
    },
    async Combo(usa) { await ficarA(80); for (const comando of usa) await toca(botao(comando)); await dormir(500); }
  };
  const apertar = async (usa) => { await ficarA(80); for (const comando of usa) { await toca(botao(comando)); await dormir(350); } };

  await noJogo(() => { localStorage.removeItem('firma-treino'); abrirMenu('treino'); });
  await dormir(120);
  await toca('#menu-opcoes button:nth-child(1)');
  conferir('escolhe com quem', await tela() === 'selecao');
  await noJogo(() => { escolhas.j1.indice = 2; atualizarCartas(); });
  await toca('#escolher');
  conferir('começa com os botões da tela', await esperar(() => telaAtual() === 'luta', 3000) && await noJogo(() => aparelho === 'toque'));
  if (comeco) await noJogo((passo) => irParaPasso(passo), comeco);

  const ondeEsta = () => noJogo(() => {
    const { indice, pronto, passos } = luta.treino;
    return { indice, pronto, titulo: passos[indice].titulo, usa: passos[indice].usa };
  });
  let feito = { indice: -1, titulo: '' };
  for (const limite = Date.now() + 90000; Date.now() < limite && await tela() === 'luta';) {
    const { indice, pronto, titulo, usa } = await ondeEsta();
    if (indice >= final) break;
    if (pronto) { await dormir(50); continue; }
    if (indice !== feito.indice) await foto(String(indice).padStart(2, '0'));
    feito = { indice, titulo };
    await (PASSOS[titulo] ?? apertar)(usa);
  }
  if (final < Infinity) conferir(`chega até o passo ${final}`, feito.indice === final - 1, feito);
  else conferir('se forma', await tela() === 'formado', feito);
  await foto('fim');
  await fim();
}
