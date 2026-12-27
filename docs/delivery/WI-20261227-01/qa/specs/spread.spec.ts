// WI-20261227-01 QA: the spread pack in the browser, on the harness, in held page time (no race waits on the clock).
// Case ids: docs/delivery/WI-20261227-01/qa/test-cases.md.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buttonNamed, flowIs, names, openApp, startButton, stateIs, toReady } from './app-helpers';
import { sceneryDrawn } from './layer-fixture';
import {
  at, crowding, find, followLeader, go, groundRate, growthBreaks, largestAtStep, mean, milestones, oneFactorError, openRace, racing, record, seen, settled,
  share, slides, todayError, widen, windowError, wrongPairs, type Frame,
} from './spread-helpers';

test.describe.configure({ timeout: 600_000 });
const D = join(process.cwd(), 'docs/delivery');
const max = (xs: number[]) => Math.max(...xs);
/** Today's view: the followed runner's place is 40% and every gap is true, to a tenth of a px. */
const isToday = (fs: Frame[], what: string) => {
  expect(fs.length, `${what}: frames read`).toBeGreaterThan(0);
  expect(max(fs.map((f) => todayError(f))), `${what}: px from today's view`).toBeLessThanOrEqual(0.1);
};
/** The runner with a tenth of the field behind it: at the back, and never the leader. */
const backLane = (f: Frame) => f.pos.map((p, l) => [p, l] as const).sort((a, b) => a[0] - b[0])[Math.floor(f.pos.length / 10)]![1];
const full = async (page: Page, o: Parameters<typeof openRace>[1], until = 0.85, stride = 1) => {
  await openRace(page, o);
  if (o.theme === 'newyear') await sceneryDrawn(page);
  await go(page);
  return record(page, { leader: until }, stride);
};

// ---------- TC-01, TC-Q03, TC-Q04 ----------
for (const [id, theme, clock, seeds, crowd, slide] of [
  ['TC-01', 'normal', 60, [1, 2, 3], 60, 8],
  ['TC-01', 'newyear', 60, [1, 2, 3], 50, 8],
  ['TC-Q03', 'normal', 30, [1, 2, 3], 65, 15],
  ['TC-Q03', 'newyear', 30, [1, 2, 3], 55, 15],
  ['TC-Q04', 'christmas', 60, [1, 2, 3], 60, 8],
] as const) {
  test(`${id}: 200 names, ${clock} s, ${theme}: leader at 65%, crowding at most ${crowd}%, sliding at most ${slide}%, 180 on screen, true order, true progress bar`, async ({ page }) => {
    const crowds: number[] = [];
    const slid: Record<string, [number, number]> = {};
    for (const seed of seeds) {
      const fs = racing(await full(page, { n: 200, clock, seed, theme }));
      const mid = fs.filter((f) => f.p >= 0.1 && f.p <= 0.8);
      const inside = mid.filter((f) => Math.abs(share(f, f.leader) - 0.65) <= 0.05).length / mid.length;
      expect(inside, `seed ${seed}: frames with the leader within 5 points of 65%`).toBeGreaterThanOrEqual(0.95);
      const eight = milestones(fs);
      crowds.push(mean(eight.map(crowding)));
      expect(Math.min(...eight.map(seen)), `seed ${seed}: runners on screen`).toBeGreaterThanOrEqual(180);
      expect(fs.filter((_, i) => i % 30 === 0).reduce((n, f) => n + wrongPairs(f), 0), `seed ${seed}: pairs in the wrong order`).toBe(0);
      for (const [k, [all, back]] of Object.entries(slides(fs))) (slid[k] ??= [0, 0]), (slid[k]![0] += all), (slid[k]![1] += back);
      // FR-423: the leader's true percentage, and the window over the track the scenery shows
      for (const f of mid.filter((_, i) => i % 30 === 0)) expect(f.pct, `seed ${seed}: the bar's leader label`).toContain(`${Math.floor(f.p * 100)}%`);
      expect(max(mid.map((f) => windowError(f))), `seed ${seed}: the bar's window`).toBeLessThanOrEqual(0.0005);
    }
    const back = Object.fromEntries(Object.entries(slid).map(([k, [all, b]]) => [k, (100 * b) / all]));
    console.log(`${id} ${theme} ${clock} s: crowding by seed ${crowds.map((c) => c.toFixed(1)).join(', ')}; sliding ${JSON.stringify(back)}`);
    expect.soft(mean(crowds), 'mean crowding, percent').toBeLessThanOrEqual(crowd);
    for (const [k, v] of Object.entries(back)) expect.soft(v, `sliding back, phase ${k}, percent`).toBeLessThanOrEqual(slide);
  });
}

