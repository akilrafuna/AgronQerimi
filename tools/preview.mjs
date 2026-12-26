// Packs the whole built site into one file that opens on a phone without a server: node tools/preview.mjs
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const dist = fileURLToPath(new URL('../dist/', import.meta.url)), data = (f, t) => `data:${t};base64,` + readFileSync(dist + f).toString('base64');
const files = readdirSync(dist, { recursive: true }).map((f) => String(f).replace(/\\/g, '/')).filter((f) => f.endsWith('index.html')), pages = {}, used = new Set();
for (const f of files) {
  const dir = f.replace('index.html', ''), h = readFileSync(dist + f, 'utf8');
  pages[dir] = { l: h.match(/<html lang="(\w+)"/)[1], t: h.match(/<title>(.*?)<\/title>/)[1], c: h.match(/<body class="(.*?)"/)[1], b: h.match(/<body[^>]*>([\s\S]*?)<script>/)[1].replace(/src="[^"]*map\.svg"/, 'src="@map@"').replace(/ srcset="[^"]*"/g, '').replace(/src="[^"]*img\/([\w-]+)-(\d+)\.webp"/g, (m, n) => { used.add(n); return `src="@${n}@"`; }).replace(/href="(?!https?:|tel:|mailto:|#)([^"#]*)(#[^"]*)?"/g, (m, p, a = '') => `data-go="${new URL(p || './', 'http://x/' + dir).pathname.slice(1)}${a}" href="#"`) };
}
const any = readFileSync(dist + 'index.html', 'utf8'), small = (n) => [560, 596, 620, 640, 680, 700, 760, 960].find((w) => existsSync(`${dist}assets/img/${n}-${w}.webp`));
const imgs = Object.fromEntries([...used].map((n) => [n, data(`assets/img/${n}-${small(n)}.webp`, 'image/webp')])); imgs.map = data('assets/img/map.svg', 'image/svg+xml');
const css = any.match(/<style>([\s\S]*?)<\/style>/)[1].replace(/url\([^)]*\/(\w+)\.woff2\)/g, (m, n) => `url(${data(`assets/fonts/${n}.woff2`, 'font/woff2')})`), js = any.match(/<script>([\s\S]*?)<\/script><\/body>/)[1].replace(/\ninit\(\);\s*$/, '');
writeFileSync(fileURLToPath(new URL('../../Dr-Agron-Qerimi-preview.html', import.meta.url)), `<!doctype html><html lang="sq"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Dr. Agron Qerimi</title><style>${css}</style></head><body><div id="app"></div><script>${js}
var P=${JSON.stringify(pages).replace(/<\//g, '<\\/')},I=${JSON.stringify(imgs)};
function show(k,a){var p=P[k];document.documentElement.lang=p.l;document.title=p.t;document.body.className=p.c;document.getElementById('app').innerHTML=p.b.replace(/@([\\w-]+)@/g,function(m,n){return I[n]});init();document.documentElement.style.scrollBehavior='auto';var e=a&&document.getElementById(a);e?e.scrollIntoView():scrollTo(0,0)}
document.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;var h=a.getAttribute('data-go');if(h!==null){e.preventDefault();var s=h.split('#');show(s[0],s[1])}else if(/^#./.test(a.getAttribute('href'))){e.preventDefault();var t=document.getElementById(a.getAttribute('href').slice(1));t&&t.scrollIntoView();var m=a.closest('details');m&&(m.open=false)}});
show('');</script></body></html>`);
console.log('preview written');
