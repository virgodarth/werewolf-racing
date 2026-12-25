// WI-20261225-03: Normal's look, on. The cases that expect the Normal of the records on `main` open with lookOff()
// (app-helpers.ts) or without look=1 on the arena page; everything about the look itself is here, by part: stills, canvas, race.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { app, evidence, flowIs, names, openApp, raceToPodium, startButton, toReady } from './app-helpers';
import { sha256 } from './scene-hash';
import { waitFrames } from './helpers';

const ROLES = (JSON.parse(readFileSync('docs/discovery/werewolf-chase/role-roster-195.json', 'utf8')) as { roles: { id: string }[] }).roles.map((r) => r.id);
const LOOK_ART = /\/art\/themes\/normal\/(stand-in\/)?([VWIN]\d{3})\.webp$/;
const theme = (page: Page) => page.locator('#setup-theme');
const root = (page: Page) => page.getByTestId('arena-root');
const artReady = (page: Page, id = 'normal') => expect(app(page)).toHaveAttribute('data-strips-ready', id, { timeout: 60_000 });
const canvas = (page: Page) => page.locator('[data-testid=arena-stage] canvas');
/** `shown` is 0 x 0 while Setup hides the race, so Setup's checks leave it out. */
const canvasNow = (page: Page) => canvas(page).evaluate((c: HTMLCanvasElement) => ({ size: [c.width, c.height], shown: [c.offsetWidth, c.offsetHeight], sampling: getComputedStyle(c).imageRendering }));
const SHARP = { size: [1920, 1080], shown: [1280, 720], sampling: 'auto' };
const SMALL = { size: [1280, 720], shown: [1280, 720], sampling: 'auto' };
const onSetup = ({ size, sampling }: typeof SHARP) => ({ size, sampling });
const HARD = { size: [1280, 720], shown: [1280, 720], sampling: 'pixelated' };

function requests(page: Page): string[] {
  const seen: string[] = [];
  page.on('request', (r) => seen.push(new URL(r.url()).pathname));
  return seen;
}
async function openNormal(page: Page, query = '?seed=7'): Promise<void> {
  await openApp(page, { query });
  await theme(page).selectOption('normal');
  await artReady(page);
}
async function harness(page: Page, query: string): Promise<void> {
  await page.goto(`arena.html?seed=3&clock=60&lang=vi&look=1&${query}`);
  await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
}