// ---------- TC-02, TC-Q01, TC-Q02 ----------
for (const [n, clock] of [[49, 60], [200, 300]] as const) {
  test(`TC-02: ${n} names on ${clock} s: today's view from Ready to the finish`, async ({ page }) => {
    await openRace(page, { n, clock });
    const ready = await record(page, { ms: 100 });
    await go(page);
    const fs = [...ready, ...(await record(page, { leader: 1 }, clock > 180 ? 10 : 1))];
    isToday(fs, `${n} names, ${clock} s`);
    expect(max(fs.map((f) => windowError(f, 0.4))), "the bar's window is today's").toBeLessThanOrEqual(0.0005);
  });
}
for (const [id, n, clock] of [['TC-Q01', 50, 60], ['TC-Q02', 200, 180]] as const) {
  test(`${id}: ${n} names on ${clock} s spread: 65%, gaps wider than true`, async ({ page }) => {
    const mid = racing(await full(page, { n, clock }, 0.8, clock === 180 ? 5 : 1)).filter((f) => f.p >= 0.1);
    expect(max(mid.map((f) => Math.abs(at(f) - 0.65)))).toBeLessThanOrEqual(0.001);
    expect(max(mid.map(widen).filter((k) => !Number.isNaN(k)))).toBeGreaterThan(1.05);
  });
}

