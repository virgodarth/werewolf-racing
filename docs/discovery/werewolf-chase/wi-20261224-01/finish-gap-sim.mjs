// How long is it from the first finisher to FINISHED? (A-932, Q-255.) Uses the game's own movement and pacing code.
// Run from the repository root (Node 26): node docs/discovery/werewolf-chase/wi-20261224-01/finish-gap-sim.mjs > .../finish-gap-sim.txt
import { registerHooks } from 'node:module';
registerHooks({ resolve: (s, c, next) => next(/^\.\.?\//.test(s) && !/\.\w+$/.test(s) ? `${s}.ts` : s, c) });
const engine = new URL('../../../../src/engine/', import.meta.url);
const { createRace, stepRace } = await import(new URL('race.ts', engine));
const { baseCrossSeconds } = await import(new URL('pacing.ts', engine));
const { createStream, STREAM_MOVEMENT } = await import(new URL('rng.ts', engine));

const RACES = 2000;
console.log(`${RACES} races per row, seeds 1000 + 7919 i. Gap: first finisher to FINISHED, in seconds. "Cut": gap under 2.5 s, so a 1.5 s hold ends before the 4 s finale.`);
console.log('| Clock | Runners | No finisher | Gap min | Gap median | Gap max | Cut |\n|---|---|---|---|---|---|---|');
for (const T of [30, 60])
  for (const n of [1, 2, 3, 5, 8, 10, 20, 50, 100, 200]) {
    const gaps = [];
    for (let i = 0; i < RACES; i++) {
      const movement = createStream(1000 + i * 7919, STREAM_MOVEMENT);
      const race = createRace(n);
      const rules = { baseCrossSeconds: baseCrossSeconds(T, n) };
      let first = -1;
      let done = 0;
      while (race.step < T * 60 && done < n) {
        const crossed = stepRace(race, rules, movement).length;
        if (crossed && first < 0) first = race.step;
        done += crossed;
      }
      if (first >= 0) gaps.push((race.step - first) / 60);
    }
    gaps.sort((a, b) => a - b);
    const cut = gaps.filter((g) => g < 2.5).length / gaps.length;
    console.log(`| ${T} s | ${n} | ${RACES - gaps.length} | ${gaps[0].toFixed(2)} | ${gaps[gaps.length >> 1].toFixed(2)} | ${gaps.at(-1).toFixed(2)} | ${(cut * 100).toFixed(1)}% |`);
  }
