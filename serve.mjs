// Local preview: node serve.mjs [port]
import { createServer } from 'node:http'; import { readFile } from 'node:fs/promises'; import { extname, join, normalize } from 'node:path'; import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('./dist/', import.meta.url)), port = Number(process.env.PORT || process.argv[2] || 4370);
const types = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };
createServer(async (q, r) => {
  let p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^[/\\]+/, ''); if (!p || /[/\\]$/.test(p)) p += 'index.html';
  const f = join(root, p); if (!f.startsWith(root)) return r.writeHead(403).end();
  try { const d = await readFile(f); r.writeHead(200, { 'Content-Type': types[extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); r.end(d); }
  catch { r.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' }); r.end(await readFile(root + '404.html').catch(() => 'Not found')); }
}).listen(port, '127.0.0.1', () => console.log('http://127.0.0.1:' + port));
