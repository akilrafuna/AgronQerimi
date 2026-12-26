// Font subset, icons and share images. Run once: node tools/font-icons-og.mjs
import { createRequire } from 'node:module'; import { readFileSync, writeFileSync } from 'node:fs'; import { fileURLToPath, pathToFileURL } from 'node:url';
const v4 = new URL('../../../../Website/website-v4/', import.meta.url), require = createRequire(new URL('package.json', v4)), rel = (p) => fileURLToPath(new URL(p, import.meta.url));
const subsetFont = (await import(pathToFileURL(require.resolve('subset-font')))).default;
{
  let t = ''; for (const [a, b] of [[0x20, 0x7e], [0xa0, 0xff], [0x2013, 0x2014], [0x2018, 0x201e], [0x2026, 0x2026]]) for (let c = a; c <= b; c++) t += String.fromCodePoint(c);
  const dir = pathToFileURL(process.argv[2] + '/').href; // folder with the two unpacked @fontsource-variable packages (SIL Open Font License)
  await Promise.all([['display', 'wix-madefor-display'], ['text', 'wix-madefor-text']].map(async ([n, p]) => { const o = await subsetFont(readFileSync(new URL(`${p}/package/files/${p}-latin-wght-normal.woff2`, dir)), t, { targetFormat: 'woff2' }); writeFileSync(rel(`../assets/fonts/${n}.woff2`), o); console.log(n, 'KB', (o.length / 1024).toFixed(1)); }));
}
const { chromium } = require('playwright-core'), b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' }), p = await b.newPage();
const f = readFileSync(rel('../assets/fonts/display.woff2')).toString('base64'), pic = readFileSync(rel('../assets/img/doctor-cut-1060.webp')).toString('base64');
const head = `<style>@font-face{font-family:F;src:url(data:font/woff2;base64,${f});font-weight:400 800}*{margin:0;box-sizing:border-box}body{font-family:F;color:#fff}</style>`;
writeFileSync(rel('../assets/img/icon.svg'), '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0b56c4"/><path d="M25 12h14v13h13v14H39v13H25V39H12V25h13z" fill="#fff"/></svg>');
for (const s of [180, 512]) { await p.setViewportSize({ width: s, height: s }); await p.setContent(`<style>*{margin:0}svg{display:block;width:100vw;height:100vh}</style>${readFileSync(rel('../assets/img/icon.svg'), 'utf8')}`); await p.screenshot({ path: rel(`../assets/img/icon-${s}.png`) }); }
await p.setViewportSize({ width: 1200, height: 630 });
for (const [l, a, n] of [['sq', 'Kardiolog intervent në Prishtinë', '044 417 849'], ['en', 'Interventional cardiologist in Pristina', '+383 44 417 849'], ['de', 'Interventioneller Kardiologe in Prishtina', '+383 44 417 849']]) {
  await p.setContent(`${head}<body style="width:1200px;height:630px;background:#0b56c4;position:relative;overflow:hidden"><svg viewBox="0 0 100 100" style="position:absolute;right:-40px;top:-60px;width:760px;fill:#1a68dc"><path d="M34 0h32v34h34v32H66v34H34V66H0V34h34z"/></svg><img src="data:image/webp;base64,${pic}" style="position:absolute;right:10px;bottom:0;height:610px"><div style="position:absolute;left:60px;top:64px;width:600px"><div style="font-size:96px;line-height:.96;font-weight:700;letter-spacing:-.04em">Dr. Agron<br>Qerimi</div><div style="font-size:36px;font-weight:600;line-height:1.15;margin-top:26px;color:#cfe3ff">${a}</div></div><div style="position:absolute;left:60px;bottom:58px;background:#fff;color:#0a3f94;border-radius:18px;font-weight:800;font-size:${l === 'sq' ? 58 : 48}px;letter-spacing:-.03em;padding:16px 28px 20px">${n}</div></body>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(150); await p.screenshot({ path: rel(`../assets/img/og-${l}.jpg`), type: 'jpeg', quality: 86 });
}
await b.close();
