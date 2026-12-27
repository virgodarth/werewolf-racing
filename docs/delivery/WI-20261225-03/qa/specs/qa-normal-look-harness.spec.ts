// QA draft (WI-20261225-03, Part 1): the race itself on the arena test page with look=1. TC-02, TC-03, TC-04, TC-09,
// TC-Q06 to TC-Q10, TC-Q12 to TC-Q16, TC-Q18, TC-Q19, TC-Q23, TC-Q24. The paused clock steps the race, so each sampled moment repeats.
import { expect, test } from '@playwright/test';
import { sha256, captureView } from './scene-hash';
import { waitFrames } from './helpers';
import {
  PLACES, ROW_SLANT, ROW_TOLERANCE, alongRoad, canvasSize, clippedText, depthOf, frame, isScenePiece, openHarness, ranked, requests, shownTags,
  stageBox, step, textContrast, STAND_IN, STILL, type Frame,
} from './normal-look-helpers';

const W = 1280;
test.describe.configure({ timeout: 600_000 });

for (const seed of [1, 2, 3]) {
  test(`TC-02, TC-Q06: seed ${seed}: at least 190 of 200 in view at 10, 30, 50, 70 and 90%, in the engine's order`, async ({ page }) => {
    await openHarness(page, { seed, paused: true });
    let fewest = 200;
    for (const at of [10, 30, 50, 70, 90]) {
      const f = await step(page, (x) => x.state === 'RACING' && (x.leaderPct ?? 0) >= at, (x) => void (x.state === 'RACING' && (fewest = Math.min(fewest, x.shown.length))));
      const inView = f.shown.filter((s) => s.x >= 0 && s.x <= W);
      expect.soft(inView.length, `${at}%`).toBeGreaterThanOrEqual(190);
      // order along the road, read between runners at the same row and depth, where no slant can hide a swap
      const wrong: string[] = [];
      for (const a of inView) for (const b of inView)
        if (a.row === b.row && Math.abs(depthOf(a) - depthOf(b)) < 1 && f.positions[a.lane]! > f.positions[b.lane]! && a.x < b.x - 1) wrong.push(`${a.lane} behind ${b.lane}`);
      expect.soft(wrong, `${at}%`).toEqual([]);
    }
    console.log(`TC-Q06 seed ${seed}: fewest runners in view up to 90%: ${fewest}`);
  });
}

test('TC-Q07: 5 rows, at most 16 depths a row, and a runner keeps its place on the road for the whole race', async ({ page }) => {
  await openHarness(page, { paused: true });
  const first = new Map<number, { row: number; depth: number }>();
  const moved = new Set<number>();
  await step(page, (f) => (f.leaderPct ?? 0) >= 80, (f) => {
    for (const s of f.shown) {
      const was = first.get(s.lane);
      if (!was) first.set(s.lane, { row: s.row, depth: depthOf(s) });
      else if (was.row !== s.row || Math.abs(was.depth - depthOf(s)) > 2) moved.add(s.lane);
    }
  }, 500);
  expect([...moved]).toEqual([]);
  const rows = Map.groupBy(first.values(), (p) => p.row);
  expect(rows.size).toBe(5);
  for (const [row, ps] of rows) expect(new Set(ps.map((p) => Math.round(p.depth))).size, `row ${row}`).toBeLessThanOrEqual(16);
});

test('TC-Q08: the leader stays at 60 to 70% of the width to 85% of the course, then eases to 50% at the line', async ({ page }) => {
  await openHarness(page, { paused: true });
  const early: number[] = [];
  let racing = 0;
  const late: number[] = [];
  const end = await step(page, (f) => f.crossedAtMs.some((t) => t !== null), (f) => {
    if (f.state !== 'RACING') return;
    const lead = f.shown.find((s) => s.lane === ranked(f)[0]);
    if (!lead) return;
    const share = alongRoad(lead) / W;
    // the first 2 s after GO leave the start line; a lead change pans for up to 400 ms, so the check is on 95% of steps
    if (++racing > 20 && (f.leaderPct ?? 0) < 85) early.push(share);
    else if ((f.leaderPct ?? 0) >= 85) late.push(share);
  });
  const slack = ROW_TOLERANCE / W;
  expect(early.filter((x) => x >= 0.6 - slack && x <= 0.7 + slack).length / early.length).toBeGreaterThanOrEqual(0.95);
  const winner = end.shown.find((s) => s.lane === ranked(end)[0])!;
  expect(Math.abs(alongRoad(winner) / W - 0.5)).toBeLessThanOrEqual(slack + 0.02);
  expect(late.length).toBeGreaterThan(5);
  for (let i = 1; i < late.length; i++) expect(Math.abs(late[i]! - late[i - 1]!), 'eases, never jumps').toBeLessThan(0.06);
});

