// Read-only: median figure box inside the 128 px run cells of the shipped sprites (dev server must run).
import { chromium } from '@playwright/test';
const b = await chromium.launch(); const p = await b.newPage();
await p.goto('http://localhost:5199/index.html');
const r = await p.evaluate(async () => {
  const roster = (await import('/docs/discovery/werewolf-chase/role-roster-195.json')).default.roles;
  const ws = [], hs = [], tops = [];
  for (const role of roster.filter((_, i) => i % 3 === 0)) {
    const img = new Image(); img.src = `/art/sprites/${role.id}/run.png`; await img.decode().catch(() => null);
    if (!img.width) continue;
    const c = new OffscreenCanvas(1024, 128); const x = c.getContext('2d'); x.drawImage(img, 0, 0);
    for (let f = 0; f < 8; f++) {
      const d = x.getImageData(f * 128, 0, 128, 128).data; let x0 = 128, x1 = -1, y0 = 128, y1 = -1;
      for (let y = 0; y < 128; y++) for (let xx = 0; xx < 128; xx++) if (d[(y * 128 + xx) * 4 + 3] > 0) { x0 = Math.min(x0, xx); x1 = Math.max(x1, xx); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x1 >= 0) { ws.push(x1 - x0 + 1); hs.push(y1 - y0 + 1); tops.push(y0); }
    }
  }
  const med = (a) => a.sort((m, n) => m - n)[a.length >> 1];
  return { frames: ws.length, wMed: med([...ws]), wMax: Math.max(...ws), hMed: med([...hs]), hMax: Math.max(...hs), topMed: med([...tops]) };
});
console.log(JSON.stringify(r)); await b.close();