// ---------- TC-03, TC-Q06 to TC-Q09, TC-Q13 ----------
for (const reduced of [false, true]) {
  test(`${reduced ? 'TC-Q09: reduced motion: one frame' : 'TC-03: 400 ms'} to a found runner at the back, and to the leader again`, async ({ page }) => {
    const before = await full(page, { n: 200, clock: 60, reduced }, 0.3);
    const lane = backLane(before.at(-1)!);
    const wait = reduced ? 0 : undefined;
    await find(page, lane);
    const found = await record(page, { ms: 3000 });
    // the marks move at once; the camera waits up to 250 ms for the runner's picture, as today (arena-find, journey-follow)
    expect(found.find((f) => f.followed === lane)!.t - before.at(-1)!.t).toBeLessThanOrEqual(250 + 34);
    const held = settled(found, lane, wait);
    isToday(held, 'the found runner');
    for (const f of held) expect(share(f, lane)).toBeCloseTo(0.4, 2);
    await followLeader(page);
    const back = await record(page, { ms: 6000 });
    const led = settled(back, 'leader', wait);
    expect(led.length).toBeGreaterThan(0);
    expect(max(led.map((f) => Math.abs(at(f) - 0.65))), 'the leader is at 65% again').toBeLessThanOrEqual(0.001);
    expect(growthBreaks(led), 'the pack spreads no faster than FR-419').toBe(0);
    expect(widen(back.at(-1)!), 'the gaps are wide again').toBeGreaterThan(1.05);
    expect([...found, ...back].reduce((n, f) => n + wrongPairs(f), 0)).toBe(0);
    if (!reduced) expect(largestAtStep([before.at(-1)!, ...found, ...back]), 'no jump in one frame').toBeLessThanOrEqual(0.03);
  });
}
test("TC-Q06: a runner found on the start line keeps today's view through GO, until the leader is followed", async ({ page }) => {
  await openRace(page, { n: 200, clock: 60 });
  await find(page, 149);
  isToday(settled(await record(page, { ms: 1500 }), 149), 'on the start line');
  await go(page);
  isToday(await record(page, { leader: 0.2 }), 'countdown and race');
  await followLeader(page);
  const led = settled(await record(page, { ms: 3000 }), 'leader');
  expect(max(led.map((f) => Math.abs(at(f) - 0.65)))).toBeLessThanOrEqual(0.001);
});
test("TC-Q07 a: finding the runner who leads gives today's view", async ({ page }) => {
  const lane = (await full(page, { n: 200, clock: 60 }, 0.3)).at(-1)!.leader;
  await find(page, lane);
  const fs = await record(page, { ms: 4000 });
  // the camera follows the same lane before and after, so 400 ms count from the press plus the wait for the picture
  isToday(fs.filter((f) => f.t >= fs[0]!.t + 250 + 400 + 34), 'the leader, found');
});
test("TC-Q07 b: a found runner who takes the lead keeps today's view", async ({ page }) => {
  let pick: { seed: number; lane: number } | null = null;
  for (const seed of [1, 2, 3, 4, 5]) {
    const fs = racing(await full(page, { n: 200, clock: 60, seed }, 0.75, 5));
    const early = fs.find((f) => f.p >= 0.2)!.leader;
    const later = fs.find((f) => f.p >= 0.3 && f.leader !== early);
    if (later) { pick = { seed, lane: later.leader }; break; }
  }
  expect(pick, 'a seed whose lead changes after 30%').not.toBeNull();
  await full(page, { n: 200, clock: 60, seed: pick!.seed }, 0.2);
  await find(page, pick!.lane);
  const fs = settled(await record(page, { leader: 0.75 }), pick!.lane);
  expect(fs.some((f) => f.leader === pick!.lane), 'the found runner led').toBe(true);
  isToday(fs, 'before and after the runner takes the lead');
});
test('TC-Q08: find and return while the view eases back; after 97% there is nothing to undo', async ({ page }) => {
  const lane = backLane((await full(page, { n: 200, clock: 60 }, 0.87)).at(-1)!);
  await find(page, lane);
  isToday(settled(await record(page, { ms: 1500 }), lane), 'found during the ease-back');
  await followLeader(page);
  const back = await record(page, { leader: 0.97 });
  const led = settled(back, 'leader');
  expect(led.length, 'frames between the return and 97%').toBeGreaterThan(10);
  led.slice(1).forEach((f, i) => expect(at(f), 'the leader only moves back').toBeLessThanOrEqual(at(led[i]!) + 1e-4));
  expect(largestAtStep(back)).toBeLessThanOrEqual(0.03);
  isToday(await record(page, { ms: 200 }), 'from 97%');
  await find(page, lane);
  const late = await record(page, { ms: 1000 });
  isToday(late, 'found after 97%');
});
test('TC-Q13: the view holds still at 65% through lead changes, and a return in the middle of a pan does not jump', async ({ page }) => {
  let changes = 0;
  for (const seed of [1, 2, 3]) {
    const fs = racing(await full(page, { n: 200, clock: 60, seed }, 0.84));
    expect(max(fs.map((f) => Math.abs(at(f) - 0.65))), `seed ${seed}: the place never flickers`).toBeLessThanOrEqual(1e-4);
    fs.forEach((f, i) => {
      if (i === 0 || f.leader === fs[i - 1]!.leader) return;
      changes++;
      const pan = fs.slice(i, i + 26); // 400 ms and two frames
      if (pan.length === 26 && pan.every((g) => g.leader === f.leader)) expect(share(pan.at(-1)!, f.leader), `seed ${seed}: the new leader at 65%`).toBeCloseTo(0.65, 2);
    });
  }
  expect(changes, 'lead changes seen').toBeGreaterThan(0);
  const last = (await full(page, { n: 200, clock: 60 }, 0.4)).at(-1)!;
  await find(page, backLane(last));
  const out = [...(await record(page, { followed: backLane(last) })), ...(await record(page, { ms: 170 }))];
  await followLeader(page);
  const all = [last, ...out, ...(await record(page, { ms: 1500 }))];
  expect(largestAtStep(all)).toBeLessThanOrEqual(0.03);
  for (const f of all) expect(Math.abs(at(f) - 0.525), 'never outside 40% to 65%').toBeLessThanOrEqual(0.1251);
  expect(at(all.at(-1)!)).toBeCloseTo(0.65, 3);
});