test('TC-Q09: a found runner stands at 40 to 60%, twice the size, and is kept after the leader has finished', async ({ page }) => {
  await openHarness(page, { paused: true, extra: '&find=60' });
  const inside: boolean[] = [];
  let lane = -1;
  let afterLeader = 0;
  let racing = 0;
  await step(page, (f) => lane >= 0 && f.crossedAtMs[lane] !== null && f.crossedAtMs[lane] !== undefined, (f) => {
    if (f.state !== 'RACING' && f.state !== 'FINISHED') return;
    if (++racing < 30 || f.followed === null) return; // found 2 s after GO, then the camera's move
    lane = f.followed;
    const me = f.shown.find((s) => s.lane === lane);
    const share = me ? alongRoad(me) / W : -1;
    inside.push(share >= 0.4 - ROW_TOLERANCE / W && share <= 0.6 + ROW_TOLERANCE / W);
    if (f.crossedAtMs.some((t) => t !== null)) afterLeader++;
    const other = f.shown.find((s) => s.lane !== lane && s.lane !== ranked(f)[0]);
    if (me && other) expect(me.scale / other.scale).toBeCloseTo(2, 1);
  });
  expect(afterLeader, 'the leader finished first').toBeGreaterThan(0);
  expect(inside.filter(Boolean).length / inside.length).toBeGreaterThanOrEqual(0.95);
});

test('TC-03: every runner is on the line when it crosses, runs on at most 15% of the width and stops', async ({ page }) => {
  await openHarness(page, { paused: true });
  const lineX = (row: number) => W / 2 - ROW_SLANT * (row - 2);
  const crossX = new Map<number, number>();
  const lastX = new Map<number, number>();
  let before: Frame | null = null;
  const early: string[] = [];
  const late: string[] = [];
  await step(page, (f) => f.crossedAtMs.some((t) => t !== null), () => {});
  // one step is one frame at 60 Hz: the runner is on the line within one frame of its crossing time
  await step(page, (f) => f.crossedAtMs.filter((t) => t !== null).length >= 30 || f.state === 'WINNER_CELEBRATION', (f) => {
    for (const s of f.shown) {
      const was = before?.shown.find((b) => b.lane === s.lane);
      const travel = was ? Math.abs(s.x - was.x) : 0;
      const off = s.x - lineX(s.row);
      if (f.crossedAtMs[s.lane] === null && off > ROW_TOLERANCE + travel) early.push(`lane ${s.lane} is ${off.toFixed(0)} px past the line before it crossed`);
      if (f.crossedAtMs[s.lane] !== null && before?.crossedAtMs[s.lane] === null) {
        crossX.set(s.lane, s.x);
        if (Math.abs(off) > ROW_TOLERANCE + travel) late.push(`lane ${s.lane} crossed ${off.toFixed(0)} px from the line`);
      }
      lastX.set(s.lane, s.x);
    }
    before = f;
  }, 17, 20_000);
  expect(early).toEqual([]);
  expect(late).toEqual([]);
  expect(crossX.size).toBeGreaterThan(5);
  await page.clock.runFor(3000);
  const a = await frame(page);
  await page.clock.runFor(500);
  const b = await frame(page);
  for (const [lane, x] of crossX) {
    const p = a.shown.find((s) => s.lane === lane);
    const q = b.shown.find((s) => s.lane === lane);
    if (!p || !q) continue;
    expect(p.x - x, `lane ${lane} runs on`).toBeLessThanOrEqual(0.15 * W);
    expect(p.x - x, `lane ${lane} runs on`).toBeGreaterThan(0);
    expect(Math.abs(q.x - p.x), `lane ${lane} has stopped`).toBeLessThanOrEqual(1);
  }
});

