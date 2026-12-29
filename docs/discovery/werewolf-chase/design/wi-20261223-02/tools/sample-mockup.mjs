// Samples colours from Virgo's mockup (reference only) to seed the revision 2 tokens: median of a 5 x 5 patch per point.
import { chromium } from '@playwright/test';
const dir = new URL('../reference/', import.meta.url);
const pts = { topbar: [300, 30], panelBg: [800, 165], panelBorder: [716, 140], panelTitle: [792, 96], clockDigit: [775, 190], bannerBg: [700, 288], bannerBorder: [663, 276], top10Bg: [1600, 250], top10Title: [1400, 96], track: [800, 400], track2: [900, 700], lane: [800, 463], nearGreen: [380, 850], tagBg: [30, 410], leaderTag: [640, 578], pctChip: [1080, 206], wall: [250, 200], roof: [560, 92], sky: [1150, 75], sun: [1053, 100], fence: [700, 322], petal: [783, 383] };
const b = await chromium.launch({ channel: 'chrome' });
const p = await b.newPage();
await p.goto(new URL('virgo-tet-market-mockup.webp', dir).href);
const out = await p.evaluate((pts) => {
  const img = document.querySelector('img'); const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext('2d'); g.drawImage(img, 0, 0); const r = {};
  for (const [k, [x, y]] of Object.entries(pts)) { const d = g.getImageData(x - 2, y - 2, 5, 5).data; const ch = [0, 1, 2].map((i) => { const v = []; for (let j = i; j < d.length; j += 4) v.push(d[j]); v.sort((a, b) => a - b); return v[12]; }); r[k] = '#' + ch.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase(); }
  return r;
}, pts);
console.log(out);
await b.close();
