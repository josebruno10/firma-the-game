// Computador contra computador até o fim: luta comum, regras malucas, dupla e dois contra o chefão. São lutas novas a cada
// vez que o teste roda, então com o tempo ele acha também o que quase nunca acontece.
import { abrirJogo } from './base/jogo.mjs';

const { noJogo, conferir, fim } = await abrirJogo();
const TIPOS = ['comum', 'maluca', 'dupla', 'chefao'];
const LUTAS = 36; // de cada tipo

// Cada luta tem a própria semente, e a mesma semente repete a luta inteira. Para repetir uma falha:
// SEMENTE=123 node ferramentas/testes/computador-ate-o-fim.teste.mjs
const semente = Number(process.env.SEMENTE) || Math.floor(Math.random() * 1e6);

await noJogo(() => {
  som.ligado = false;
  window.requestAnimationFrame = () => 0;
  const daPagina = Math.random;
  const quantos = (n) => Math.floor(acaso() * n);
  const alguem = () => quantos(PERSONAGENS.length);
  const luta1x1 = () => {
    entrarNoModo('livre', true);
    escolhas.j1.indice = alguem();
    escolhas.j2.indice = alguem();
    comecarLuta();
  };
  const montar = {
    comum: luta1x1,
    maluca() {
      for (const { id } of REGRAS) if (acaso() < 0.4) regrasLigadas.add(id);
      luta1x1();
    },
    dupla() {
      entrarNoModoDeDois('dupla', true);
      for (let vez = 0; vez < 2; vez++) {
        escolhas.j1.indice = alguem();
        escolherDupla();
      }
      comecarLuta();
    },
    chefao() {
      entrarNoModoDeDois('chefao', true);
      escolhas.j1.indice = alguem();
      escolhas.j2.indice = alguem();
      MODOS.chefao.escolheu();
    }
  };

  /** Como cada luta terminou, para comparar quando ela se repete. */
  window.finais = {};
  /** Joga uma luta inteira e devolve o que deu errado, ou nada. */
  window.lutarAteOFim = (tipo, numero) => {
    const contar = () => `passo ${luta.passos}: ${luta.todos.map((l) => `${l.ficha.pasta} ${l.acao}`).join(', ')}`;
    semear(numero);
    Math.random = acaso; // a escolha dos parceiros e das roupas usa o Math.random
    regrasLigadas.clear();
    replay.ligado = tipo === 'comum'; // gravar cada passo demora, e um tipo já basta para achar um defeito nele
    cenario = CENARIOS[quantos(CENARIOS.length)];
    try {
      montar[tipo]();
      acabarConversa();
      Math.random = daPagina; // na luta, só as faíscas usam, e elas não mudam nada
      semear(numero); // a luta comum começa com uma semente do relógio, e o amigo já saiu dela
      luta.amigos[1] = luta.amigos[2] = null;
      sortearAmigos();
      for (const lutador of luta.todos) {
        const nivel = DIFICULDADES[quantos(DIFICULDADES.length)];
        if (!controladoPeloPC(lutador)) luta.computadores.push(new Computador(lutador, nivel));
      }
      luta.fase = 'lutando';
      luta.passos = 200;
      for (let i = 0; i < 40000 && luta.fase !== 'acabou'; i++) {
        passo();
        for (const l of luta.todos)
          if (![l.x, l.y, l.vida, l.energia].every(Number.isFinite)) return `número quebrado, ${contar()}`;
      }
      if (luta.fase !== 'acabou') return `não acabou, ${contar()}`;
      finais[`${tipo} ${numero}`] = JSON.stringify([luta.passos, acaso(), luta.todos.map((l) => [l.ficha.pasta, l.vida, l.x])]);
      for (let i = 0; i < 90; i++) passo();
      return '';
    } catch (erro) {
      return `${erro.stack.slice(0, 300)} | ${contar()}`;
    }
  };
});

for (const tipo of TIPOS) {
  const ruins = await noJogo(
    (qual, primeira, total) => {
      const achados = {};
      for (let i = 0; i < total; i++) {
        const erro = lutarAteOFim(qual, primeira + i);
        if (erro) achados[`semente ${primeira + i}`] = erro;
      }
      return achados;
    },
    tipo,
    semente,
    LUTAS
  );
  conferir(`${tipo}: ${LUTAS} lutas a partir da semente ${semente}`, Object.keys(ruins).length === 0, ruins);
}
// Tudo o que muda a luta sai do sorteio com semente. É isso que deixa o desafio do dia igual para todos.
const diferentes = await noJogo(
  (tipos, primeira, total) => {
    const mudou = (tipo, numero) => {
      const antes = finais[`${tipo} ${numero}`];
      lutarAteOFim(tipo, numero);
      return antes !== finais[`${tipo} ${numero}`];
    };
    const numeros = Array.from({ length: total }, (_, i) => primeira + i);
    return tipos.flatMap((tipo) => numeros.filter((numero) => mudou(tipo, numero)).map((numero) => `${tipo} ${numero}`));
  },
  TIPOS,
  semente,
  6
);
conferir('a mesma semente repete a mesma luta', diferentes.length === 0, diferentes);
await fim();
