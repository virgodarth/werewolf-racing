// WI-20261225-03: Normal's look, on. The cases that expect the Normal of the records on `main` open with lookOff()
// (app-helpers.ts) or without look=1 on the arena page; everything about the look itself is here, by part: stills, canvas, race, scene, hud, off.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { app, evidence, flowIs, LONG_NAME, names, openApp, raceToPodium, setLang, startButton, toReady } from './app-helpers';
import { captureView, sha256 } from './scene-hash';
import { routeScene, SCENE_FILE } from './scene-fixture';
import { waitFrames } from './helpers';

const ROLES = (JSON.parse(readFileSync('docs/discovery/werewolf-chase/role-roster-195.json', 'utf8')) as { roles: { id: string }[] }).roles.map((r) => r.id);
const LOOK_ART = /\/art\/themes\/normal\/(stand-in\/)?([VWIN]\d{3})(\/[\w-]+)?\.webp$/;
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
    await expect(sprite).toHaveCSS('background-image', /art\/themes\/normal\/(stand-in\/)?[VWIN]\d{3}(\/idle)?\.webp/);
    await expect(sprite).toHaveCSS('background-size', 'auto 100%'); // one whole 256 px cell, not a frame of 128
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
    await page.route(/\/art\/themes\/normal\/[VWIN]\d{3}\/[\w-]+\.webp$/, (r) => r.fulfill({ status: 404, body: '' }));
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
          for (const s of (window.__arenaTest!.trace() as { shown: { lane: number; x: number; bob: number; footY: number }[] }).shown) {
            most = Math.max(most, s.bob);
            feet.set(s.lane, (feet.get(s.lane) ?? new Set()).add(Math.round((s.footY - 0.1 * s.x) * 100)));
          }
        }
        return { most, feet: [...feet.values()].map((s) => s.size) };
      });
      expect(Math.max(...feet), 'one height on the road a lane, with its slope taken away').toBe(1);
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
interface Look { shown: Shown[]; followed: number | null; leaderPos: number; rings: { kind: 'leader' | 'followed'; x: number; y: number; front?: boolean }[]; tags: { lane: number; x: number; y: number; w: number; h: number; hidden: boolean; kind: string; role: boolean }[] }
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
      // Virgo, 2026-12-26: "Top 10 only"; one that has no room hides
      expect(tags.length).toBeGreaterThan(4);
      expect(tags.filter((x) => !best(r).slice(0, 10).includes(x.lane))).toEqual([]);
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
    expect(t.rings).toContainEqual({ kind: 'followed', x: me.x, y: me.footY, front: true });
    const leader = t.shown.find((s) => s.lane === lead);
    expect(t.rings.filter((x) => x.kind === 'leader')).toEqual(leader ? [{ kind: 'leader', x: leader.x, y: leader.footY }] : []);
    for (const tag of await shownTags(page)) expect([tag.num, tag.crown, tag.triangle, tag.role !== '']).toEqual(['', tag.lane === lead, tag.lane === found, tag.lane === lead || tag.lane === found]);
    await expect(page.getByTestId('strip-pin')).toHaveText(String(found + 1));
    await expect(page.getByTestId('leader-pct')).toContainText('%');
    // Virgo, 2026-12-26: "Yes, always in front": painted last, its ring over the others too, and no other tag on it
    expect(t.shown.at(-1)!.lane).toBe(found);
    const others = t.shown.slice(0, -1).map((x) => x.footY);
    expect(others, 'the rest keep their order').toEqual([...others].sort((x, y) => x - y));
    expect(t.rings.find((x) => x.kind === 'followed')!.front).toBe(true);
    const placed = t.tags.filter((x) => !x.hidden);
    expect(placed.filter((x) => x.lane !== found && !best(r).slice(0, 10).includes(x.lane)).map((x) => x.lane), 'Top 10 and the found runner').toEqual([]);
    const body = [me.x - 35, me.footY - 108, me.x + 35, me.footY] as const;
    expect(placed.filter((x) => x.lane !== found && x.x < body[2] && body[0] < x.x + x.w && x.y < body[3] && body[1] < x.y + x.h)).toEqual([]);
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

