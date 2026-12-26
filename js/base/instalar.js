// Instalar o jogo no celular ou no computador e guardar tudo no aparelho, para abrir sem internet.
// Depois de instalado, ele se atualiza sozinho: quando o site muda, baixa só o que ficou diferente.
// Quem só visita o site não baixa nada a mais: a cópia é feita só para quem instala.
// O que guardar está em arquivos.json, e quem entrega a cópia ao jogo é o sw.js.

const COPIA = 'firma';                // o mesmo nome está no sw.js e no index.html
const BAIXAR_JUNTOS = 8;
const CONFERIR_A_CADA = 5 * 60e3;
const GUARDANDO = 'Guardando o jogo para abrir sem internet';

const daParaGuardar = !NO_COMPUTADOR && 'serviceWorker' in navigator;       // só existe em https
const noIphone = 'standalone' in navigator;                                 // ou no iPad

// O ícone abre o jogo com ?app no endereço (está no manifest.webmanifest).
const noApp = noIphone && navigator.standalone
  || location.search === '?app' && matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches;

const esperar = (ms) => new Promise((pronto) => setTimeout(pronto, ms));

/* ==================== botão de instalar ==================== */

// Se o navegador não oferece a instalação, no celular o botão ensina a fazer pelo menu dele.
function mostrarInstalar() {
  const jaInstalou = noApp || !daParaGuardar || Boolean(navigator.serviceWorker.controller);
  $('instalar').hidden = !convite && (jaInstalou || !noToque());
}

async function instalar() {
  if (document.fullscreenElement) document.exitFullscreen();                // em tela cheia o menu do navegador some
  if (!convite) {
    $('passos-iphone').hidden = !noIphone;
    $('passos-android').hidden = noIphone;
    mostrarTela('instalar');
    return;
  }
  const este = convite;
  convite = undefined;                // cada convite só vale uma vez
  este.prompt();
  if ((await este.userChoice).outcome === 'accepted') ligarCopia();
  mostrarInstalar();
}

$('instalar').addEventListener('click', instalar);
addEventListener('beforeinstallprompt', mostrarInstalar);                   // quem guarda o convite é o index.html
addEventListener('appinstalled', () => {
  convite = undefined;
  mostrarInstalar();
  ligarCopia();
});

/* ==================== cópia no aparelho ==================== */

function mostrarCopia(texto) {
  if ($('copia').textContent === texto) return;
  $('copia').textContent = texto;
  $('copia').hidden = !texto;
}

const enderecoNaCopia = (caminho, resumo) => new URL(`./${encodeURI(caminho)}?${resumo}`, document.baseURI).href;

// Com "baixar" no endereço, o sw.js deixa o pedido passar para o site.
const pedirAoSite = (caminho) => fetch(`./${encodeURI(caminho)}?baixar`, { cache: 'no-store', signal: AbortSignal.timeout?.(40000) });

function conferir(resposta) {
  if (!resposta.ok) throw new Error(`O site respondeu ${resposta.status}.`);
  return resposta;
}

// Por uns 10 minutos depois de publicar, o site ainda pode devolver arquivos da versão anterior.
// Os de uma mesma publicação têm a mesma data, com poucos segundos de diferença.
/** @param {Response} resposta */
function deOutraVersao(resposta, marca) {
  const data = Date.parse(resposta.headers.get('Last-Modified')) || 0;
  const agora = Date.parse(resposta.headers.get('Date'));
  return Math.abs(data - marca) > 30e3 && agora - Math.max(data, marca) < 15 * 60e3;
}

