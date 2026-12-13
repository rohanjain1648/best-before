// Serves the page and the API on this computer. Run: npm run dev
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { GET } from '../api/scan.js';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.json': 'application/json' };
const port = Number(process.env.PORT ?? 4173);

createServer(async (request, response) => {
  const url = new URL(request.url, `http://localhost:${port}`);
  if (url.pathname === '/api/scan') {
    const answer = GET(new Request(url));
    response.writeHead(answer.status, Object.fromEntries(answer.headers));
    const body = Readable.fromWeb(answer.body);
    response.on('close', () => body.destroy());
    body.on('error', () => response.end()).pipe(response);
    return;
  }
  try {
    const path = normalize(url.pathname === '/' ? '/index.html' : decodeURIComponent(url.pathname));
    if (/(^|[\\/])\./.test(path)) throw new Error('hidden');
    const body = await readFile(join(ROOT, path));
    response.writeHead(200, { 'content-type': `${TYPES[extname(path)] ?? 'text/plain'}; charset=utf-8`, 'cache-control': 'no-store' });
    response.end(body);
  } catch {
    response.writeHead(404).end('Not found');
  }
}).listen(port, () => console.log(`Best Before is running at http://localhost:${port}`));