/** The picture's pixels, read in the page. */
const pixels = <T>(page: Page, png: Buffer, read: (d: { w: number; h: number; data: Uint8ClampedArray }) => T): Promise<T> =>
  page.evaluate(
    async ([b64, fn]) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const g = new OffscreenCanvas(img.width, img.height).getContext('2d')!;
      g.drawImage(img, 0, 0);
      return (new Function(`return (${fn})`)() as (d: unknown) => unknown)({ w: img.width, h: img.height, data: g.getImageData(0, 0, img.width, img.height).data });
    },
    [png.toString('base64'), read.toString()] as const,
  ) as Promise<T>;

test.describe('scene (AC-FE-07)', () => {
  test.beforeEach(({}, info) => info.setTimeout(180_000));
  const HIDE_HUD = '.arena-overlay { visibility: hidden !important; }';
  const scene = async (page: Page) => ((await now(page)).t as unknown as { scene: { loaded: string[]; joins: { piece: string; x: number }[] } }).scene;
  /** `tick`: on the paused clock no frame runs by itself, so each look runs one. */
  const allLoaded = (page: Page, count = 16, tick = false) =>
    expect.poll(async () => {
      if (tick) await page.clock.runFor(20);
      return (await scene(page)).loaded.length;
    }, { timeout: 15_000 }).toBe(count);

  test('scene: five places in order, signs at 10 to 40 and 60 to 90%, start, 50% and finish; no sign lies over a runner', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await routeScene(page);
    await paused(page, 'n=200');
    await allLoaded(page, 16, true);
    const places: string[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < 260; i++) {
      const at = await page.evaluate(() => {
        const stage = document.querySelector('[data-testid=arena-stage]')!.getBoundingClientRect();
        const k = 1280 / stage.width;
        const plates = [...document.querySelectorAll<HTMLElement>('.ar-marker:not([hidden]), .ar-arch-chip:not([hidden])')].map((e) => ({ e, r: e.getBoundingClientRect() })).filter(({ r }) => r.width > 0);
        const figures = (window.__arenaTest!.trace() as { shown: { x: number; footY: number; scale: number }[] }).shown;
        return {
          place: document.querySelector('[data-testid=location-name]')!.textContent!,
          texts: plates.map(({ e }) => e.textContent!),
          over: plates.flatMap(({ e, r }) => figures.filter((f) => (r.left - stage.left) * k < f.x + 17 * f.scale * 2 && (r.right - stage.left) * k > f.x - 17 * f.scale * 2 && (r.top - stage.top) * k < f.footY && (r.bottom - stage.top) * k > f.footY - 54 * f.scale * 2).map(() => e.textContent!)),
        };
      });
      if (places.at(-1) !== at.place && at.place) places.push(at.place);
      at.texts.forEach((t) => seen.add(t));
      expect(at.over, 'a sign over a runner').toEqual([]);
      if ((await now(page)).r.state === 'WINNER_CELEBRATION') break;
      await page.clock.runFor(250);
    }
    expect(places).toEqual(['Quảng trường làng', 'Cánh đồng lúa', 'Bờ sông', 'Rừng tre', 'Lễ hội đèn lồng']);
    expect([...seen].sort()).toEqual(['10%', '20%', '30%', '40%', '50%', '60%', '70%', '80%', '90%', 'XUẤT PHÁT', 'ĐÍCH'].sort());
  });

  test('scene: on screen no join between two copies stands out, and nothing in front reaches over the near kerb', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await routeScene(page);
    await harness(page, 'n=1&hold=1');
    await allLoaded(page);
    await page.addStyleTag({ content: HIDE_HUD });
    for (const at of [0.1, 0.3, 0.45, 0.7, 0.9]) {
      const png = await captureView(page, at);
      const joins = [...new Set((await scene(page)).joins.filter((j) => /^(road|s\d-far)$/.test(j.piece)).map((j) => Math.round(j.x * 1.5)))];
      expect(joins.length).toBeGreaterThan(2);
      const { steps, magenta } = await pixels(page, png, ({ w, h, data }) => {
        const lum = (x: number, y: number) => data[(y * w + x) * 4]! + data[(y * w + x) * 4 + 1]! + data[(y * w + x) * 4 + 2]!;
        const steps: number[] = [0];
        for (let x = 1; x < w; x++) {
          let sum = 0;
          for (let y = 0; y < h * 0.7; y += 2) sum += Math.abs(lum(x, y) - lum(x - 1, y));
          steps.push(sum);
        }
        let magenta = 0;
        for (let x = 0; x < w; x += 3) for (let y = 0; y < 555 * 1.5 + 0.1 * x; y += 3) if (data[(y * w + x) * 4]! > 180 && data[(y * w + x) * 4 + 1]! < 60 && data[(y * w + x) * 4 + 2]! > 180) magenta++;
        return { steps, magenta };
      });
      expect(magenta, 'px of the front piece over the road').toBe(0);
      const near = (x: number) => joins.some((j) => Math.abs(j - x) <= 2);
      const inside = steps.filter((_, x) => x > 2 && !near(x));
      const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
      const worst = mean(joins.filter((j) => j > 2 && j < 1917).map((j) => Math.max(steps[j - 1]!, steps[j]!, steps[j + 1]!)));
      console.log(`AC-FE-07 at ${at}: step across a join ${worst.toFixed(0)}, inside ${mean(inside).toFixed(0)}`);
      expect(worst, `at ${at}`).toBeLessThanOrEqual(1.5 * mean(inside));
    }
  });

  test('scene: light varies by at most 10% and fog drifts; under reduced motion everything stands still', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await routeScene(page);
    await harness(page, 'n=1&hold=1');
    await allLoaded(page);
    await page.addStyleTag({ content: HIDE_HUD });
    for (const at of [0.1, 0.7]) {
      const tiles: number[][] = [];
      for (let i = 0; i < 14; i++) {
        tiles.push(await pixels(page, await captureView(page, at), ({ w, data }) => Array.from({ length: Math.floor(w / 64) }, (_, t) => {
          let sum = 0;
          for (let y = 0; y < 80; y++) for (let x = t * 64; x < t * 64 + 64; x++) sum += 0.2126 * data[(y * w + x) * 4]! + 0.7152 * data[(y * w + x) * 4 + 1]! + 0.0722 * data[(y * w + x) * 4 + 2]!;
          return sum / 5120;
        })));
        await page.waitForTimeout(500);
      }
      const change = tiles[0]!.map((_, t) => tiles.map((x) => x[t]!)).map((v) => (Math.max(...v) - Math.min(...v)) / Math.max(...v, 1));
      console.log(`AC-FE-07 at ${at}: light changes by at most ${(100 * Math.max(...change)).toFixed(1)}%`);
      expect(Math.max(...change)).toBeLessThanOrEqual(0.1);
      expect(Math.max(...change)).toBeGreaterThan(0);
    }
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await waitFrames(page, 5);
    for (const at of [0.1, 0.7]) {
      const a = sha256(await captureView(page, at));
      await page.waitForTimeout(1500);
      expect(sha256(await captureView(page, at)), `still at ${at}`).toBe(a);
    }
  });

  test('scene: with no piece the race runs on the plain road to its end, with one console line and no message; one missing piece leaves the rest', async ({ page }) => {
    const warned: string[] = [];
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'warning' && m.text().includes('scene pieces') && warned.push(m.text()));
    page.on('pageerror', (e) => errors.push(String(e)));
    await routeScene(page, () => false);
    await paused(page, 'n=40&clock=30');
    await until(page, (f) => f.r.state === 'WINNER_CELEBRATION', 500);
    expect((await now(page)).r.places).toHaveLength(3);
    expect([warned.length, errors]).toEqual([1, []]);
    expect((await scene(page)).loaded).toEqual([]);
    await page.unroute(SCENE_FILE);
    await routeScene(page, (p) => p !== 'road');
    await harness(page, 'n=1&hold=1');
    await allLoaded(page, 15, true);
    expect(warned.at(-1)).toMatch(/there: road$/);
  });
});