test('TC-04: under reduced motion no runner hops and the scene stands still; without it both move', async ({ page }) => {
  for (const reduced of [true, false]) {
    await openHarness(page, { n: 40, reduced, extra: '&hold=1' });
    await page.addStyleTag({ content: '.arena-overlay { visibility: hidden !important; }' });
    for (const place of [0.1, 0.3, 0.45, 0.7, 0.9]) {
      const a = sha256(await captureView(page, place));
      await page.waitForTimeout(1500); // the scene's own movement is the subject, so real time must pass
      const b = sha256(await captureView(page, place));
      if (reduced) expect(b, `still at ${place}`).toBe(a);
      else expect(b, `moving at ${place}`).not.toBe(a);
    }
  }
  for (const reduced of [true, false]) {
    await openHarness(page, { n: 40, reduced });
    await expect(page.getByTestId('arena-status')).toHaveText('Đang diễn ra', { timeout: 30_000 });
    const hop = await page.evaluate(async () => {
      let most = 0;
      for (let i = 0; i < 120; i++) {
        await new Promise((r) => requestAnimationFrame(r));
        for (const s of (window.__arenaTest!.trace() as { shown: { bob: number }[] }).shown) most = Math.max(most, Math.abs(s.bob));
      }
      return most;
    });
    if (reduced) expect(hop).toBe(0);
    else {
      expect(hop).toBeGreaterThan(1);
      expect(hop, '9% of the tallest figure, itself at most twice 54 px').toBeLessThanOrEqual(0.09 * 108);
    }
  }
});

test('TC-Q10: the feet and shadow stay on the road while the runner hops', async ({ page }) => {
  await openHarness(page, { n: 40, paused: true });
  await step(page, (f) => (f.leaderPct ?? 0) >= 20);
  const depths = new Map<number, number[]>();
  const hops = new Map<number, Set<number>>();
  for (let i = 0; i < 40; i++) {
    for (const s of (await frame(page)).shown) {
      depths.set(s.lane, [...(depths.get(s.lane) ?? []), depthOf(s)]);
      hops.set(s.lane, (hops.get(s.lane) ?? new Set()).add(Math.round(s.bob * 10)));
    }
    await page.clock.runFor(17);
  }
  for (const [lane, d] of depths) expect(Math.max(...d) - Math.min(...d), `lane ${lane}`).toBeLessThanOrEqual(1);
  expect([...hops.values()].filter((h) => h.size > 5).length).toBeGreaterThan(30);
});

for (const lang of ['vi', 'en'] as const) {
  test(`TC-09: five places in order, a sign every 10%, arches and bridge, and clean tags (${lang})`, async ({ page }) => {
    await openHarness(page, { lang, paused: true });
    const seen: string[] = [];
    const signs = new Set<string>();
    const landmarks = new Set<string>();
    for (let i = 0; i < 700; i++) {
      const now = await page.evaluate(() => {
        const on = (id: string) => [...document.querySelectorAll<HTMLElement>(`[data-testid=${id}]`)].some((e) => e.getClientRects().length > 0);
        return {
          place: document.querySelector('[data-testid=location-name]')?.textContent ?? '',
          signs: [...document.querySelectorAll<HTMLElement>('[data-testid=arena-overlay] *')].filter((e) => e.childElementCount === 0 && e.getClientRects().length > 0 && !e.closest('[data-testid=leader-pct]') && /^\d+%$/.test(e.textContent!.trim())).map((e) => e.textContent!.trim()),
          marks: ['arch-chip-start', 'landmark-chip', 'arch-chip-finish'].filter(on),
        };
      });
      if (now.place && seen.at(-1) !== now.place) seen.push(now.place);
      now.signs.forEach((s) => signs.add(s));
      now.marks.forEach((m) => landmarks.add(m));
      if (i % 50 === 10) {
        const f = await frame(page);
        if (f.state === 'RACING') {
          const lead = ranked(f)[0];
          const tags = await shownTags(page);
          expect(tags.every((t) => t.num === ''), 'no runner number on a tag').toBe(true);
          expect(tags.filter((t) => t.lane !== lead && (t.crown || t.tri || t.role)), 'other tags show the name only').toEqual([]);
          // the leader is followed by default: one tag with both signs and the role
          expect(tags.filter((t) => t.lane === lead).map((t) => [t.crown, t.tri, !!t.role])).toEqual([[true, true, true]]);
        }
      }
      if ((await frame(page)).state === 'WINNER_CELEBRATION') break;
      await page.clock.runFor(100);
    }
    expect(seen).toEqual([...PLACES[lang]]);
    for (const p of [10, 20, 30, 40, 50, 60, 70, 80, 90]) expect([...signs]).toContain(`${p}%`);
    expect([...landmarks].sort()).toEqual(['arch-chip-finish', 'arch-chip-start', 'landmark-chip']);
  });
}

