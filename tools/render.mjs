// node tools/render.mjs [taom ...]   (avval: python3 -m http.server 8123)
import { createRequire } from 'module'; import { writeFileSync, mkdirSync } from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright'); mkdirSync('img/taom', { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] }), p = await b.newPage();
p.on('pageerror', e => console.log('ERR', e.message)); await p.goto('http://localhost:8123/tools/render.html'); await p.waitForFunction(() => window.all);
const names = process.argv.slice(2).length ? process.argv.slice(2) : await p.evaluate(() => all);
const big = ['palov', 'kabob', 'shorva'];
for (const n of names) { const s = big.includes(n) ? 1200 : 640; const o = await p.evaluate(([n, s]) => go([n], s), [n, s]).catch(e => console.log(n, e.message.slice(0, 300))); if (o) writeFileSync(`img/taom/${n}.webp`, Buffer.from(o[n].split(',')[1], 'base64')); }
await b.close();
