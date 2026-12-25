// Celular: Direcional e botões na luta.
import { abrirNoCelular } from './base/celular.mjs';
import { dormir } from './base/jogo.mjs';

const { noJogo, esperar, conferir, tecla, foto, tamanho, toca, encosta, arrasta, levanta, lutar, fim } = await abrirNoCelular();

await lutar();
await foto('luta');
const x0 = await noJogo(() => luta.j1.x);
await encosta(1, '#direcional', 45, 0);
await dormir(250);
conferir('anda', (await noJogo(() => luta.j1.x)) > x0 + 20);
await encosta(2, '#acoes [data-comando=soco]');
await dormir(60);
conferir('dois dedos: soco andando', await noJogo(() => luta.j1.acao === 'soco'), await noJogo(() => luta.j1.acao));
await foto('soco');
await levanta(2);
conferir('segue andando', await noJogo(() => luta.j1.comandos.direita));
await arrasta(1, '#direcional', -45, 0);
await dormir(60);
conferir('muda direção', await noJogo(() => luta.j1.comandos.esquerda && !luta.j1.comandos.direita));
await levanta(1);
await dormir(40);
conferir('solta', await noJogo(() => !luta.j1.comandos.esquerda && !luta.j1.comandos.direita));
for (const [c, a] of [
  ['chute', 'chute'],
  ['atacar', 'atacar'],
  ['forte', 'forte'],
  ['esquivar', 'esquivar']
]) {
  await lutar();
  await encosta(1, `#acoes [data-comando=${c}]`);
  conferir(c, await esperar((a) => luta.j1.acao === a, 400, a), await noJogo(() => luta.j1.acao));
  await levanta(1);
}
await lutar();
await noJogo(() => {
  luta.j1.energia = 100;
  atualizarPlacar();
});
conferir('especial aceso', await noJogo(() => $('toque').classList.contains('cheia')));
await foto('especial');
await toca('#acoes [data-comando=especial]');
conferir('especial', await noJogo(() => luta.j1.acao === 'especial'));
await lutar();
await encosta(1, '#acoes [data-comando=defender]');
await dormir(300);
conferir('defende segurando', await noJogo(() => luta.j1.acao === 'defender'));
await levanta(1);
await dormir(120);
conferir('para de defender', await noJogo(() => luta.j1.acao !== 'defender'));
await lutar();
await encosta(1, '#direcional', 0, -45);
conferir('pula', await esperar(() => !luta.j1.noChao, 400));
await levanta(1);
await lutar();
await encosta(1, '#direcional', 0, 45);
await dormir(120);
conferir('abaixa', await noJogo(() => luta.j1.acao === 'abaixar'));
await encosta(2, '#acoes [data-comando=chute]');
conferir('rasteira', await esperar(() => luta.j1.acao === 'rasteira', 400));
await levanta(2);
await levanta(1);
await lutar();
await encosta(1, '#direcional', 35, -35);
conferir('pulo para frente', await esperar(() => !luta.j1.noChao && luta.j1.vx > 0, 400));
await levanta(1);
await lutar();
await encosta(1, '#acoes [data-comando=soco]');
await dormir(50);
await arrasta(1, '#acoes [data-comando=chute]');
await dormir(30);
conferir('escorrega', await noJogo(() => apertadosNaTela().has('chute')));
await levanta(1);
await lutar();
await encosta(1, '#acoes [data-comando=defender]');
await dormir(50);
await noJogo(() => {
  pausar();
});
await levanta(1);
await noJogo(() => {
  mostrarTela('luta');
});
await dormir(100);
conferir('pausa não prende botão', await noJogo(() => !luta.j1.comandos.defender && dedos.size === 0));
for (const [w, h, nome] of [
  [640, 360, 'pequeno'],
  [915, 412, 'android'],
  [812, 330, 'iphone-barra'],
  [1024, 768, 'tablet']
]) {
  await tamanho(w, h);
  await lutar();
  const r = JSON.parse(
    await noJogo(() =>
      JSON.stringify(
        [...document.querySelectorAll('#acoes i,#direcional,#pausar')].map((e) => {
          const r = e.getBoundingClientRect();
          return [r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, Math.round(r.width)];
        })
      )
    )
  );
  conferir(
    'cabe ' + nome,
    r.every((x) => x[0]),
    JSON.stringify(r)
  );
  await foto(`tela-${nome}`);
}
await tamanho(844, 390);
await tecla('KeyD');
conferir('teclado esconde', !(await noJogo(() => noToque())));
await encosta(1, [400, 60]);
await levanta(1);
conferir('toque volta', await noJogo(() => noToque()));

await fim();
