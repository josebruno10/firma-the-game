// Celular: a tela do lugar com o clima, a luta rápida, a finalização e o replay com o dedo.
import { abrirNoCelular } from './base/celular.mjs';
import { dormir } from './base/jogo.mjs';

const { noJogo, testar, conferir, esperar, cabe, tela, foto, tamanho, toca, lutar, fim } = await abrirNoCelular();

await cabe('o início cabe com a luta rápida', 'button, h1, p');
await noJogo(() => { $('instalar').hidden = false; });
await cabe('e com o botão de instalar também', 'button, h1');
await foto('inicio');
await toca('#rapida');
await testar('o dedo começa a luta rápida', () => telaAtual() === 'luta' && contraComputador);

await noJogo(() => { entrarNoModo('livre', true); escolhas.j1.pronto = true; abrirCenarios(); });
for (const [largura, altura] of [[844, 390], [667, 375], [1024, 768]]) {
  await tamanho(largura, altura);
  await dormir(150);
  await cabe(`a tela do lugar cabe em ${largura} x ${altura}`, 'button, h2, p');
  const menor = await noJogo(() => Math.min(...[...$('preparo').children].map((b) => b.getBoundingClientRect().height)));
  conferir(`os botões do clima dão para tocar em ${largura} x ${altura}`, menor >= 26, menor);
}
await tamanho(844, 390);
await dormir(150);
await foto('lugar');
await toca('[data-cena=noite]');
await toca('[data-cena=tres]');
await testar('o dedo liga', () => telaAtual() === 'cenario' && preparo.has('noite') && preparo.has('tres') && $('dica-lugar').offsetWidth > 0 && $('dica-lugar').textContent.includes('dois rounds'));
await toca('#lugares .lugar:nth-child(4)');
await testar('e um toque no lugar já luta', () => telaAtual() === 'luta' && cenario === CENARIOS[3] && luta.clima.has('noite') && serie.vale);
await dormir(200);
await testar('os quadradinhos dos rounds não ficam embaixo do pausar', () => {
  const [a, b] = [$('serie').getBoundingClientRect(), $('pausar').getBoundingClientRect()];
  return a.bottom <= b.top || a.right <= b.left || a.left >= b.right || [a.bottom, b.top];
});
await foto('rounds');

await noJogo(() => { preparo.clear(); });
await lutar();
await noJogo(() => { luta.j2.vida = 0; luta.j2.mudarAcao('derrota', true); });
await esperar(() => luta.fase === 'acabou' && luta.passos - luta.fim > 48, 4000);
await toca('#acoes [data-comando=chute]');
conferir('o botão da tela finaliza', await esperar(() => luta.final?.tipo === 'bola', 1500), await noJogo(() => [luta.fase, luta.final?.tipo ?? '']));
conferir('depois vem o replay', await esperar(() => replay.tocando, 5000));
await dormir(150);
await foto('replay');
await toca('#acoes [data-comando=soco]');
conferir('e um toque em um golpe pula', await esperar(() => telaAtual() === 'fim', 600), await tela());
await cabe('o resultado cabe', 'button, h2, p');
await noJogo(() => { for (const botao of document.querySelectorAll('.tela--fim .botoes button')) botao.hidden = false; $('trocar-amigo').textContent = 'Trocar amigo'; });
await cabe('e até com todos os botões', 'button, h2, p');
await foto('resultado');
await dormir(300);
await toca('#rever');
conferir('o dedo revê o replay', await esperar(() => replay.revendo, 1000));
await dormir(400);
await toca('#acoes [data-comando=soco]');
conferir('e pula', await esperar(() => telaAtual() === 'fim', 800), await tela());

await noJogo(() => { luta = null; abrirMenu('opcoes'); abrirVolume(); });
for (const [largura, altura] of [[667, 375], [1024, 768], [844, 390]]) {
  await tamanho(largura, altura);
  await dormir(150);
  await cabe(`o volume cabe em ${largura} x ${altura}`, 'button, h2, label, input');
}
await foto('volume');
await toca('#volume-efeitos');
await testar('o dedo muda o volume', () => (volumes.efeitos === 5 && VOLUME.efeitos === 0.25) || volumes.efeitos);
await noJogo(() => { entrarNoModo('arcade'); subida = null; escolhas.j1.indice = 1; comecarSubida(); });
await cabe('a escada cabe', 'button, h2, p');
await foto('escada');
await fim();
