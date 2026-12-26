// Serwer deweloperski: buduje grę od nowa przy każdym odświeżeniu strony.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { build } from './build.mjs';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const port = Number(process.env.PORT) || 5173;
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json' };

createServer(async (req, res) => {
  try {
    const url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (url === '/') await build();
    const file = path.join(dist, url === '/' ? 'index.html' : url);
    if (!file.startsWith(dist + path.sep)) throw new Error('Poza katalogiem dist');
    const body = await readFile(file);
    res.writeHead(200, {
      'Content-Type': `${types[path.extname(file)] ?? 'application/octet-stream'}; charset=utf-8`,
      'Cache-Control': 'no-store',
    });
    res.end(body);
  } catch (error) {
    if (error.code !== 'ENOENT') console.error(error.message);
    res.writeHead(404).end('Nie znaleziono');
  }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
