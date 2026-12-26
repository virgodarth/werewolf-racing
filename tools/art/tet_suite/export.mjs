// Draws one group of the Tết suite in the installed Chrome and writes each file's PNG: node export.mjs <group> <out dir>
// Prints one JSON line: [{file, png}]. pack.py turns the PNGs into WebP with their records.
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const [group, out] = process.argv.slice(2), here = new URL('.', import.meta.url).pathname, root = `${here}../../../`;
const data = (f, type) => `data:${type};base64,${readFileSync(root + f).toString('base64')}`;
const F = 'node_modules/@fontsource/barlow-condensed/';
const fonts = readFileSync(`${root}${F}700.css`, 'utf8').replace(/url\(\.\/(files\/[^)]+\.woff2)\)/g, (_, f) => `url(${data(F + f, 'font/woff2')})`).replace(/,\s*url\([^)]*\.woff\)[^;]*/g, '');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage();
  page.on('pageerror', (e) => { throw e; });
  await page.setContent(`<style>${fonts}</style>`);
  await page.evaluate(() => Promise.all(['An khang thịnh vượng', 'Vạn sự như ý'].map((t) => document.fonts.load('700 9px "Barlow Condensed"', t))).then((f) => { if (f.some((l) => !l.length)) throw new Error('Barlow Condensed did not load'); }));
  const NY = 'public/art/themes/newyear/';
  await page.evaluate((p) => { window.SHIPPED = p; }, Object.fromEntries(['bg/s1/far-sky', 'bg/s1/far-roofs', 'bg/s1/mid'].map((n) => [n.split('/').pop(), data(`${NY}${n}.webp`, 'image/webp')])));
  for (const f of ['art', 'stands', 'scenes', 'assets']) await page.addScriptTag({ path: `${here}${f}.js` });
  mkdirSync(out, { recursive: true });
  const files = await page.evaluate((g) => window.ASSETS[g].map((a) => a.file), group);
  const done = [];
  for (const [i, file] of files.entries()) {
    const png = `${out}/${file.replaceAll('/', '_').replace(/webp$/, 'png')}`;
    writeFileSync(png, Buffer.from((await page.evaluate(([g, n]) => window.render(g, n), [group, i])).split(',')[1], 'base64'));
    done.push({ file, png });
  }
  console.log(JSON.stringify(done));
} finally { await browser.close(); }
