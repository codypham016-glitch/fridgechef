// Serves dist/ the way Vercel does, with the headers and rewrites of vercel.json, so tests run
// under the same security rules as the live site. Usage: node scripts/serve-web.mjs [port]
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const { headers } = JSON.parse(readFileSync(join(root, 'vercel.json'), 'utf8'));
const port = Number(process.argv[2] ?? 8099);
// The security policy names hosted Supabase. A local one has another address.
const localBackend = process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'http://127.0.0.1:54321';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.wasm': 'application/wasm',
  '.wav': 'audio/wav',
  '.txt': 'text/plain; charset=utf-8',
};

createServer((request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  for (const rule of headers) {
    if (!new RegExp(`^${rule.source}$`).test(path)) continue;
    for (const { key, value } of rule.headers) {
      response.setHeader(
        key,
        value.replaceAll('https://*.supabase.co', `https://*.supabase.co ${localBackend}`),
      );
    }
  }
  let file = join(dist, normalize(path));
  if (!file.startsWith(dist) || !existsSync(file) || statSync(file).isDirectory()) {
    if (/^\/(_expo|assets)\//.test(path)) {
      response.writeHead(404).end();
      return;
    }
    file = join(dist, 'index.html');
  }
  response.setHeader('Content-Type', types[extname(file)] ?? 'application/octet-stream');
  createReadStream(file).pipe(response);
}).listen(port, () => console.log(`http://localhost:${port}`));
