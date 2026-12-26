// Entrega ao jogo a cópia guardada no aparelho de quem instalou, para ele abrir sem internet.
// Quem só visita o site não passa por aqui: o js/base/instalar.js liga este arquivo e baixa a cópia.
//
// Cada arquivo é guardado com o resumo do conteúdo no endereço (img/ze/soco.png?3f2a90bc11), e a
// lista "atual" diz qual resumo vale para cada um. A versão que chega depois fica na lista "nova"
// e só entra quando o jogo abre de novo, para nunca misturar duas no meio de uma partida.
//
// Não apague este arquivo do site: os aparelhos que já instalaram continuariam com o antigo.

const COPIA = 'firma';                // o mesmo nome está no js/base/instalar.js e no index.html
const PASTA = new URL('./', location.href);

const SEM_INTERNET = `<!DOCTYPE html>
<html lang="pt-BR">
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>FIRMA, THE GAME</title>
<style>
  body { min-height: 100vh; margin: 0; display: grid; place-content: center; justify-items: center; gap: 1em;
         font: 22px sans-serif; text-align: center; color: #fff0bd; background: #1d1026; }
  p { max-width: 24em; margin: 0 1em; }
  button { padding: 0.5em 1em; font: inherit; color: #1d1026; background: #fff0bd; border: 0; }
</style>
<p>Sem internet, e o jogo ainda não terminou de ser guardado neste aparelho.</p>
<p>Ligue a internet e abra de novo.</p>
<button onclick="location.reload()">Tentar de novo</button>
</html>`;

addEventListener('install', () => skipWaiting());
addEventListener('activate', (evento) => evento.waitUntil(clients.claim()));

let versao;                           // a lista em uso: caminho do arquivo → resumo

async function lerVersao(abrindo) {
  const copia = await caches.open(COPIA);
  const nova = abrindo && await copia.match('nova');
  if (nova) {
    await copia.put('atual', nova);
    await copia.delete('nova');
  }
  return (await copia.match('atual'))?.json();
}

async function acharNaCopia(pedido) {
  const abrindo = pedido.mode === 'navigate';
  if (abrindo || !(await versao)) versao = lerVersao(abrindo);
  const endereco = new URL(pedido.url);
  endereco.pathname = endereco.pathname.replace(/\/index\.html$/, '/');
  const resumo = (await versao)?.[decodeURI(endereco.pathname).slice(PASTA.pathname.length)];
  if (!resumo) return undefined;
  endereco.search = resumo;
  return (await caches.open(COPIA)).match(endereco.href);
}

// Som e vídeo são pedidos em pedaços, e o iPhone não toca se a resposta vier inteira.
async function cortar(pedido, resposta) {
  const faixa = /^bytes=(\d+)-(\d*)$/.exec(pedido.headers.get('range') ?? '');
  if (!faixa) return resposta;
  const corpo = await resposta.blob();
  const comeco = Number(faixa[1]);
  const fim = Math.min(faixa[2] ? Number(faixa[2]) : Infinity, corpo.size - 1);
  if (comeco > fim) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${corpo.size}` } });
  return new Response(corpo.slice(comeco, fim + 1), {
    status: 206,
    headers: {
      'Content-Type': resposta.headers.get('Content-Type'),
      'Content-Range': `bytes ${comeco}-${fim}/${corpo.size}`,
      'Content-Length': String(fim + 1 - comeco)
    }
  });
}

async function responder(pedido) {
  try {
    const resposta = await acharNaCopia(pedido);
    if (resposta) return await cortar(pedido, resposta);
  } catch {
    versao = undefined;               // o aparelho não deixou ler a cópia: vai pelo site
  }
  if (pedido.mode !== 'navigate') return fetch(pedido);
  // Sem a cópia, a página vem mesmo do site, e não da memória do navegador, que pode ter uma versão com defeito.
  return fetch(pedido.url, { cache: 'no-cache' }).catch(() => new Response(SEM_INTERNET, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
}

addEventListener('fetch', (evento) => {
  const { request } = evento;
  // Com "baixar" no endereço, é o js/base/instalar.js buscando no site o que vai guardar.
  if (request.method !== 'GET' || !request.url.startsWith(PASTA.href) || new URL(request.url).searchParams.has('baixar')) return;
  evento.respondWith(responder(request));
});
