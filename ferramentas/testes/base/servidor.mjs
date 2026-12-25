// Um servidor local com os arquivos do projeto, para testar o que só funciona no site: a foto, as cores livres, as figurinhas.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, sep } from 'node:path';

const TIPOS = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.ttf': 'font/ttf'
};

/**
 * @param {string} raiz a pasta do projeto
 * @param {(caminho: string) => { tipo: string, dados: string | Buffer } | undefined} [trocar] entrega outra coisa no lugar de um arquivo
 */
export async function servir(raiz, trocar = () => undefined) {
  const servidor = createServer((pedido, resposta) => {
    const caminho = decodeURIComponent(new URL(pedido.url, 'http://local').pathname).slice(1) || 'index.html';
    const arquivo = join(raiz, caminho);
    const outro = trocar(caminho);
    if (!outro && (!arquivo.startsWith(join(raiz, sep)) || !existsSync(arquivo) || statSync(arquivo).isDirectory())) {
      resposta.writeHead(404).end();
      return;
    }
    resposta.writeHead(200, { 'content-type': outro?.tipo ?? TIPOS[extname(arquivo)] ?? 'application/octet-stream' });
    resposta.end(pedido.method === 'HEAD' ? undefined : outro?.dados ?? readFileSync(arquivo));
  });
  await new Promise((pronto) => { servidor.listen(0, '127.0.0.1', () => pronto(undefined)); });
  return { endereco: `http://localhost:${/** @type {import('node:net').AddressInfo} */ (servidor.address()).port}/`, fechar: () => servidor.close() };
}
