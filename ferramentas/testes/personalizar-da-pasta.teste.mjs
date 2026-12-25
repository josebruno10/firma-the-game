// Personalizar no jogo aberto direto da pasta: sem as cores livres, que o navegador não deixa, mas com os acessórios.
import { abrirJogo, dormir } from './base/jogo.mjs';

const { noJogo, esperar, conferir, foto, fim } = await abrirJogo();

await noJogo(() => {
  som.ligado = false;
  abrirPersonalizar();
});
await dormir(300);
conferir('só roupa e acessórios', await noJogo(() => $('vestir-abas').children.length === 2));
await noJogo(() => {
  mostrarAba('acessorios');
  mudarVisual({ acessorios: ['bone', 'oculos', 'mochila'] });
});
await dormir(400);
await foto('pasta');
conferir('guardou', await noJogo(() => visuais.ze.acessorios.length === 3));
await noJogo(() => {
  entrarNoModo('livre', true);
  escolhas.j1.indice = 0;
  escolhas.j2.indice = 2;
  cenario = CENARIOS[0];
  comecarLuta();
  acabarConversa();
});
conferir('carrega a skin', await esperar(() => PERSONAGENS[0].imagensDaSkin[luta.j1.skin], 4000));

await fim();