// A mesma conta do ferramentas/listar_arquivos.py.
async function resumir(caminho, bytes) {
  const dados = caminho.endsWith('.svg') ? new Uint8Array(bytes).filter((byte) => byte !== 13) : bytes;
  const soma = new Uint8Array(await crypto.subtle.digest('SHA-256', dados));
  return [...soma.slice(0, 5)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Baixa um arquivo e devolve o resumo com que ele ficou guardado. Nada, se ele não existe no site.
 * O resumo pode ser diferente da lista, quando alguém esquece de rodar o listar_arquivos.py.
 * @param {Cache} copia
 */
async function guardarArquivo(copia, caminho, daLista, marca) {
  const codigo = daLista === marca;
  const resposta = await pedirAoSite(caminho);
  const trocando = deOutraVersao(resposta, marca);
  if (resposta.status === 404 && !codigo && !trocando) return undefined;
  const bytes = await conferir(resposta).arrayBuffer();
  const resumo = codigo ? marca : await resumir(caminho, bytes);
  if (trocando && (codigo || resumo !== daLista)) throw new Error(`O site ainda está trocando de versão: ${caminho}.`);
  await copia.put(enderecoNaCopia(caminho, resumo), new Response(bytes, { headers: { 'Content-Type': resposta.headers.get('Content-Type') } }));
  return resumo;
}

// A versão do site é a data da publicação, igual no endereço dos arquivos no index.html.
async function versaoDoSite() {
  const resposta = conferir(await pedirAoSite(''));
  const data = resposta.headers.get('Last-Modified');
  if (!data) throw new Error('O site não diz a data da publicação.');
  return { data, marca: Date.parse(data), pagina: await resposta.text() };
}

/** Deixa no aparelho a versão que está no site, baixando só o que falta. Diz se o jogo mudou. */
async function guardarVersao() {
  const copia = await caches.open(COPIA);
  const ler = async (nome) => (await copia.match(nome))?.json();
  const atual = await ler('atual');
  const nova = await ler('nova');
  const { data, marca, pagina } = await versaoDoSite();
  if (marca <= ((nova ?? atual)?.[''] ?? 0)) return false;                  // só vale a que for mais nova

  const resposta = conferir(await pedirAoSite('arquivos.json'));
  if (deOutraVersao(resposta, marca)) throw new Error('O site ainda está trocando de versão.');
  /** Caminho de cada arquivo → resumo. O do código é a data. @type {Record<string, string | number>} */
  const lista = await resposta.json();
  const codigo = pagina.match(/ARQUIVOS = \[([^\]]+)\]/)[1].match(/[\w./-]+\.(js|css)/g);
  for (const arquivo of codigo) lista[arquivo] = marca;

  // Em ordem sorteada: com o jogo aberto em duas janelas, cada uma adianta uma parte.
  const guardados = new Set((await copia.keys()).map(({ url }) => url));
  const falta = Object.keys(lista)
    .filter((caminho) => !guardados.has(enderecoNaCopia(caminho, lista[caminho])))
    .sort(() => Math.random() - 0.5);
  const total = atual ? falta.length : Object.keys(lista).length;
  const temImagem = falta.some((caminho) => !codigo.includes(caminho));
  let baixando = 0;
  let falhas = 0;
  let desistiu;

  const andar = () => {
    if (atual && !temImagem) return;                                        // só código chega num instante
    mostrarCopia(`${atual ? 'Versão nova chegando' : GUARDANDO}: ${Math.floor(100 * (1 - (falta.length + baixando) / total))}%`);
  };
  const baixar = async (_, i) => {
    while (falta.length && !desistiu) {
      if (telaAtual() === 'luta') {                                           // vai devagar, para a luta não travar
        await esperar(200);
        if (i > 0 || !falta.length) continue;
      }
      const caminho = falta.pop();
      baixando++;
      try {
        if (!await copia.match(enderecoNaCopia(caminho, lista[caminho]))) {
          lista[caminho] = await guardarArquivo(copia, caminho, lista[caminho], marca);
          if (!lista[caminho]) delete lista[caminho];                       // está na lista, mas não no site
        }
        falhas = 0;
      } catch (erro) {
        falta.unshift(caminho);
        if (erro.name === 'QuotaExceededError' || ++falhas > 20) desistiu = erro;
        else await esperar(1000);
      }
      baixando--;
      andar();
    }
  };
  andar();
  await Promise.all(Array.from({ length: BAIXAR_JUNTOS }, baixar));
  if (desistiu) throw desistiu;
  if ((await versaoDoSite()).marca > marca) return guardarVersao();         // publicaram outra no meio do caminho

  lista[''] = marca;
  await copia.put(enderecoNaCopia('', marca), new Response(pagina, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Last-Modified': data } }));
  // Se nada do jogo mudou, como quando só o LEIAME é novo, não precisa trocar.
  const texto = async (caminho, resumo) => (await copia.match(enderecoNaCopia(caminho, resumo)))?.text();
  let mudou = !atual;
  for (const [caminho, resumo] of Object.entries(lista)) {
    if (mudou) break;
    const antes = atual[caminho];
    mudou = resumo !== antes && (resumo !== marca || await texto(caminho, resumo) !== await texto(caminho, antes));
  }
  await copia.delete('nova');
  await copia.put(atual && mudou ? 'nova' : 'atual', new Response(JSON.stringify(lista)));

  // Joga fora o que nenhuma das duas versões usa.
  const usados = new Set([atual ?? {}, lista].flatMap((uma) => Object.entries(uma).map(([caminho, resumo]) => enderecoNaCopia(caminho, resumo))));
  for (const pedido of await copia.keys()) {
    if (new URL(pedido.url).search && !usados.has(pedido.url)) await copia.delete(pedido);
  }
  return mudou;
}

let ligada = false;                   // só guarda e atualiza quem instalou
let temNova = false;                  // já baixou, falta entrar
let copiando = false;
let conferidaEm = 0;

// Baixa o jogo ou o que mudou nele. Se a internet cair no primeiro download, continua de onde parou.
async function manterCopia() {
  copiando = true;
  const primeira = !await caches.match('atual');
  if (primeira) mostrarCopia(GUARDANDO);
  for (let espera = 4000; ; espera = Math.min(espera * 2, 120e3)) {
    try {
      await navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' });
      temNova = await guardarVersao() && !primeira;
      if (primeira) mostrarCopia('Pronto! Pelo ícone, o jogo abre até sem internet.');
      conferidaEm = Date.now();
      break;
    } catch (erro) {
      const semEspaco = erro.name === 'QuotaExceededError';
      if (semEspaco) conferidaEm = Date.now();
      if (!primeira) { mostrarCopia(''); break; }          // já abre sem internet: a versão nova fica para depois
      mostrarCopia(semEspaco ? 'Falta espaço no aparelho para guardar o jogo.'
        : erro.name === 'Error' ? 'O site está ocupado. Já continuo guardando.' : 'Sem internet. Continuo guardando quando ela voltar.');
      if (semEspaco) break;
      await Promise.race([esperar(espera), new Promise((voltou) => addEventListener('online', voltou, { once: true }))]);
    }
  }
  copiando = false;
  if (temNova) atualizar();
}

// Confere se o site mudou ao abrir, ao voltar para o jogo e ao passar pela tela inicial.
// A versão nova entra sozinha, mas só na tela inicial: nunca no meio de uma luta.
function atualizar() {
  if (!ligada) return;
  if (temNova && telaAtual() === 'inicio') {
    sessionStorage.setItem('atualizou', 'sim');
    location.reload();
  } else if (!temNova && !copiando && Date.now() - conferidaEm > CONFERIR_A_CADA) manterCopia();
}

function ligarCopia() {
  if (!daParaGuardar) return;
  ligada = true;
  navigator.storage?.persist?.();     // pede para o aparelho não apagar a cópia quando faltar espaço
  atualizar();
}

document.addEventListener('visibilitychange', atualizar);
addEventListener('online', atualizar);

// Quem chama é o abrirJogo, em js/base/abrir.js.
function prepararInstalacao() {
  mostrarInstalar();
  if (sessionStorage.getItem('atualizou')) mostrarCopia('Jogo atualizado!');
  sessionStorage.removeItem('atualizou');
  if (noApp || daParaGuardar && navigator.serviceWorker.controller) ligarCopia();
}