test.describe('stills (AC-FE-02)', () => {
  test('stills: one picture a role, no strip; in the race, the find list and the podium', async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize({ width: 1920, height: 1080 });
    await openApp(page, { query: '?seed=7' });
    await artReady(page, 'christmas');
    const seen = requests(page);
    await theme(page).selectOption('normal');
    await artReady(page);
    const art = seen.map((p) => LOOK_ART.exec(p)?.[2]).filter((x) => !!x);
    expect([...new Set(art)].sort()).toEqual([...ROLES].sort());
    expect(seen.filter((p) => p.includes('/art/sprites/'))).toEqual([]);
    await toReady(page, names(200), 30);
    await expect(root(page)).toHaveAttribute('data-held', 'false', { timeout: 30_000 });
    await evidence(page, 'race-start-line-success');
    await page.getByTestId('find-input').fill('Người chạy 001');
    const sprite = page.getByTestId('find-result').first().locator('.ar-find-sprite');
    await expect(sprite).toHaveCSS('background-image', /art\/themes\/normal\/(stand-in\/)?[VWIN]\d{3}\.webp/);
    await expect(sprite).toHaveCSS('background-size', 'contain'); // the whole still, not the first of 8 frames
    await evidence(page, 'find-list-success');
    await page.getByTestId('find-input').fill('');
    await startButton(page).click();
    await flowIs(page, 'Racing', 15_000);
    await page.waitForTimeout(8_000);
    await evidence(page, 'race-success');
    await expect(root(page)).toHaveAttribute('data-pop-in', '0');
    await flowIs(page, 'Podium', 60_000);
    const pose = page.getByTestId('victory-pose');
    await expect(pose).toHaveAttribute('data-source', 'role');
    const frame = () => pose.evaluate((c: HTMLCanvasElement) => c.toDataURL());
    const first = await frame();
    await expect.poll(async () => (await frame()) !== first).toBe(true); // it moves
    await evidence(page, 'podium-success');
  });

  test('stills: the start line stays empty until every dealt still is ready', async ({ page }) => {
    let release = () => {};
    const gate = new Promise<void>((ok) => (release = ok));
    await page.route(LOOK_ART, async (r) => {
      await gate;
      await r.continue();
    });
    await openApp(page, { query: '?seed=7' });
    await theme(page).selectOption('normal');
    await toReady(page, names(12), 30);
    await expect(root(page)).toHaveAttribute('data-held', 'true');
    await evidence(page, 'race-loading');
    release();
    await expect(root(page)).toHaveAttribute('data-held', 'false', { timeout: 30_000 });
    await expect(root(page)).toHaveAttribute('data-pop-in', '0');
  });

  test('stills: a failed still shows the stand-in; when that fails too, the placeholder in the race, the find list and the podium', async ({ page }) => {
    test.setTimeout(120_000);
    await page.route('**/art/themes/normal/index.json', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(ROLES) }));
    await page.route(/\/art\/themes\/normal\/[VWIN]\d{3}\.webp$/, (r) => r.fulfill({ status: 404, body: '' }));
    const seen = requests(page);
    await openNormal(page);
    expect(new Set(seen.filter((p) => p.includes('/stand-in/'))).size).toBe(ROLES.length);
    await page.route('**/art/themes/normal/stand-in/*.webp', (r) => r.fulfill({ status: 404, body: '' }));
    await openNormal(page);
    await toReady(page, names(3), 30);
    await expect(root(page)).toHaveAttribute('data-held', 'false', { timeout: 30_000 });
    await page.getByTestId('find-input').fill('Người chạy 002');
    await expect(page.getByTestId('find-result').first().locator('.ar-find-sprite')).toHaveCSS('background-image', /art\/fallback\/PLACEHOLDER\/idle\.webp/);
    await evidence(page, 'find-list-error');
    await page.getByTestId('find-input').fill('');
    await raceToPodium(page);
    await expect(page.getByTestId('victory-pose')).toHaveAttribute('data-source', 'placeholder');
    await evidence(page, 'podium-error');
  });

  for (const [id, today] of [['christmas', '2026-12-20'], ['newyear', '2027-01-10']] as const) {
    test(`stills: under ${id} a missing file gives the sprite from art/sprites, never a still or a stand-in`, async ({ page }) => {
      await page.route(`**/art/themes/${id}/index.json`, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '["V001"]' }));
      await page.route(`**/art/themes/${id}/V001/*.webp`, (r) => r.fulfill({ status: 404, body: '' }));
      const seen = requests(page);
      await openApp(page, { today });
      await artReady(page, id);
      expect(seen).toContainEqual(expect.stringMatching(/\/art\/sprites\/V001\/run\.webp$/));
      expect(seen.filter((p) => p.includes('/art/themes/normal/'))).toEqual([]);
    });
  }

  test('stills: runners hop while their feet and shadow stay on the road; under reduced motion nobody hops', async ({ page }) => {
    for (const reduced of [false, true]) {
      await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
      await harness(page, 'n=40');
      await expect(page.getByTestId('arena-status')).toHaveText('Đang diễn ra', { timeout: 30_000 });
      const { most, feet } = await page.evaluate(async () => {
        let most = 0;
        const feet = new Map<number, Set<number>>();
        for (let i = 0; i < 90; i++) {
          await new Promise((r) => requestAnimationFrame(r));
          for (const s of (window.__arenaTest!.trace() as { shown: { lane: number; bob: number; footY: number }[] }).shown) {
            most = Math.max(most, s.bob);
            feet.set(s.lane, (feet.get(s.lane) ?? new Set()).add(s.footY));
          }
        }
        return { most, feet: [...feet.values()].map((s) => s.size) };
      });
      expect(Math.max(...feet), 'one foot height a lane').toBe(1);
      if (reduced) expect(most).toBe(0);
      else expect(most).toBeGreaterThan(3), expect(most).toBeLessThanOrEqual(0.09 * 54 + 1e-6);
    }
  });

  for (const [width, height, cap] of [[1920, 1080, 128e6], [812, 375, 64e6]] as const) {
    test(`stills: peak textures with 200 runners and a found one at ${width} x ${height} stay within ${cap / 1e6} MB (NFR-184)`, async ({ page }) => {
      test.setTimeout(150_000);
      await page.setViewportSize({ width, height });
      await harness(page, 'n=200&find=60');
      await page.waitForFunction(() => window.__arenaPerf, null, { timeout: 120_000 });
      const stats = (await page.evaluate(() => window.__arenaTest!.stats())) as { peakTextureBytes: number; popInFrames: number; residentStrips: number };
      console.log(`NFR-184 at ${width} x ${height}: peak ${(stats.peakTextureBytes / 1e6).toFixed(1)} MB, ${stats.residentStrips} stills resident`);
      expect(stats.peakTextureBytes).toBeGreaterThan(5e6);
      expect(stats.peakTextureBytes).toBeLessThanOrEqual(cap);
      expect(stats.popInFrames).toBe(0);
    });
  }
});