// ---------- TC-06 ----------
test('TC-06: from 85% to 97% the leader moves smoothly from 65% to 40%; from 97% every runner is where it is today', async ({ page }) => {
  await full(page, { n: 200, clock: 60 }, 0.75);
  await page.evaluate(() => window.__arenaTest!.setFlow('FinalStretch')); // as the app's shell does before 85%
  const stretch = await record(page, { leader: 0.85 });
  expect(max(stretch.slice(0, -1).map((f) => Math.abs(at(f) - 0.65))), 'Nước rút alone changes nothing').toBeLessThanOrEqual(0.001);
  const ease = await record(page, { leader: 0.97 });
  ease.slice(1).forEach((f, i) => {
    expect(at(f), 'never back to the right').toBeLessThanOrEqual(at(ease[i]!) + 1e-4);
    expect(at(ease[i]!) - at(f), 'no jump').toBeLessThanOrEqual(0.005);
  });
  expect(at(ease[0]!)).toBeCloseTo(0.65, 2);
  isToday([ease.at(-1)!, ...(await record(page, { leader: 1 })), ...(await record(page, { state: 'FINISHED' }))], 'from 97% to the end');
});

// ---------- TC-04 (run speed; frame rate: spread-perf.spec.ts), TC-Q14 ----------
test('TC-04 a: 200 names, 30 s, New Year: run speed within 10% of the 180 s speed to 85% of the course', async ({ page }) => {
  const R = (JSON.parse(readFileSync(join(D, 'WI-20261223-03/speed-base.json'), 'utf8')) as { R: Record<string, { mean: number }> }).R['200']!.mean;
  const rate = groundRate(await full(page, { n: 200, clock: 30, theme: 'newyear' }));
  console.log(`TC-04 a: ${rate.toFixed(1)} px/s, base ${R}`);
  expect(Math.abs(rate / R - 1)).toBeLessThanOrEqual(0.1);
});
test('TC-Q14: one factor for all runners, from 1 to 1.5 × 180 ÷ clock, growing no faster than FR-419', async ({ page }) => {
  const fs = racing(await full(page, { n: 200, clock: 60 }, 0.84));
  expect(max(fs.map(oneFactorError)), 'px from one factor').toBeLessThanOrEqual(0.1);
  const ks = fs.map(widen).filter((k) => !Number.isNaN(k));
  expect(Math.min(...ks)).toBeGreaterThanOrEqual(0.999);
  expect(max(ks)).toBeLessThanOrEqual(4.5 + 0.001);
  expect(growthBreaks(fs)).toBe(0);
});

// ---------- TC-05 ----------
type Result = { n: number; clock: number; seed: number; places: number[]; crossedAtMs: (number | null)[] };
for (const want of JSON.parse(readFileSync(join(D, 'WI-20261227-01/qa/results-a647a12f.json'), 'utf8')) as Result[]) {
  test(`TC-05: the places and times recorded at a647a12f: ${want.n} names, ${want.clock} s, seed ${want.seed}`, async ({ page }) => {
    await openRace(page, want);
    await go(page);
    await page.evaluate(() => window.__steps.until(() => window.__arenaTest!.race().state === 'FINISHED', 50, 120_000));
    const got = await page.evaluate(() => window.__arenaTest!.race());
    expect(got.places.map((p) => p.lane)).toEqual(want.places);
    expect(got.crossedAtMs).toEqual(want.crossedAtMs);
  });
}

