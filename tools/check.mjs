// Checks every built page: node tools/check.mjs
import { createRequire } from 'node:module'; import { readFileSync, readdirSync, existsSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; import { spawn } from 'node:child_process';
const require = createRequire(new URL('../../../../Website/website-v4/package.json', import.meta.url)), { chromium } = require('playwright-core');
const root = new URL((await import('../config.mjs')).default.site + '/').href;
const dist = fileURLToPath(new URL('../dist/', import.meta.url)), base = 'http://127.0.0.1:4371', bad = [];
const files = readdirSync(dist, { recursive: true }).map(String).filter((f) => f.endsWith('index.html')).map((f) => f.replace(/\\/g, '/').replace('index.html', ''));
const heads = {}, titles = new Set();
for (const f of files) { // static checks
  const h = readFileSync(dist + f + 'index.html', 'utf8'), t = h.match(/<title>(.*?)<\/title>/)[1], d = h.match(/name="description" content="(.*?)"/)[1];
  if (t.length > 62) bad.push(`${f} title ${t.length}`); if (d.length > 160 || d.length < 90) bad.push(`${f} description ${d.length}`); if (titles.has(t)) bad.push(`${f} duplicate title`); titles.add(t);
  if ((h.match(/<h1/g) || []).length !== 1) bad.push(f + ' h1'); if (/undefined|\{(tel|\w{2,6})\}"/.test(h.replace(/<script[\s\S]*?<\/script>/g, ''))) bad.push(f + ' leftover');
  JSON.parse(h.match(/ld\+json">(.*?)<\/script>/)[1]);
  heads[f] = Object.fromEntries([...h.matchAll(/<link rel="alternate" hreflang="([\w-]+)" href="(.*?)"/g)].map((m) => [m[1], m[2].replace(root, '')]));
  for (const m of h.matchAll(/(?:href|src)="([^"#:]*)(#[^"]*)?"/g)) if (m[1]) { let p = new URL(m[1], 'http://x/' + f).pathname.slice(1); if (!p || p.endsWith('/')) p += 'index.html'; if (!existsSync(dist + decodeURIComponent(p))) bad.push(`${f} dead link ${m[1]}`); }
}
for (const f of files) for (const x of Object.values(heads[f])) if (!heads[x] || !Object.values(heads[x]).includes(f)) bad.push(`${f} hreflang ${x}`);
const srv = spawn(process.execPath, [fileURLToPath(new URL('../serve.mjs', import.meta.url)), '4371'], { env: { ...process.env, PORT: '' } }); await new Promise((r) => srv.stdout.once('data', r));
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
const one = async (f) => { const c = await b.newContext(), p = await c.newPage(); p.on('pageerror', (e) => bad.push(`${f} js ${e.message}`)); p.on('response', (r) => r.status() >= 400 && bad.push(`${f} ${r.status()} ${r.url()}`));
  for (const w of [320, 390, 768, 1024, 1440]) { await p.setViewportSize({ width: w, height: 844 }); await p.goto(`${base}/${f}`); const gone = await p.evaluate(() => [...document.querySelectorAll('main img, main .video')].filter((e) => { const r = e.getBoundingClientRect(); return r.width < 40 || r.height < 40; }).length); if (gone) bad.push(`${f} ${gone} pictures not visible at ${w}`); const o = await p.evaluate(() => { const W = document.documentElement.clientWidth; return document.documentElement.scrollWidth > W ? [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > W + 1 && !e.closest('.hero-in, .map-in, .head')).slice(0, 2).map((e) => e.tagName + '.' + e.className) : 0; }); if (o) bad.push(`${f} overflow at ${w}: ${o}`);
    if (w === 390) { const s = await p.evaluate(() => [...document.querySelectorAll('main a:not(p a, dd a, li a, .crumbs a, figcaption a), main .signs a, main .topics li a, header.top a, button, summary')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.height < 40; }).map((e) => e.textContent.trim().slice(0, 20))); if (s.length) bad.push(`${f} small targets ${[...new Set(s)].slice(0, 4)}`); } }
  await c.close(); };
const q = [...files]; await Promise.all(Array.from({ length: 5 }, async () => { while (q.length) await one(q.shift()); }));
await b.close(); srv.kill(); console.log(files.length + ' pages checked.', bad.length ? '\n' + bad.join('\n') : 'No problems.'); process.exit(0);
