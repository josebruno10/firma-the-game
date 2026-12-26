// O que os testes do Vitor e do arcade usam: monta uma luta pronta e anda os passos.

/** @param {(funcao: () => void) => Promise<any>} noJogo */
export async function prepararLuta(noJogo) {
  await noJogo(() => {
    window.requestAnimationFrame = () => 0;
    som.ligado = false;
    window.V = PERSONAGENS.findIndex((p) => p.pasta === 'vitor');
    window.nova = (a, b, d) => {
      entrarNoModo('livre', false);
      escolhas.j1.indice = a;
      escolhas.j2.indice = b;
      cenario = CENARIOS[0];
      comecarLuta();
      acabarConversa();
      luta.fase = 'lutando';
      luta.passos = 200;
      luta.j1.x = 512 - d / 2;
      luta.j2.x = 512 + d / 2;
      return luta;
    };
    window.passos = (k) => {
      for (let i = 0; i < k; i++) passo();
    };
    window.ate = (f, m = 600) => {
      for (let i = 0; i < m; i++) {
        if (f()) return i;
        passo();
      }
      return -1;
    };
  });
  await noJogo(() => {
    window.solta = () => {
      const l = nova(V, 2, 300);
      l.j1.flex = 600;
      const poe = (x, y = CHAO - CAIXA.lado / 2) => {
        l.caixas = [
          {
            classe: '.a',
            cor: '#8a63e0',
            dono: l.j1,
            golpe: l.j1.ficha.golpes.atacar.versoes[1],
            x,
            y,
            vx: 4,
            vy: 0,
            vida: 300,
            espera: 0,
            amassa: 0
          }
        ];
      };
      return { l, v1: l.j1.vida, v2: l.j2.vida, poe };
    };
    window.comDiv = (d) => {
      const l = nova(V, 2, d);
      l.j1.maximo = 300;
      l.j2.constrangido = 300;
      const v = l.j2.vida;
      l.j1.comandos.atacar = 5;
      return { l, v };
    };
  });
}
