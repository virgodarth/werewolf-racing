// Read-only: every 100 ms of 3 seeded races at 19 and 200 runners, top-10 lanes and positions plus one runner outside the top 10, from the built engine.
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const b = await chromium.launch(); const p = await b.newPage();
await p.goto('http://localhost:5199/index.html');
const out = await p.evaluate(async () => {
  const { createGame } = await import('/src/engine/index.ts');
  const roles = (await import('/docs/discovery/werewolf-chase/role-roster-195.json')).default.roles;
  const res = [];
  for (const n of [19, 200]) for (const seed of [11, 22, 33]) {
    const g = createGame(roles);
    g.confirmSetup({ names: Array.from({ length: n }, (_, i) => `R${i}`), clockSeconds: 60, seed });
    g.revealDone(); g.startRace(0);
    const frames = [];
    for (let t = 3000; t < 120000; t += 100) {
      g.advance(t); const s = g.snapshot();
      const order = [...s.positions.keys()].sort((x, y) => s.positions[y] - s.positions[x] || x - y);
      const far = order[n === 200 ? 59 : 12]; // a found runner outside the top 10: rank 60 of 200, rank 13 of 19
      frames.push({ t, top: s.top10.map((l) => [l, +s.positions[l].toFixed(5)]), far: [far, +s.positions[far].toFixed(5)] });
      if (s.winner) break;
    }
    res.push({ n, seed, frames });
  }
  return res;
});
writeFileSync(new URL('../race-frames.json', import.meta.url), JSON.stringify(out));
console.log(out.map((r) => `${r.n}/${r.seed}: ${r.frames.length} frames`).join(', ')); await b.close();