test.describe('hud (AC-FE-08)', () => {
  test.beforeEach(({}, info) => info.setTimeout(180_000));
  const SIZES = [{ width: 1920, height: 1080 }, { width: 1280, height: 720 }] as const;
  type B = [number, number, number, number];
  /** The visible box of an element in stage px, or null. */
  const boxOf = (page: Page, selector: string) =>
    page.locator(selector).first().evaluate((e): B => {
      const s = document.querySelector('[data-testid=arena-stage]')!.getBoundingClientRect();
      const r = e.getBoundingClientRect();
      const k = 1280 / s.width;
      return [(r.left - s.left) * k, (r.top - s.top) * k, (r.right - s.left) * k, (r.bottom - s.top) * k];
    });
  const within = (what: string, b: B, x0: number, y0: number, x1: number, y1: number) => expect([b[0] >= x0 - 2, b[1] >= y0 - 2, b[2] <= x1 + 2, b[3] <= y1 + 2], `${what} ${b.map(Math.round)}`).toEqual([true, true, true, true]);
  /** Race text that is cut (the grown clock's line box is taller than its plate, its digits are not) or leaves the stage, and text under 4.5:1 on its own plate (a see-through plate counted over white and over black). */
  const badText = (page: Page) =>
    page.evaluate(() => {
      const stage = document.querySelector('[data-testid=arena-stage]')!.getBoundingClientRect();
      const g = new OffscreenCanvas(1, 1).getContext('2d', { willReadFrequently: true })!;
      const rgba = (c: string) => {
        g.clearRect(0, 0, 1, 1);
        g.fillStyle = c;
        g.fillRect(0, 0, 1, 1);
        const d = g.getImageData(0, 0, 1, 1).data;
        return [d[0]!, d[1]!, d[2]!, d[3]! / 255] as const;
      };
      const lum = (c: readonly number[]) => {
        const f = (v: number) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
        return 0.2126 * f(c[0]!) + 0.7152 * f(c[1]!) + 0.0722 * f(c[2]!);
      };
      const over = (top: readonly number[], under: readonly number[]) => [0, 1, 2].map((i) => top[i]! * top[3]! + under[i]! * (1 - top[3]!));
      const bad: string[] = [];
      for (const e of document.querySelectorAll<HTMLElement>('[data-testid=arena-overlay] *, .race-actions *, .stretch-panel *, .winner-card *')) {
        const text = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent!.trim()).join('');
        const cs = getComputedStyle(e);
        if (!text || !e.getClientRects().length || cs.visibility === 'hidden' || e.closest('.ar-sr-only, .sr-only, .ar-tag-probe, .quiet, .empty, [aria-disabled=true]')) continue;
        const r = e.getBoundingClientRect();
        if (cs.display !== 'inline' && (e.scrollWidth > e.clientWidth + 1 || (e.scrollHeight > e.clientHeight + 1 && !e.matches('.stretch-clock')))) bad.push(`cut: ${text}`);
        if (r.left < stage.left - 1 || r.right > stage.right + 1 || r.top < stage.top - 1 || r.bottom > stage.bottom + 1) bad.push(`outside: ${text}`);
        let plate: Element | null = e;
        while (plate && rgba(getComputedStyle(plate).backgroundColor)[3] < 0.5) plate = plate.parentElement;
        const bg = plate ? rgba(getComputedStyle(plate).backgroundColor) : ([0, 0, 0, 0] as const);
        for (const under of [[0, 0, 0], [255, 255, 255]]) {
          const [a, b] = [lum(rgba(cs.color)), lum(over(bg, under))];
          const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
          if (ratio < 4.5) bad.push(`${ratio.toFixed(2)}:1: ${text}`);
        }
      }
      return [...new Set(bad)];
    });

  for (const lang of ['vi', 'en'] as const)
    for (const size of SIZES)
      test(`hud: a found runner, every part at the design's place, no text cut, 4.5:1 or more (${lang}, ${size.width} px)`, async ({ page }) => {
        await page.setViewportSize(size);
        await page.clock.install({ time: 0 });
        await page.clock.pauseAt(1000);
        await page.goto(`arena.html?look=1&seed=3&clock=60&lang=${lang}&find=40&names=${encodeURIComponent(Array.from({ length: 120 }, (_, i) => (i % 2 ? LONG_NAME : `Người chạy ${i + 1}`)).join('|'))}`);
        await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
        await until(page, (f) => f.t.leaderPos >= 0.45);
        within('title', await boxOf(page, '.ar-brand'), 0, 0, 320, 48);
        within('clock', await boxOf(page, '[data-testid=race-clock]'), 0, 0, 320, 48);
        within('status', await boxOf(page, '[data-testid=arena-status]'), 326, 4, 500, 44);
        within('place name', await boxOf(page, '[data-testid=location-label]'), 326, 4, 500, 44);
        within('Top 10', await boxOf(page, '.ar-board'), 1053, 52, 1269, 320);
        within('follow status', await boxOf(page, '[data-testid=follow-status]'), 16, 632, 236, 648);
        within('find field', await boxOf(page, '[data-testid=find-input]'), 16, 652, 236, 682);
        within('follow button', await boxOf(page, '[data-testid=follow-leader]'), 16, 686, 236, 716);
        within('number of runners', await boxOf(page, '.ar-course'), 1110, 688, 1270, 708);
        const { r, t } = await now(page);
        const pct = await boxOf(page, '[data-testid=leader-pct]');
        const pin = await boxOf(page, '[data-testid=strip-pin]');
        expect(pct[3], 'percent over the skull').toBeLessThanOrEqual(678);
        expect(Math.abs((pct[0] + pct[2]) / 2 - 250 - 840 * r.positions[best(r)[0]!]!)).toBeLessThan(1.5);
        expect(pin[1], 'triangle under the bar').toBeGreaterThanOrEqual(692);
        expect(Math.abs((pin[0] + pin[2]) / 2 - 250 - 840 * r.positions[t.followed!]!)).toBeLessThan(1.5);
        await expect(page.getByTestId('leader-pct')).toHaveText(/^\d+%$/);
        expect(await badText(page)).toEqual([]);
        // the lead message: the full name, on two lines when it is long
        const banner = page.getByTestId('lead-banner');
        const seen = new Set<boolean>();
        for (let i = 0; i < 250 && seen.size < 2; i++) {
          if (await banner.isVisible()) {
            within('lead message', await boxOf(page, '[data-testid=lead-banner]'), 250, 622, 520, 662);
            expect(await badText(page)).toEqual([]);
            const text = (await banner.textContent())!;
            expect(text).toMatch(/^(Người chạy \d+|Nguyễn Thị Phương Thảo Hoàng Minh Khuê Ý) (vươn lên dẫn đầu|takes the lead)$/);
            seen.add(text.includes(LONG_NAME));
          }
          await page.clock.runFor(200);
        }
        expect(seen.has(true), 'a 40-letter name took the lead').toBe(true);
        // to the followed runner's finish: its outcome takes a second line, upwards, and an end's name gives way to the triangle
        await until(page, (f) => f.t.followed !== null && f.r.crossedAtMs[f.t.followed] !== null);
        await page.clock.runFor(200);
        within('follow status with an outcome', await boxOf(page, '[data-testid=follow-status]'), 16, 600, 236, 648);
        expect(await page.locator('.ar-ends span').evaluateAll((e) => e.map((x) => getComputedStyle(x).visibility))).toEqual(['visible', 'hidden']);
        expect(await badText(page)).toEqual([]);
      });

  const NAMES = {
    vi: { start: 'Bắt đầu đua', newRace: 'Cuộc đua mới', restart: 'Đếm lại', stop: 'Dừng đua', sound: 'Âm thanh', full: 'Toàn màn hình', follow: 'Theo dõi dẫn đầu', find: 'Tìm người chơi', final: 'Nước rút' },
    en: { start: 'Start the race', newRace: 'New race', restart: 'Restart countdown', stop: 'Stop race', sound: 'Sound', full: 'Fullscreen', follow: 'Follow the leader', find: 'Find a participant', final: 'Final stretch' },
  } as const;
  for (const lang of ['vi', 'en'] as const)
    for (const size of SIZES)
      test(`hud: in the app every control of today is there by name and can be pressed, from the start line to the finish (${lang}, ${size.width} px)`, async ({ page }) => {
        const shot = (what: string) => evidence(page, `${what}-${lang}-${size.width}`);
        const n = NAMES[lang];
        await page.setViewportSize(size);
        await openNormal(page, '?seed=3');
        await toReady(page, names(200), 30);
        await setLang(page, lang);
        const check = async (buttons: string[]) => {
          for (const c of [...buttons.map((name) => page.getByRole('button', { name, exact: true })), page.getByRole('combobox', { name: n.find })]) {
            await expect(c).toBeVisible();
            expect((await c.boundingBox())!.height * (720 / size.height)).toBeGreaterThanOrEqual(29.5);
            // nothing lies over it (Follow is off on the start line, so a trial click would wait for ever)
            expect(await c.evaluate((e) => { const b = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)); })).toBe(true);
          }
          expect(await badText(page)).toEqual([]);
        };
        const always = ['VI', 'EN', n.sound, n.full, n.follow];
        await check([n.start, n.newRace, ...always]);
        await shot('race-start-line-success');
        await page.getByRole('button', { name: n.start }).click();
        await expect(page.getByRole('button', { name: n.restart })).toBeVisible();
        await flowIs(page, 'Racing', 15_000);
        await check([n.stop, ...always]);
        await page.waitForTimeout(4_000);
        await shot('race-leader-followed-success');
        await page.getByRole('combobox', { name: n.find }).fill('Người chạy 150');
        await page.keyboard.press('Enter');
        await expect(page.getByTestId('follow-status')).toContainText('150');
        await page.waitForTimeout(1_000);
        expect(await badText(page)).toEqual([]);
        await shot('race-found-runner-success');
        await page.getByRole('button', { name: n.follow }).click();
        await expect(page.getByTestId('strip-pin')).toBeHidden();
        await flowIs(page, 'FinalStretch', 30_000);
        const panel = page.getByTestId('final-stretch');
        await expect(panel.getByText(n.final)).toBeVisible();
        within('final clock', await boxOf(page, '.stretch-clock'), 0, 0, 322, 64);
        within('final label', await boxOf(page, '.stretch-label'), 326, 4, 500, 24);
        await expect(page.getByTestId('arena-status')).toBeHidden();
        expect(await badText(page)).toEqual([]);
        await page.waitForTimeout(6_000);
        await shot('race-final-stretch-success');
        await flowIs(page, 'Finishing', 30_000);
        await page.waitForTimeout(700);
        expect(await badText(page)).toEqual([]);
        await shot('race-finish-success');
      });
});

