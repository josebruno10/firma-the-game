// O jogo em um celular de mentira: tela pequena e deitada, com dedos no lugar do mouse.
import { abrirJogo, dormir } from './jogo.mjs';

/** @param {Parameters<typeof abrirJogo>[0]} [opcoes] */
export async function abrirNoCelular(opcoes) {
  const jogo = await abrirJogo(opcoes);
  const { noJogo, cdp } = jogo;

  /** Muda o tamanho da tela, como se fosse outro aparelho. */
  const tamanho = (width, height) => cdp('Emulation.setDeviceMetricsOverride', {
    width, height, deviceScaleFactor: 2, mobile: true,
    screenOrientation: width > height ? { type: 'landscapePrimary', angle: 90 } : { type: 'portraitPrimary', angle: 0 }
  });
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await tamanho(844, 390);
  // O Chrome só deixa a página vibrar depois que a pessoa mexe nela, e em alguns testes a luta começa sem ninguém tocar em nada.
  const recarregar = async () => { await jogo.recarregar(); await cdp('Runtime.evaluate', { expression: '0', userGesture: true }); };
  await recarregar();

  /** O centro e o tamanho de um elemento: [x, y, largura, altura]. */
  const meio = (seletor) => noJogo((procurado) => {
    const r = document.querySelector(procurado).getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2, r.width, r.height];
  }, seletor);

  // Cada dedo tem um número, para dar para usar dois ao mesmo tempo.
  const dedos = new Map();
  const mandar = (type) => cdp('Input.dispatchTouchEvent', { type, touchPoints: [...dedos].map(([id, [x, y]]) => ({ id, x, y })) });
  const pousar = (type) => async (dedo, onde, dx = 0, dy = 0) => {
    const [x, y] = typeof onde === 'string' ? await meio(onde) : onde;
    dedos.set(dedo, [x + dx, y + dy]);
    await mandar(type);
  };
  const encosta = pousar('touchStart');
  const arrasta = pousar('touchMove');
  const levanta = async (dedo) => { dedos.delete(dedo); await mandar(dedos.size ? 'touchMove' : 'touchEnd'); };
  const toca = async (seletor) => { await encosta(1, seletor); await dormir(40); await levanta(1); await dormir(90); };

  /** Zé contra a Carol, já lutando, com ela parada. */
  const lutar = async () => {
    await noJogo(() => {
      contraComputador = true;
      escolhas.j1.indice = 0;
      escolhas.j2.indice = 2;
      cenario = CENARIOS[0];
      comecarLuta();
      acabarConversa();
      luta.computadores = [];
      luta.fase = 'lutando';
      luta.passos = 200;
      $('aviso').textContent = '';
    });
    await dormir(120);
  };
  return { ...jogo, recarregar, tamanho, meio, encosta, arrasta, levanta, toca, lutar };
}
