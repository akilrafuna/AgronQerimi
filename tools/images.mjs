// Crops and compresses the source photos (../_source) into assets/img. Run: node tools/images.mjs
import { createRequire } from 'node:module'; import { readFileSync, writeFileSync, rmSync, mkdirSync } from 'node:fs'; import { fileURLToPath } from 'node:url';
const require = createRequire(new URL('../../../../Website/website-v4/package.json', import.meta.url)), { chromium } = require('playwright-core');
const src = fileURLToPath(new URL('../../_source/', import.meta.url)), out = fileURLToPath(new URL('../assets/img/', import.meta.url));
// crop = [x, y, w, h] in source pixels. The portrait stops above the drug-company logos on the sleeve.
// X-ray crops cut away every on-screen text, so no patient data is ever published.
const x = (n, crop) => ({ f: `frames/${n}.jpg`, name: n, crop, w: [640], xray: true });
const jobs = [
  { f: 'portrait-cut.png', name: 'doctor-cut', crop: [40, 20, 1060, 1050], w: [1060, 640], q: 0.86, cut: true },
  { f: 'portrait.jpg', name: 'portrait', crop: [0, 0, 1122, 1085], w: [1122, 640] },
  { f: 'fb/157649896592066.jpg', name: 'scrubs', crop: [20, 262, 596, 745], w: [596] },
  { f: 'munich.jpg', name: 'munich', crop: [0, 0, 2048, 1536], w: [1400, 760] },
  { f: 'fb/1138727748497342.jpg', name: 'munich-robot', crop: [0, 0, 1536, 1920], w: [900, 560] },
  { f: 'madrid-kosova.jpg', name: 'madrid-kosova', crop: [0, 0, 1650, 2048], w: [1100, 620] },
  { f: 'madrid-heart.jpg', name: 'madrid-heart', crop: [0, 330, 1200, 1718], w: [900, 560] },
  { f: 'radio.jpg', name: 'radio', crop: [0, 180, 2048, 1365], w: [1300, 700] },
  { f: 'yt/Dof9V0TRdRU.jpg', name: 'ktv-card', crop: [704, 0, 576, 542], w: [680] },
  ...[['Dof9V0TRdRU', 'ktv'], ['URIhfMCcsKw', 'dukagjini'], ['niQtoAhKDv0', 'radio-video'], ['-xxvsB6lJiQ', 'atv'], ['-M2pGPzp_tQ', 'rtk']].map(([f, n]) => ({ f: `yt/${f}.jpg`, name: 'v-' + n, crop: 'wide', w: [960] })),
  x('lad-before', [0, 230, 720, 720]), x('lad-after', [0, 230, 720, 720]), x('rca-before', [0, 0, 716, 716]), x('rca-after', [16, 96, 700, 700]),
  x('complex-before', [0, 312, 560, 560]), x('complex-after', [0, 325, 560, 560]), x('cto-before', [0, 0, 716, 716]), x('cto-after', [0, 60, 716, 716]),
];
const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
await Promise.all(jobs.map(async (j) => {
  const p = await b.newPage(), data = `data:image/${j.f.endsWith('png') ? 'png' : 'jpeg'};base64,` + readFileSync(src + j.f).toString('base64');
  for (const w of j.w) {
    const r = await p.evaluate(async ({ data, crop, w, xray, q, cut }) => {
      const i = new Image(); i.src = data; await i.decode();
      if (crop === 'wide') { const h = Math.min(i.naturalHeight, Math.round(i.naturalWidth * 9 / 16)); crop = [0, (i.naturalHeight - h) / 2, i.naturalWidth, h]; }
      const [cx, cy, cw, ch] = crop, h = Math.round(w * ch / cw), c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; if (xray) g.filter = 'grayscale(1) blur(.5px) contrast(1.22) brightness(1.1)';
      g.drawImage(i, cx, cy, cw, ch, 0, 0, w, h);
      if (xray) { g.filter = 'none'; g.globalCompositeOperation = 'color'; g.globalAlpha = 0.45; g.fillStyle = '#1f5fae'; g.fillRect(0, 0, w, h); }
      if (cut) { const d = g.getImageData(0, 0, w, h); for (let k = 3; k < d.data.length; k += 4) { const a = d.data[k] / 255; d.data[k] = 255 * Math.max(0, Math.min(1, (a - 0.45) / 0.45)); } g.putImageData(d, 0, 0); } // tightens the hair edge
      return { h, url: c.toDataURL('image/webp', q || (xray ? 0.72 : 0.8)) };
    }, { data, crop: j.crop, w, xray: j.xray, q: j.q, cut: j.cut });
    const buf = Buffer.from(r.url.split(',')[1], 'base64'); writeFileSync(`${out}${j.name}-${w}.webp`, buf); console.log(`${j.name}-${w}.webp ${w}x${r.h} ${(buf.length / 1024).toFixed(0)} KB`);
  }
}));
await b.close();
