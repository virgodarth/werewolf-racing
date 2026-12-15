// Read-only: runs the built engine in the Vite dev server and saves seeded positions for the mockups.
// Usage: node dump-race.mjs <port>   (the dev server must be running)
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const port = process.argv[2] || '5199';
const b = await chromium.launch();
const p = await b.newPage();
await p.goto(`http://localhost:${port}/index.html`);
const out = await p.evaluate(async () => {
  const { createGame } = await import('/src/engine/index.ts');
  const roster = (await import('/docs/discovery/werewolf-chase/role-roster-195.json')).default;
  const res = {};
  for (const n of [19, 200]) {
    const g = createGame(roster.roles);
    const names = Array.from({ length: n }, (_, i) => `R${i}`);
    const ev = g.confirmSetup({ names, clockSeconds: 60, seed: 20261210 });
    g.revealDone();
    g.startRace(0);
    const frames = {};
    const want = [0.06, 0.5, 0.9];
    let t = 3000;
    let s = g.snapshot();
    const roles = s.participants.map((q) => q.roleId ?? q.role?.id ?? null);
    const keys = Object.keys(s.participants[0] || {});
    for (; t < 120000; t += 50) {
      g.advance(t);
      s = g.snapshot();
      const lead = Math.max(...s.positions);
      while (want.length && lead >= want[0]) frames['lead' + want.shift()] = { t, positions: s.positions.map((x) => +x.toFixed(5)), top10: s.top10 };
      if (s.winner) { frames.finish = { t, positions: s.positions.map((x) => +x.toFixed(5)), top10: s.top10, winner: s.winner }; break; }
    }
    res[n] = { roles, frames, participantKeys: keys };
  }
  return res;
});
writeFileSync(new URL('../race-data.json', import.meta.url), JSON.stringify(out)); // then wrapped as race-data.js
console.log(JSON.stringify(out[19].participantKeys), Object.keys(out[200].frames), out[200].roles.slice(0, 5));
await b.close();