test.describe('look off (AC-FE-09)', () => {
  test('off: ?parts=-look gives the old Normal in the app: strips from art/sprites, the hard 1280 x 720 canvas, the level track and the old HUD', async ({ page }) => {
    test.setTimeout(120_000);
    const seen = requests(page);
    await page.setViewportSize({ width: 1920, height: 1080 });
    await openNormal(page, '?seed=7&parts=-look');
    expect(seen.filter((p) => p.includes('/art/themes/normal/'))).toEqual([]);
    expect(seen.filter((p) => p.includes('/art/sprites/')).length).toBeGreaterThan(0);
    await toReady(page, names(12), 30);
    await expect(root(page)).toHaveAttribute('data-held', 'false', { timeout: 30_000 });
    expect(await canvasNow(page)).toEqual(HARD);
    await expect(page.locator('[data-road]')).toHaveCount(0);
    expect(await page.locator('.arena-host').evaluate((e) => getComputedStyle(e).getPropertyValue('--color-plate').trim())).toBe('#241b5e');
    await expect(page.locator('.ar-clock-label')).not.toHaveClass(/ar-sr-only/);
    await expect(page.getByTestId('find-input')).toHaveAttribute('placeholder', '');
    await startButton(page).click();
    await flowIs(page, 'Racing', 15_000);
    await expect(page.getByTestId('leader-pct')).toHaveText(/^\d+ · \d+%$/, { timeout: 15_000 });
  });

  test('off: the arena page keeps the look off unless look=1, and draws the level track', async ({ page }) => {
    const seen = requests(page);
    await page.goto('arena.html?n=6&seed=3&clock=60&lang=vi&hold=1');
    await expect(page.getByTestId('harness-status')).toHaveText(/^Racing/, { timeout: 60_000 });
    expect(seen.filter((p) => p.includes('/art/themes/normal/'))).toEqual([]);
    expect(await canvasNow(page)).toEqual(HARD);
    await expect(page.locator('[data-road]')).toHaveCount(0);
    await harness(page, 'n=6&hold=1');
    expect(await canvasNow(page)).toEqual({ ...SHARP, size: [1920, 1080] });
    await expect(page.locator('[data-road]')).toHaveCount(1);
  });
});
