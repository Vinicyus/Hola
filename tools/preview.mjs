import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const root = new URL('../dist/hola/browser/', import.meta.url);
const mime = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.html': 'text/html; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.bin': 'application/octet-stream',
};
await readFile(new URL('index.html', root));
createServer(async (req, res) => {
  const path = req.url.split('?')[0];
  const name = /^\/((media|audio)\/)?[\w.-]+\.\w+$/.test(path) ? path.slice(1) : 'index.html';
  try {
    const bytes = await readFile(new URL(name, root));
    res
      .writeHead(200, {
        'Content-Type': mime[extname(name)] ?? 'application/octet-stream',
        'Cache-Control': 'no-cache',
      })
      .end(bytes);
  } catch {
    res.writeHead(404).end();
  }
}).listen(4301, '127.0.0.1', () => console.log('Hola at http://127.0.0.1:4301/'));
