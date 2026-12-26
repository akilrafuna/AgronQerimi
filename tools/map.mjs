// Draws assets/img/map.svg from OpenStreetMap data. Run: node tools/map.mjs <overpass.json>
import { readFileSync, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
import { MAP } from '../content-pages.mjs';
const { box: [S, W, N, E], w: w0 } = MAP, k = Math.cos((S + N) / 2 * Math.PI / 180), H0 = Math.round(w0 * (N - S) / ((E - W) * k));
const X = (lon) => (lon - W) / (E - W) * w0, Y = (lat) => (N - lat) / (N - S) * H0;
const els = JSON.parse(readFileSync(process.argv[2], 'utf8')).elements.filter((e) => e.type === 'way' && e.geometry);
const path = (g, close) => { const p = g.map((q) => [X(q.lon), Y(q.lat)]); if (!p.some(([x, y]) => x > -40 && x < w0 + 40 && y > -40 && y < H0 + 40)) return ''; let o = '', l; for (const [x, y] of p) { const s = [Math.round(x), Math.round(y)]; if (l && Math.hypot(s[0] - l[0], s[1] - l[1]) < 2) continue; o += (l ? 'L' : 'M') + s.join(' '); l = s; } return o + (close ? 'Z' : ''); };
const pick = (f, c) => els.filter((e) => f(e.tags || {})).map((e) => path(e.geometry, c)).join('');
const big = /^(primary|secondary|trunk|tertiary)(_link)?$/, mid = /^(residential|unclassified|living_street|service|pedestrian)$/, foot = /^(footway|path|steps|cycleway)$/;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w0} ${H0}" width="${w0}" height="${H0}"><path fill="#e6f0fb" d="M0 0h${w0}v${H0}H0z"/><path fill="#d3e7dc" d="${pick((t) => t.leisure === 'park' || t.landuse === 'grass', 1)}"/><g fill="none" stroke-linejoin="round" stroke-linecap="round"><path stroke="#f6faff" stroke-width="3" d="${pick((t) => foot.test(t.highway))}"/><path stroke="#fff" stroke-width="10" d="${pick((t) => mid.test(t.highway) && t.area !== 'yes')}"/><path stroke="#fff" stroke-width="20" d="${pick((t) => big.test(t.highway))}"/></g><path fill="#bcd4ef" d="${pick((t) => t.building, 1)}"/></svg>`;
writeFileSync(fileURLToPath(new URL('../assets/img/map.svg', import.meta.url)), svg);
console.log(`map.svg ${w0}x${H0} ${(svg.length / 1024).toFixed(0)} KB`);