// ---------- TC-Q05, TC-Q10 to TC-Q12 ----------
for (const [n, place] of [[200, 0.65], [50, 0.65], [49, 0.4]] as const) {
  test(`TC-Q05: ${n} names: the start line at ${place * 100}% from Ready through the countdown`, async ({ page }) => {
    await openRace(page, { n, clock: 60 });
    const ready = await record(page, { ms: 500 });
    await go(page);
    const all = [...ready, ...(await record(page, { state: 'RACING' }))].filter((f) => f.shown.length > 0);
    for (const state of ['READY', 'START_COUNTDOWN']) expect(all.some((f) => f.state === state), state).toBe(true);
    for (const f of all.slice(0, -1)) {
      for (const [l] of f.shown) expect(share(f, l), `${f.state}, lane ${l}`).toBeCloseTo(place, 3);
      expect(windowError(f, place)).toBeLessThanOrEqual(0.0005);
    }
  });
}
test("TC-Q10: in a spread race the Verification still and viewAt draw today's view", async ({ page }) => {
  await full(page, { n: 200, clock: 60 }, 0.5);
  await page.evaluate(() => window.__arenaTest!.viewAt(0.45));
  const placed = await record(page, { ms: 100 });
  expect(placed[0]!.c).toBe(0.45);
  isToday(placed, 'viewAt');
  const pos = await page.evaluate(() => {
    window.__arenaTest!.viewAt(null);
    const p = window.__arenaTest!.race().positions.map((x) => Math.min(1, x));
    window.__arenaTest!.setFlow('Verification');
    window.__arenaTest!.showStill(p);
    return p;
  });
  const still = (await record(page, { ms: 1500 })).slice(-1)[0]!;
  expect(still.shown.length).toBeGreaterThan(0);
  expect(todayError(still, pos), "px from today's still").toBeLessThanOrEqual(0.1);
});
test('TC-Q11: stop and a new race: the spread starts afresh; 49 names go back to today, 50 spread', async ({ page }) => {
  await full(page, { n: 200, clock: 60 }, 0.5);
  const again = async (n: number) => {
    await page.evaluate((list) => window.__arenaTest!.newRace(list), names(n));
    return racing(await record(page, { leader: 0.3 }));
  };
  isToday(await again(49), '49 names after a spread race');
  for (const n of [50, 200]) {
    const fs = await again(n);
    expect(max(fs.map((f) => Math.abs(at(f) - 0.65))), `${n} names`).toBeLessThanOrEqual(0.001);
    expect(growthBreaks(fs), `${n} names: no gap carried over`).toBe(0);
    expect(fs.map(widen).find((k) => !Number.isNaN(k)), `${n} names: the first gaps`).toBeLessThan(2);
  }
});
/** The app page has no trace: the followed runner's name tag, as a share of the stage. Its centre can be a few px off the runner. */
const keyTag = (page: Page) =>
  page.evaluate(() => {
    const tag = document.querySelector<HTMLElement>('[data-testid=name-tag].followed:not([hidden]), [data-testid=name-tag].both:not([hidden])')?.getBoundingClientRect();
    const stage = document.querySelector('[data-testid=arena-stage]')!.getBoundingClientRect();
    return tag ? (tag.left + tag.width / 2 - stage.left) / stage.width : -1;
  });
const tagNear = (page: Page, place: number) => expect.poll(async () => Math.abs((await keyTag(page)) - place), { timeout: 5_000 }).toBeLessThanOrEqual(0.05);
test('TC-Q12: "Đếm lại" keeps a found runner at 40%; "Theo dõi dẫn đầu" then gives 65% (app)', async ({ page }) => {
  await openApp(page, '?seed=1');
  await toReady(page, names(200), 60);
  await find(page, 149);
  await tagNear(page, 0.4);
  await startButton(page).click();
  await buttonNamed(page, 'restart').click();
  await flowIs(page, 'Ready');
  await expect(page.getByTestId('follow-status')).toHaveText('Đang theo dõi 150');
  await tagNear(page, 0.4);
  await startButton(page).click();
  await stateIs(page, 'RACING', 10_000);
  await tagNear(page, 0.4);
  await followLeader(page);
  await tagNear(page, 0.65);
});