test('TC-Q12: with a found runner, crown and role sit on the leader\'s tag, triangle and role on the found runner\'s', async ({ page }) => {
  await openHarness(page, { paused: true, extra: '&find=40' });
  const f = await step(page, (x) => (x.leaderPct ?? 0) >= 40);
  const lead = ranked(f)[0]!;
  expect(f.followed).not.toBe(lead);
  const tags = await shownTags(page);
  expect(tags.filter((t) => t.crown || t.tri || t.role).map((t) => [t.lane, t.crown, t.tri, !!t.role]).sort()).toEqual([[lead, true, false, true], [f.followed, false, true, true]].sort());
  await expect(page.getByTestId('strip-pin')).toHaveText(String(f.followed! + 1));
});

test('TC-Q13: before GO every tag is a name alone', async ({ page }) => {
  await openHarness(page, { n: 40, extra: '&hold=1' });
  await waitFrames(page, 5);
  const tags = await shownTags(page);
  expect(tags.length).toBeGreaterThan(0);
  expect(tags.filter((t) => t.num || t.crown || t.tri || t.role)).toEqual([]);
});

for (const seed of [1, 2, 3]) {
  test(`TC-Q14: seed ${seed}: the new Normal, today's Normal and Christmas give the same race`, async ({ browser, baseURL }) => {
    const logs: unknown[] = [];
    for (const o of [{ look: true }, { look: false }, { look: false, theme: 'christmas' }]) {
      const ctx = await browser.newContext({ baseURL });
      const page = await ctx.newPage();
      await openHarness(page, { ...o, seed, paused: true, extra: '&freeze=1&log=1', size: { width: 1280, height: 720 } });
      // the same steps for every look, so the call logs can be compared line for line
      for (let t = 0; t < 70_000; t += 2000) await page.clock.runFor(2000);
      const f = await frame(page);
      expect(f.places.length).toBeGreaterThan(0);
      logs.push({ places: f.places, crossed: f.crossedAtMs, log: await page.evaluate(() => window.__arenaTest!.log()) });
      await ctx.close();
    }
    expect(logs[0]).toEqual(logs[1]);
    expect(logs[0]).toEqual(logs[2]);
  });
}

test('TC-Q15: every scene piece fails: the race runs on the plain road to its end without an error', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  let blocked = 0;
  await page.route((u) => isScenePiece(u.href), (r) => (blocked++, r.fulfill({ status: 404, body: '' })));
  await openHarness(page, { n: 40, clock: 30, paused: true });
  expect(blocked, 'pieces were asked for').toBeGreaterThan(0);
  const f = await step(page, (x) => x.state === 'WINNER_CELEBRATION', undefined, 500);
  expect(f.places.length).toBe(3);
  expect(errors).toEqual([]);
});

/** Design spec "The HUD", stage px, and Brief AC-FE-08. 4 px slack: the spec's own measuring error. */
const inBox = (b: { x0: number; y0: number; x1: number; y1: number }, x0: number, y0: number, x1: number, y1: number) =>
  expect([b.x0 >= x0 - 4, b.y0 >= y0 - 4, b.x1 <= x1 + 4, b.y1 <= y1 + 4], JSON.stringify(b)).toEqual([true, true, true, true]);
for (const lang of ['vi', 'en'] as const) {
  for (const size of [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }]) {
    test(`TC-Q16: the HUD stands where the design puts it, unclipped, in the race with a found runner (${lang}, ${size.width} px)`, async ({ page }) => {
      await openHarness(page, { lang, size, paused: true, extra: '&find=40' });
      await step(page, (f) => (f.leaderPct ?? 0) >= 45);
      inBox(await stageBox(page, 'arena-status'), 330, 6, 500, 42);
      inBox(await stageBox(page, 'location-label'), 330, 6, 500, 42);
      inBox(await stageBox(page, 'follow-status'), 16, 632, 236, 648);
      inBox(await stageBox(page, 'find-input'), 16, 652, 236, 682);
      inBox(await stageBox(page, 'follow-leader'), 16, 686, 236, 716);
      expect((await stageBox(page, 'leader-pct')).y1, 'percent above the bar').toBeLessThanOrEqual(690);
      expect((await stageBox(page, 'strip-pin')).y0, 'triangle under the bar').toBeGreaterThanOrEqual(682);
      expect((await stageBox(page, 'leaderboard-list')).x0).toBeGreaterThan(900);
      expect(await clippedText(page)).toEqual([]);
      const banner = page.getByTestId('lead-banner');
      for (let i = 0; i < 300 && !(await banner.isVisible()); i++) await page.clock.runFor(100);
      if (await banner.isVisible()) {
        inBox(await stageBox(page, 'lead-banner'), 250, 622, 520, 662);
        expect(await clippedText(page)).toEqual([]);
      } else test.info().annotations.push({ type: 'not seen', description: 'no lead change after 45% on this seed' });
    });
  }
}

