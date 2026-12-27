// Where must the change to night start so that full night is drawn by 60% of the course? (FR-311, A-968.)
// Uses the game's own movement and pacing code; the camera follows the leader, as it does by default.
// Full night on the far layer is alpha 0.65 and no tint may move faster than 0.10 a second, so night needs at least 6.5 s.
// Run from the repository root (Node 26): node docs/discovery/werewolf-chase/wi-20261224-01/night-curve-sim.mjs > .../night-curve-sim.txt
import { registerHooks } from 'node:module';
registerHooks({ resolve: (s, c, next) => next(/^\.\.?\//.test(s) && !/\.\w+$/.test(s) ? `${s}.ts` : s, c) });
const engine = new URL('../../../../src/engine/', import.meta.url);
const { createRace, stepRace } = await import(new URL('race.ts', engine));
const { baseCrossSeconds } = await import(new URL('pacing.ts', engine));
const { createStream, STREAM_MOVEMENT } = await import(new URL('rng.ts', engine));

const FULL = 0.6;
const RATE = 0.1 / 0.65 / 60; // night weight per 60 Hz step
const RUNNERS = [1, 2, 8, 20, 50, 200];
const seeds = (T, n) => (T <= 60 ? (n > 50 ? 1000 : 2000) : n > 50 ? 100 : 300);

/** The leader's position at each step, up to the finish. */
function trace(T, n, i) {
  const movement = createStream(1000 + i * 7919, STREAM_MOVEMENT);
  const race = createRace(n);
  const rules = { baseCrossSeconds: baseCrossSeconds(T, n) };
  const out = [];
  while (race.step < T * 60) {
    stepRace(race, rules, movement);
    const lead = Math.max(...race.positions);
    out.push(Math.min(lead, 1));
    if (lead >= 0.95) break;
  }
  return out;
}
/** The course position at which the drawn night reaches full, when its target rises from `start` to 60%. */
function fullAt(tr, start) {
  let w = 0;
  for (const c of tr) {
    const target = Math.min(1, Math.max(0, (c - start) / (FULL - start)));
    w = Math.min(target, w + RATE);
    if (w >= 1 - 1e-9) return c;
  }
  return 1;
}
const pct = (x) => (x * 100).toFixed(1);
console.log('Position (% of the course) where full night is drawn, over all runner counts ' + RUNNERS.join(', ') + '. "Late": share of races where it comes after 60.5%.');
console.log('| Clock | Races | Change starts at | Median | 99th percentile | Latest | Late |\n|---|---|---|---|---|---|---|');
for (const T of [30, 60, 90, 120, 180, 300, 600]) {
  const traces = RUNNERS.flatMap((n) => Array.from({ length: seeds(T, n) }, (_, i) => trace(T, n, i)));
  for (const start of T === 30 ? [0.4, 0.36, 0.32, 0.3, 0.28] : T === 60 ? [0.4, 0.38] : [0.4]) {
    const at = traces.map((t) => fullAt(t, start)).sort((a, b) => a - b);
    const late = at.filter((x) => x > 0.605).length / at.length;
    console.log(`| ${T} s | ${at.length} | ${pct(start)}% | ${pct(at[at.length >> 1])} | ${pct(at[Math.floor(at.length * 0.99)])} | ${pct(at.at(-1))} | ${pct(late)}% |`);
  }
}
// The dusk before it (FR-310): 0 to 0.40 over the first 20% of the course, at most 0.10 a second. Is it full before night starts at 28%?
const dusk = RUNNERS.flatMap((n) => Array.from({ length: 300 }, (_, i) => {
  let a = 0;
  for (const c of trace(30, n, i)) {
    a = Math.min(Math.min(0.4, 2 * c), a + 0.1 / 60);
    if (a >= 0.4 - 1e-9) return c;
  }
  return 1;
})).sort((a, b) => a - b);
console.log(`\n30 s, ${dusk.length} races: full dusk at ${pct(dusk[dusk.length >> 1])}% (median), ${pct(dusk.at(-1))}% (latest).`);