test.describe('canvas (AC-FE-03, DRV-03)', () => {
  /** The filter the newest texture ended with, by a wrapped texParameteri: LINEAR 9729, NEAREST 9728. */
  const watchFilters = (page: Page) =>
    page.addInitScript(() => {
      const w = window as unknown as { __mag: number[] };
      w.__mag = [];
      for (const proto of [WebGLRenderingContext.prototype, WebGL2RenderingContext.prototype]) {
        const real = proto.texParameteri;
        proto.texParameteri = function (this: WebGLRenderingContext, t: number, name: number, v: number) {
          if (name === 0x2800) w.__mag.push(v);
          return real.call(this, t, name, v);
        } as typeof real;
      }
    });
  const lastFilter = (page: Page) => page.evaluate(() => (window as unknown as { __mag: number[] }).__mag.at(-1));

  test('canvas: 1920 x 1080 and smooth with stills, 1280 x 720 with hard edges without; the pick on Setup changes it both ways', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await watchFilters(page);
    await openApp(page, { query: '?seed=7' });
    await artReady(page, 'christmas');
    expect(onSetup(await canvasNow(page))).toEqual(onSetup(HARD));
    for (const [id, want, filter] of [['normal', SHARP, 9729], ['christmas', HARD, 9728], ['normal', SHARP, 9729]] as const) {
      await theme(page).selectOption(id);
      await artReady(page, id);
      await toReady(page, names(40), 30);
      await expect(root(page)).toHaveAttribute('data-held', 'false', { timeout: 30_000 });
      expect(await canvasNow(page), id).toEqual(want);
      expect(await lastFilter(page), id).toBe(filter);
      await page.getByRole('button', { name: /^(Cuộc đua mới|New race|.*Giáng Sinh mới)$/ }).click();
      await flowIs(page, /Rules|Assembly/, 10_000);
      if ((await app(page).getAttribute('data-flow')) === 'Rules') await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).click();
    }
    await openNormal(page, '?seed=7&parts=-look');
    expect(onSetup(await canvasNow(page))).toEqual(onSetup(HARD));
  });

  test('canvas: Christmas after Normal is pixel for pixel Christmas on its own', async ({ browser, baseURL }) => {
    const shot = async (viaNormal: boolean) => {
      const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, reducedMotion: 'reduce', baseURL });
      const page = await ctx.newPage();
      await openApp(page, { query: '?seed=7' });
      if (viaNormal) {
        await theme(page).selectOption('normal');
        await artReady(page);
        await theme(page).selectOption('christmas');
      }
      await artReady(page, 'christmas');
      await toReady(page, names(40), 30);
      await expect(root(page)).toHaveAttribute('data-held', 'false', { timeout: 30_000 });
      await page.evaluate(() => document.fonts.ready.then(() => (document.activeElement as HTMLElement | null)?.blur()));
      await waitFrames(page, 5);
      const h = sha256(await page.screenshot({ animations: 'disabled', caret: 'hide' }));
      await ctx.close();
      return h;
    };
    expect(await shot(true)).toBe(await shot(false));
  });

  for (const [width, want] of [[900, SHARP], [899, SMALL], [812, SMALL]] as const)
    test(`canvas: a ${width} px wide window draws the race at ${want.size.join(' x ')}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 506 });
      await openNormal(page);
      expect(onSetup(await canvasNow(page))).toEqual(onSetup(want));
    });

  test('canvas: crossing 900 px of window width takes effect at the next race, not during one (ruling G-08)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await openNormal(page);
    await toReady(page, names(6), 30);
    await startButton(page).click();
    await flowIs(page, 'Racing', 15_000);
    await page.setViewportSize({ width: 800, height: 450 });
    await waitFrames(page, 10);
    expect(await canvasNow(page)).toEqual(SHARP);
    await flowIs(page, 'Podium', 60_000);
    await page.getByRole('button', { name: /^(Đua lại|Race again)$/ }).click();
    await flowIs(page, 'Ready', 10_000);
    await expect.poll(() => canvasNow(page)).toEqual(SMALL);
    await expect(root(page)).toHaveAttribute('data-held', 'false', { timeout: 30_000 });
  });
});

interface Shown { lane: number; anim: string; x: number; row: number; bob: number; scale: number; footY: number }
interface Look { shown: Shown[]; followed: number | null; leaderPos: number; rings: { kind: 'leader' | 'followed'; x: number; y: number }[]; tags: { lane: number; x: number; y: number; w: number; h: number; hidden: boolean; kind: string; role: boolean }[] }
interface Race { state: string; positions: number[]; crossedAtMs: (number | null)[]; places: { place: number; lane: number; method: string }[] }
/** One frame of the arena page: what it drew, and the race it drew. */
const now = (page: Page) => page.evaluate(() => ({ t: window.__arenaTest!.trace(), r: window.__arenaTest!.race() })) as Promise<{ t: Look; r: Race }>;
/** The arena page on Playwright's clock, so each sampled moment is the same on every run. */
async function paused(page: Page, query: string): Promise<void> {
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await harness(page, query);
}
async function until(page: Page, done: (f: { t: Look; r: Race }) => boolean, ms = 100): Promise<{ t: Look; r: Race }> {
  for (let t = 0; t < 80_000; t += ms) {
    const f = await now(page);
    if (done(f)) return f;
    await page.clock.runFor(ms);
  }
  throw new Error('the awaited moment never came');
}
const best = (r: Race) => r.positions.map((_, l) => l).sort((a, b) => (r.crossedAtMs[a] ?? Infinity) - (r.crossedAtMs[b] ?? Infinity) || r.positions[b]! - r.positions[a]! || a - b);
const shownTags = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-testid=name-tag]:not([hidden])')].map((t) => {
      const text = (q: string) => (t.querySelector(q)!.getClientRects().length ? t.querySelector(q)!.textContent! : '');
      const icon = (k: string) => t.querySelector(`[data-icon=${k}]`)!.getClientRects().length > 0;
      return { lane: Number(t.dataset.lane), name: text('.ar-tag-name'), num: text('.ar-tag-num'), role: text('.ar-tag-role'), crown: icon('crown'), triangle: icon('triangle') };
    }),
  );

test.describe('race on the road (AC-FE-06)', () => {
  test.beforeEach(({}, info) => info.setTimeout(180_000));

  test('race: 200 runners on the slanted road, lower feet in front; the leader at 60 to 70% with a golden ring; names only, crown, triangle and role on the leader', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await paused(page, 'n=200');
    expect((await now(page)).t.rings).toEqual([]); // none before GO
    for (const t of await shownTags(page)) expect([t.num, t.role, t.crown, t.triangle], 'before GO a name alone').toEqual(['', '', false, false]);
    for (const at of [0.1, 0.45, 0.8]) {
      const { t, r } = await until(page, (f) => f.t.leaderPos >= at);
      const lead = best(r)[0]!;
      const feet = t.shown.map((s) => s.footY);
      expect(feet, 'painted back to front').toEqual([...feet].sort((a, b) => a - b));
      const me = t.shown.find((s) => s.lane === lead)!;
      const along = (me.x + 45 * (me.row - 2)) / 1280; // half a row of slant is left, 1.8% of the width
      expect(along).toBeGreaterThan(0.6 - 0.018);
      expect(along).toBeLessThan(0.7 + 0.018);
      expect(t.rings).toEqual([{ kind: 'leader', x: me.x, y: me.footY }]);
      const tags = await shownTags(page);
      expect(tags.length).toBeGreaterThan(10);
      for (const tag of tags) {
        expect([tag.num, tag.crown, tag.triangle, tag.role !== '']).toEqual(tag.lane === lead ? ['', true, true, true] : ['', false, false, false]);
        const placed = t.tags.find((x) => x.lane === tag.lane)!;
        const s = t.shown.find((x) => x.lane === tag.lane)!;
        expect(Math.abs(placed.x + placed.w / 2 - s.x), 'the tag is over its runner').toBeLessThanOrEqual(1);
      }
    }
  });

  test('race: a found runner is twice the size at 40 to 60% with a white ring, triangle and role; the leader keeps its ring and crown; the bar shows both', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await paused(page, 'n=200&find=60');
    const { t, r } = await until(page, (f) => f.t.leaderPos >= 0.3);
    const lead = best(r)[0]!;
    const found = t.followed!;
    expect(found).not.toBe(lead);
    const me = t.shown.find((s) => s.lane === found)!;
    expect(me.scale).toBe(1);
    expect(t.shown.filter((s) => s.scale === 1)).toHaveLength(1);
    expect(Math.abs((me.x + 45 * (me.row - 2)) / 1280 - 0.5)).toBeLessThanOrEqual(0.1);
    expect(t.rings).toContainEqual({ kind: 'followed', x: me.x, y: me.footY });
    const leader = t.shown.find((s) => s.lane === lead);
    expect(t.rings.filter((x) => x.kind === 'leader')).toEqual(leader ? [{ kind: 'leader', x: leader.x, y: leader.footY }] : []);
    for (const tag of await shownTags(page)) expect([tag.num, tag.crown, tag.triangle, tag.role !== '']).toEqual(['', tag.lane === lead, tag.lane === found, tag.lane === lead || tag.lane === found]);
    await expect(page.getByTestId('strip-pin')).toHaveText(String(found + 1));
    await expect(page.getByTestId('leader-pct')).toContainText('%');
  });

  test('race: every runner is on the finish line when it crosses, and has stopped within 15% of the width', async ({ page }) => {
    await paused(page, 'n=60');
    await until(page, (f) => f.t.leaderPos >= 0.99);
    const last = new Map<number, number>();
    const crossed = new Map<number, number>();
    for (let i = 0; i < 400 && crossed.size < 20; i++) {
      const { t, r } = await now(page);
      for (const s of t.shown) {
        // the line in this runner's row once the camera holds, to half a row of slant
        const line = 640 - 45 * (s.row - 2);
        if (r.crossedAtMs[s.lane] === null) expect(s.x, `lane ${s.lane} before it crossed`).toBeLessThan(line + 22.5 + 12);
        else if (!crossed.has(s.lane)) {
          crossed.set(s.lane, s.x);
          expect(Math.abs(s.x - line), `lane ${s.lane} at its crossing`).toBeLessThanOrEqual(22.5 + 2 * Math.abs(s.x - (last.get(s.lane) ?? s.x)) + 12);
        }
        last.set(s.lane, s.x);
      }
      await page.clock.runFor(17);
    }
    expect(crossed.size).toBeGreaterThan(3);
    await page.clock.runFor(4_000);
    const a = (await now(page)).t.shown;
    await page.clock.runFor(300);
    const b = (await now(page)).t.shown;
    for (const [lane, x] of crossed) {
      const [p, q] = [a, b].map((f) => f.find((s) => s.lane === lane));
      if (!p || !q) continue;
      expect(p.x - x).toBeLessThanOrEqual(0.15 * 1280);
      expect(Math.abs(q.x - p.x)).toBeLessThan(1);
    }
  });

  test('race: places, winner and every engine call are the same as under Christmas on the same seed (BR-70)', async ({ browser, baseURL }) => {
    const run = async (query: string) => {
      const ctx = await browser.newContext({ baseURL });
      const page = await ctx.newPage();
      await paused(page, `n=60&freeze=1&log=1&${query}`);
      for (let t = 0; t < 70_000; t += 2000) await page.clock.runFor(2000);
      const { r } = await now(page);
      const log = await page.evaluate(() => window.__arenaTest!.log());
      await ctx.close();
      return { places: r.places, crossed: r.crossedAtMs, log };
    };
    const look = await run('theme=normal');
    expect(look.places).toHaveLength(3);
    expect(look).toEqual(await run('theme=christmas'));
  });
});