test('TC-Q18: text on tags, clock, Top 10 and HUD plates has a contrast of at least 4.5:1 in every place', async ({ page }) => {
  await openHarness(page, { paused: true });
  for (const at of [10, 30, 50, 70, 90]) {
    await step(page, (f) => (f.leaderPct ?? 0) >= at);
    for (const sel of ['[data-testid=name-tag]:not([hidden]) .ar-tag-name', '.ar-tag.both:not([hidden]) .ar-tag-role', '[data-testid=race-clock] [role=timer]', '[data-testid=leaderboard-row]', '[data-testid=arena-status]', '[data-testid=location-name]', '[data-testid=leader-pct]'])
      expect.soft(await textContrast(page, sel), `${sel} at ${at}%`).toBeGreaterThanOrEqual(4.5);
  }
});

test('TC-Q19: lamp and fire light changes by at most 10% (area behind the far kerb, 10 s)', async ({ page }) => {
  await openHarness(page, { n: 1, extra: '&hold=1' });
  await page.addStyleTag({ content: '.arena-overlay { visibility: hidden !important; }' });
  for (const place of [0.1, 0.3, 0.45, 0.7, 0.9]) {
    await page.evaluate((c) => window.__arenaTest!.viewAt(c), place);
    await waitFrames(page, 3);
    // mean brightness of 64 px tiles in the strip above the road at its left end (the kerb's top is at y 54 there)
    const samples: number[][] = [];
    for (let i = 0; i < 20; i++) {
      const png = await page.screenshot({ clip: { x: 0, y: 0, width: 1920, height: 80 } });
      samples.push(await page.evaluate(async (b64) => {
        const img = new Image();
        img.src = `data:image/png;base64,${b64}`;
        await img.decode();
        const g = new OffscreenCanvas(img.width, img.height).getContext('2d')!;
        g.drawImage(img, 0, 0);
        return Array.from({ length: Math.floor(img.width / 64) }, (_, t) => {
          const d = g.getImageData(t * 64, 0, 64, img.height).data;
          let sum = 0;
          for (let k = 0; k < d.length; k += 4) sum += 0.2126 * d[k]! + 0.7152 * d[k + 1]! + 0.0722 * d[k + 2]!;
          return sum / (d.length / 4);
        });
      }, png.toString('base64')));
      await page.waitForTimeout(500); // the light's own slow movement is the subject
    }
    samples[0]!.forEach((_, t) => {
      const v = samples.map((s) => s[t]!);
      expect.soft((Math.max(...v) - Math.min(...v)) / Math.max(...v, 1), `place ${place}, tile ${t}`).toBeLessThanOrEqual(0.1);
    });
  }
});

for (const [size, cap] of [[{ width: 1920, height: 1080 }, 128e6], [{ width: 812, height: 375 }, 64e6]] as const) {
  test(`TC-Q23: textures stay within ${cap / 1e6} MB with 200 runners in a ${size.width} x ${size.height} window`, async ({ page }) => {
    await openHarness(page, { size, extra: '&find=60' }); // a found runner needs the larger picture too
    await expect.poll(() => page.evaluate(() => !!window.__arenaPerf), { timeout: 120_000 }).toBe(true);
    const p = await page.evaluate(() => window.__arenaPerf as unknown as { peakTextureBytes: number; sceneryTextureBytes: number });
    console.log(`TC-Q23 ${size.width}: characters ${p.peakTextureBytes} B, scenery ${p.sceneryTextureBytes} B`);
    expect(p.peakTextureBytes + p.sceneryTextureBytes).toBeLessThanOrEqual(cap);
  });
}

test('TC-Q24: the arena test page keeps today\'s Normal unless look=1', async ({ page }) => {
  const seen = requests(page);
  await openHarness(page, { n: 6, look: false, extra: '&hold=1' });
  expect(await canvasSize(page)).toEqual([1280, 720]);
  expect(seen.filter((p) => STILL.test(p) || STAND_IN.test(p))).toEqual([]);
  await openHarness(page, { n: 6, extra: '&hold=1' });
  expect(await canvasSize(page)).toEqual([1920, 1080]);
});
