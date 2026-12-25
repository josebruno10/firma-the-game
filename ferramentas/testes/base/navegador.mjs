// Acha um navegador instalado, abre sem janela e conversa com ele pelo protocolo de depuração do Chrome (CDP).
// Não precisa instalar nada: serve o Chrome, o Edge, o Brave ou o Chromium que já está no computador.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { delimiter, join } from 'node:path';

const NOMES = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'microsoft-edge', 'brave-browser'];
const LUGARES = [
  ...[process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.LOCALAPPDATA].filter(Boolean).flatMap((pasta) => [
    join(pasta, 'Google/Chrome/Application/chrome.exe'),
    join(pasta, 'Microsoft/Edge/Application/msedge.exe')
  ]),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'
];

// O "headless shell", que o Playwright instala, é um Chrome só para testes e pesa menos. Se ele existir, é o primeiro.
function acharHeadlessShell() {
  const pasta = join(homedir(), '.cache/ms-playwright');
  if (!existsSync(pasta)) return [];
  return readdirSync(pasta).filter((nome) => nome.startsWith('chromium_headless_shell-')).sort().reverse()
    .map((nome) => join(pasta, nome, 'chrome-headless-shell-linux64/chrome-headless-shell'));
}

function acharNavegador() {
  const noCaminho = (process.env.PATH ?? '').split(delimiter).flatMap((pasta) => NOMES.map((nome) => join(pasta, nome)));
  const achado = [process.env.NAVEGADOR, ...acharHeadlessShell(), ...noCaminho, ...LUGARES].find((caminho) => caminho && existsSync(caminho));
  if (!achado) throw new Error('Não achei um navegador. Instale o Chrome ou diga onde ele está: NAVEGADOR=/caminho/do/chrome');
  return achado;
}

/** Abre um navegador novo, com um perfil vazio, e devolve como mandar comandos para a página dele. */
export async function abrirNavegador() {
  const perfil = mkdtempSync(join(tmpdir(), 'firma-teste-'));
  const processo = spawn(acharNavegador(), [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, '--window-size=1280,720', '--hide-scrollbars',
    '--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', '--mute-audio',
    '--no-first-run', '--no-default-browser-check',
    ...(process.env.CI ? ['--no-sandbox'] : []),      // no GitHub, o Chrome não abre com a proteção que ele usa em casa
    'about:blank'
  ], { stdio: ['ignore', 'ignore', 'pipe'] });
  const matar = () => processo.kill();
  process.on('exit', matar);
  process.once('SIGTERM', () => process.exit(1));      // o teste que passa do tempo leva o navegador dele junto

  const porta = await new Promise((pronto, falhou) => {
    let texto = '';
    const demorou = setTimeout(() => falhou(new Error(`O navegador não abriu. ${texto}`)), 30000);
    processo.once('error', falhou);
    processo.stderr.on('data', (pedaco) => {
      texto += pedaco;
      const achou = /ws:\/\/127\.0\.0\.1:(\d+)/.exec(texto);
      if (achou) { clearTimeout(demorou); pronto(achou[1]); }
    });
  });
  const abas = await (await fetch(`http://127.0.0.1:${porta}/json`)).json();
  const linha = new WebSocket(abas.find(({ type }) => type === 'page').webSocketDebuggerUrl);
  await new Promise((pronto) => { linha.onopen = pronto; });

  const erros = [];                   // tudo o que apareceu em vermelho no console
  const esperando = new Map();
  let ultimo = 0;
  const avisos = {
    'Runtime.exceptionThrown': ({ exceptionDetails: { exception, text } }) => erros.push(exception?.description ?? text),
    'Log.entryAdded': ({ entry }) => { if (entry.level === 'error') erros.push(`${entry.text} ${entry.url ?? ''}`); }
  };
  linha.onmessage = ({ data }) => {
    const { id, result, error, method, params } = JSON.parse(data);
    if (!id) { avisos[method]?.(params); return; }
    const { pronto, falhou } = esperando.get(id);
    esperando.delete(id);
    if (error) falhou(new Error(error.message)); else pronto(result);
  };
  const cdp = (method, params = {}) => new Promise((pronto, falhou) => {
    esperando.set(++ultimo, { pronto, falhou });
    linha.send(JSON.stringify({ id: ultimo, method, params }));
  });

  const fechar = async () => {
    const saiu = new Promise((pronto) => { processo.once('exit', pronto); });
    linha.close();
    matar();
    await saiu;
    process.off('exit', matar);
    rmSync(perfil, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  };
  for (const parte of ['Runtime', 'Log', 'Page']) await cdp(`${parte}.enable`);
  return { cdp, erros, fechar };
}
