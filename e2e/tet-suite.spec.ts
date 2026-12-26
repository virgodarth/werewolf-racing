// WI-20261224-01 the Tết suite in the browser: still (TC-05), read (TC-06), missing (TC-07), whole race (TC-08), three
// celebrate (TC-11), street and sky (TC-12), and the pictures for Virgo's answer (T-FE-19: `-g gate`; leave them out
// with `--grep-invert gate`). Every case stands alone, so they run side by side: `--workers=4`.
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { execSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SUITE_KEYS } from '../src/styles/themes';
import { app, buttonNamed, continueRules, controlMisses, fillSetup, flowIs, LONG_NAME, named, names, namesDistinct, noSideScroll, pinToday, screen, skipWhenOffered, startButton, toReady } from './app-helpers';
import { installSteps } from './stepped';
import { changed, DAY, go, hold, inset, lowContrast, meets, openRace, openTheme, PAIRS, pass, raceTo, raceTrace, release, SCENES, sectionOf, settled, shot, STANDS, textLines, walk, watchErrors, type Box, type RaceTrace, type Shown, type ThemeId } from './tet-helpers';

test.describe.configure({ mode: 'parallel' });
test.use({ viewport: { width: 1280, height: 720 }, actionTimeout: 20_000 });
test.setTimeout(180_000);

const STILL = 'still-toggle';
const boxOf = async (page: Page, sel: string): Promise<Box> => (await page.locator(sel).filter({ visible: true }).first().boundingBox())!;
const look = (i: number) => ({ scene: SCENES[i % 3]!, stand: STANDS[i % 3]! });
const pinned = (l: { scene: string; stand: string }, seed = 7) => `?seed=${seed}&scene=${l.scene}&stand=${l.stand}`;

// ---------- TC-05 (NFR-166, FR-314 to FR-316, FR-415): still means still ----------

test.describe('still', () => {
  /** The canvas pictures of one held camera view: above and below the lane of the one runner, and over the progress bar. */
  const sameLater = async (page: Page, center: number): Promise<boolean> => {
    await page.evaluate((c) => window.__arenaTest!.viewAt(c), center);
    await pass(page, 600);
    const lane = await page.evaluate(() => (window.__arenaTest!.trace() as { shown: { footY: number }[] }).shown[0]?.footY ?? 720);
    const a = await shot(page);
    await pass(page, 1000);
    const b = await shot(page);
    return changed(a, b, { x: 0, y: 48, width: 1280, height: lane - 100 - 48 }) + changed(a, b, { x: 0, y: lane + 16, width: 1280, height: 656 - lane - 16 }) === 0;
  };
  for (const [how, query, reduced] of [['reduced motion', '', true], ['Cảnh tĩnh', '&still=1', false], ['neither', '', false]] as const)
    test(`still: the race and the finale at night under ${how}: ${how === 'neither' ? 'they move, so the check can see movement' : 'two pictures 1 s apart are one'}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
      await openRace(page, `&n=1&seed=1&clock=30&night=1${query}`);
      await page.addStyleTag({ content: '.arena-overlay { visibility: hidden !important; }' }); // the clock runs on
      await go(page);
      await pass(page, 2_000, 50);
      const race = await sameLater(page, 0.5); // the runner is far behind
      const mid = (await raceTrace(page)).suite;
      expect(mid.bursts, 'fireworks were in the picture').toBeGreaterThan(0);
      expect(mid.pass?.kind, 'the dragon was in the picture').toBe('dragon');
      expect(mid.props.length, 'stalls and pots were in the picture').toBeGreaterThan(5);
      if (how !== 'neither') expect(mid.night, 'the night is there at once').toBeGreaterThan(0.6);
      expect(race, 'the race view').toBe(how !== 'neither');
      await page.evaluate(() => (window.__arenaTest!.viewAt(null), window.__steps.until(() => window.__arenaTest!.race().crossedAtMs[0] !== null, 50, 40_000)));
      const end = await sameLater(page, 0.99);
      expect((await raceTrace(page)).suite.finaleMs, 'the finale was in the picture').not.toBeNull();
      expect(end, 'the finale').toBe(how !== 'neither');
    });

  for (const [i, scene] of SCENES.entries())
    for (const how of ['reduced motion', 'Cảnh tĩnh'] as const)
      test(`still: ${scene}: Podium, Results, Rules, Setup and Cancelled under ${how}: two pictures 1 s apart are one`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: how === 'reduced motion' ? 'reduce' : 'no-preference' });
        const l = look(i);
        await walk(page, { query: pinned(l) }, async (shown) => {
          await settled(page, shown, l);
          const sw = screen(page, sectionOf(shown)).getByTestId(STILL);
          if (shown !== 'setup') {
            if (shown === 'podium' && how === 'Cảnh tĩnh') await sw.click(); // once: it holds for the session
            await expect(sw, `${shown}: the switch is on`).toHaveAttribute('aria-checked', 'true');
            if (how === 'reduced motion') await expect(sw).toHaveAttribute('aria-disabled', 'true');
          }
          await pass(page, 100);
          const a = await shot(page);
          await pass(page, 1000);
          expect(changed(a, await shot(page)), `${shown}: pixels that changed in 1 s`).toBe(0);
        });
      });

  test('still: with neither, Podium, Results, Rules and Cancelled move', async ({ page }) => {
    const l = look(0);
    await walk(page, { query: pinned(l) }, async (shown) => {
      if (shown === 'setup') return;
      await settled(page, shown, l);
      const a = await shot(page);
      await pass(page, 1000);
      expect(changed(a, await shot(page)), `${shown}: pixels that changed in 1 s`).toBeGreaterThan(200);
      await expect(screen(page, sectionOf(shown)).getByTestId(STILL)).toHaveAttribute('aria-checked', 'false');
    });
  });

  for (const [theme, stand] of [['normal', 'plain'], ['christmas', 'porch']] as const)
    test(`still: the ${theme} Podium under reduced motion: two pictures 1 s apart are one, and it has no still switch`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await walk(page, { theme, query: '?seed=7', until: 'podium' }, async () => {
        await settled(page, 'podium', { stand });
        const a = await shot(page);
        await pass(page, 1000);
        expect(changed(a, await shot(page))).toBe(0);
        await expect(screen(page, 'podium').getByTestId(STILL)).toBeHidden();
      });
    });

  test('still: the Podium keeps its switch when only the stand is on, for its three figures', async ({ page }) => {
    await walk(page, { query: '?seed=7&stand=dinh&parts=-screenFireworks,-podiumDecor,-resultsDecor,-screenBackground', until: 'results' }, async (shown) => {
      const sw = screen(page, sectionOf(shown)).getByTestId(STILL);
      if (shown === 'results') return expect(sw, 'nothing moves on Results then').toBeHidden();
      await settled(page, shown, { stand: 'dinh' });
      const poses = () => page.evaluate(() => ['victory-pose', 'idle-pose-2', 'idle-pose-3'].map((id) => document.querySelector<HTMLElement>(`[data-testid=${id}]`)!.dataset.frame));
      await sw.click();
      await pass(page, 100);
      const a = await poses();
      await pass(page, 1000);
      expect(await poses(), 'the three figures stand still').toEqual(a);
    });
  });

  test('still: no screen scene is drawn while the race shows, so it costs the race nothing (FR-415)', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __behind: number };
      w.__behind = 0;
      for (const name of ['drawImage', 'fillRect', 'clearRect'] as const) {
        const draw = CanvasRenderingContext2D.prototype[name] as (...a: unknown[]) => void;
        (CanvasRenderingContext2D.prototype as unknown as Record<string, unknown>)[name] = function (this: CanvasRenderingContext2D, ...a: unknown[]) {
          if (this.canvas.dataset?.testid === 'backdrop') w.__behind++;
          return draw.apply(this, a);
        };
      }
    });
    const drawn = () => page.evaluate(() => (window as unknown as { __behind: number }).__behind);
    await openTheme(page, 'newyear', pinned(look(0)));
    await expect.poll(drawn, { message: 'the Rules card had its scene drawn' }).toBeGreaterThan(0);
    await toReady(page, names(12), 30);
    await raceTo(page, 'Racing');
    const before = await drawn();
    await pass(page, 5_000, 50);
    expect(await drawn(), 'draws behind a hidden screen').toBe(before);
  });
});

// ---------- TC-06 (NFR-170, NFR-205, NFR-207, FR-334, FR-311, FR-413, FR-416): everything can be read and pressed ----------

const WORDS = {
  vi: { setup_title: 'Thiết lập cuộc đua ngày Tết', deal: 'Chia vai ngày Tết', podium: 'Bục trao giải ngày Tết', race_again: 'Đua lại mừng Xuân', new_race: 'Cuộc đua mừng Xuân mới', night: 'Đua đêm', winner: 'Người thắng' },
  en: { setup_title: 'Tết race setup', deal: 'Deal the Tết roles', podium: 'Tết podium', race_again: 'Race again for Tết', new_race: 'New Tết race', night: 'Night race', winner: 'Winner' },
} as const;

test.describe('read', () => {
  const COMBOS = [['vi', 1920, 1080], ['en', 1920, 1080], ['vi', 375, 812], ['en', 375, 812]] as const;
  for (const [i, [lang, width, height]] of COMBOS.entries())
    test(`read: ${lang} at ${width} x ${height}: Rules, Setup, Podium, Results and Cancelled: axe is clean, every control is on top and answers`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const l = look(i);
      const W = WORDS[lang];
      const has = (shown: Shown, role: 'heading' | 'button', name: string) => expect(screen(page, sectionOf(shown)).getByRole(role, { name, exact: true }), `${shown}: "${name}"`).toBeVisible();
      await walk(page, { query: pinned(l), lang }, async (shown) => {
        await settled(page, shown, l);
        const root = `[data-screen=${sectionOf(shown)}]`;
        if (shown === 'podium') await has(shown, 'heading', W.podium), await has(shown, 'button', W.race_again), await has(shown, 'button', W.new_race);
        if (shown === 'results') await has(shown, 'button', W.race_again), await has(shown, 'button', W.new_race);
        if (shown === 'setup') await has(shown, 'heading', W.setup_title), await has(shown, 'button', W.deal);
        expect(await controlMisses(page), `${shown}: controls with something over their centre`).toEqual([]);
        await namesDistinct(page, sectionOf(shown));
        expect(await noSideScroll(page), `${shown}: no sideways scroll`).toBe(true);
        // each switch answers a press at its centre; the other buttons do as walk() goes on through them
        const sw = shown === 'setup' ? page.getByTestId('night-toggle') : screen(page, sectionOf(shown)).getByTestId(STILL);
        const was = await sw.getAttribute('aria-checked');
        await sw.click();
        await expect(sw, `${shown}: the switch answers`).toHaveAttribute('aria-checked', was === 'true' ? 'false' : 'true');
        await sw.click();
        await expect(sw).toHaveAttribute('aria-checked', String(was));
        await pass(page, 100);
        // the phone shows the whole stage at 0.29 of its size, as every screen today, so target size is not asked there
        const axe = new AxeBuilder({ page }).include(root).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']);
        const { violations } = await (width < 768 ? axe.disableRules(['target-size']) : axe).analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`), `${shown}: axe`).toEqual([]);
        if (width === 1920) expect(await lowContrast(page, root), `${shown}: text under 4.5:1 against the worst pixel behind it`).toEqual([]);
      });
    });

  test('read: the Đua đêm switch shows only under New Year, is off at first, holds for the session and is never stored', async ({ page }) => {
    await openTheme(page, 'newyear');
    const night = page.getByRole('switch', { name: WORDS.vi.night, exact: true });
    await expect(night).toHaveAttribute('aria-checked', 'false');
    await night.click();
    await expect(night).toHaveAttribute('aria-checked', 'true');
    for (const other of ['normal', 'christmas']) {
      await page.locator('#setup-theme').selectOption(other);
      await expect(page.getByTestId('night-toggle'), other).toBeHidden();
    }
    await page.locator('#setup-theme').selectOption('newyear');
    await expect(night).toHaveAttribute('aria-checked', 'true');
    expect(await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }))).toBe('{}{}');
    // it reaches the race: full night there, and none after it was switched off
    for (const on of [true, false]) {
      if (!on) await night.click();
      await toReady(page, names(12), 30);
      await raceTo(page, 'Finishing');
      if (on) await expect(page.getByTestId('arena-root')).toHaveAttribute('data-night', 'full');
      else expect(await page.getByTestId('arena-root').getAttribute('data-night')).toBeNull();
      await page.evaluate(() => window.__steps.until(() => document.getElementById('app')!.dataset.flow === 'Podium', 100, 60_000));
      await release(page);
      await screen(page, 'podium').getByRole('button', { name: WORDS.vi.new_race }).click();
      await continueRules(page);
    }
    await page.reload();
    await expect(app(page)).toHaveAttribute('data-roster', 'ok', { timeout: 30_000 });
    await continueRules(page);
    await expect(night).toHaveAttribute('aria-checked', 'false');
  });

  /** CR-05: texts whose line box leaves their plaque's plain area; a hair of 0.5 px for rounding. */
  const spilled = (page: Page) =>
    page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('[data-testid=podium-place]')].flatMap((li) => {
        const box = li.getBoundingClientRect();
        return [...li.querySelectorAll<HTMLElement>('p, span')].filter((e) => {
          const r = e.getBoundingClientRect();
          return r.top < box.top - 0.5 || r.bottom > box.bottom + 0.5 || r.left < box.left - 0.5 || r.right > box.right + 0.5 || e.scrollWidth > e.clientWidth + 1;
        }).map((e) => `${li.dataset.place}: ${e.textContent}`);
      }),
    );
  /**
   * UX-01, UX-03: the plaque's lines that touch, for each [name, role]: every line of name, role, time and label is drawn
   * alone at its place, in its own font at the screen's size, and the number's disc as a disc; two of them must have a
   * clear pixel between them, above and below.
   */
  const touching = (page: Page, cases: string[][]) =>
    page.evaluate((all) => {
      const g = Object.assign(document.createElement('canvas'), { width: 640, height: 260 }).getContext('2d', { willReadFrequently: true })!;
      const out: string[] = [];
      for (const [name, role] of all) {
        const lis = [...document.querySelectorAll<HTMLElement>('[data-testid=podium-place]')];
        for (const li of lis) (li.querySelector('.podium-name')!.textContent = name!), (li.querySelector('.podium-role')!.textContent = role!);
        document.fonts.dispatchEvent(new Event('loadingdone'));
        for (const li of lis) {
          const box = li.getBoundingClientRect(), scale = box.width / li.offsetWidth, oy = box.top - 30;
          const inks: { what: string; draw: () => void }[] = [];
          for (const e of li.querySelectorAll<HTMLElement>('p, span')) {
            const css = getComputedStyle(e);
            if (e.classList.contains('podium-no')) {
              const r = e.getBoundingClientRect();
              inks.push({ what: 'number', draw: () => (g.beginPath(), g.arc(r.x + r.width / 2 - box.left, r.y + r.height / 2 - oy, r.width / 2, 0, 7), g.fill()) });
              continue;
            }
            const text = e.firstChild as Text, lines: { s: string; x: number; y: number }[] = [];
            for (let i = 0; i < text.length; i++) {
              const range = document.createRange();
              range.setStart(text, i), range.setEnd(text, i + 1);
              const r = range.getClientRects()[0];
              if (!r) continue;
              if (!lines.length || r.top > lines[lines.length - 1]!.y + 2) lines.push({ s: '', x: r.left, y: r.top });
              lines[lines.length - 1]!.s += text.data[i];
            }
            const font = `${css.fontWeight} ${parseFloat(css.fontSize) * scale}px ${css.fontFamily}`;
            lines.forEach((l, i) => inks.push({ what: `${e.className || 'label'} ${i + 1}`, draw: () => ((g.font = font), g.fillText(l.s, l.x - box.left, l.y - oy + g.measureText('x').fontBoundingBoxAscent)) }));
          }
          const masks = inks.map((k) => {
            g.clearRect(0, 0, 640, 260);
            k.draw();
            const d = g.getImageData(0, 0, 640, 260).data;
            return Uint8Array.from({ length: 640 * 260 }, (_, i) => (d[i * 4 + 3]! > 96 ? 1 : 0));
          });
          masks.forEach((a, i) => {
            if (!a.includes(1)) out.push(`${inks[i]!.what} draws nothing`);
            masks.slice(i + 1).forEach((b, j) => {
              if (a.some((v, p) => v && (b[p] || b[p + 640] || b[p - 640]))) out.push(`${li.dataset.place} ${name} / ${role}: ${inks[i]!.what} and ${inks[i + 1 + j]!.what}`);
            });
          });
        }
      }
      return out;
    }, cases);
  const roster = JSON.parse(readFileSync('src/engine/__fixtures__/role-roster-195.json', 'utf8')) as { roles: { name_vi: string; name_en: string }[] };
  // CR-01, CR-04: 15 to 40 characters with wide letters, and every role name, on each stand in the page's own fonts
  const WIDE = ['Nguyễn Thị Hồng Nhung', 'NGUYỄN THỊ MINH HƯƠNG', 'Nguyễn Thị Mỹ Phượng'];
  for (const [theme, stand] of [['newyear', 'lacquer'], ['newyear', 'banhchung'], ['newyear', 'dinh'], ['normal', 'plain'], ['christmas', 'porch']] as const)
    test(`read: the ${stand} stand holds every name and every role name on its plaques`, async ({ page }) => {
      await page.setViewportSize({ width: 1920, height: 1080 });
      await walk(page, { theme, query: `?seed=7&stand=${stand}&scene=street`, list: WIDE, until: 'podium' }, async () => {
        await settled(page, 'podium', { stand });
        await page.emulateMedia({ reducedMotion: 'reduce' });
        expect(await spilled(page), 'three wide names of 20 and 21 characters, as raced').toEqual([]);
        const full = 'NGUYỄN THỊ PHƯƠNG THẢO HOÀNG MINH KHUÊ Ý';
        const lengths = Array.from({ length: 26 }, (_, i) => i + 15);
        const people = [...lengths.map((n) => full.slice(0, n)), ...lengths.map((n) => [...LONG_NAME].slice(0, n).join('')), ...lengths.map((n) => 'ƯỠM'.repeat(14).slice(0, n)), ...lengths.map((n) => 'W'.repeat(n))];
        const roles = roster.roles.flatMap((r) => [r.name_vi, r.name_en]);
        const widest = 'Người Tạo Bằng Chứng Ngoại Phạm';
        expect(roles).toContain(widest);
        const cases = [...people.flatMap((n) => [[n, 'Tiên Tri'], [n, widest]]), ...roles.flatMap((r) => [['An', r], [full, r]])];
        // the texts change under the app, which then fits them as when a font arrives late
        const bad = await page.evaluate((all) => {
          const out: string[] = [];
          for (const [name, role] of all) {
            const lis = [...document.querySelectorAll<HTMLElement>('[data-testid=podium-place]')];
            for (const li of lis) (li.querySelector('.podium-name')!.textContent = name!), (li.querySelector('.podium-role')!.textContent = role!);
            document.fonts.dispatchEvent(new Event('loadingdone'));
            for (const li of lis) {
              const box = li.getBoundingClientRect();
              for (const e of li.querySelectorAll<HTMLElement>('p, span')) {
                const r = e.getBoundingClientRect();
                if (r.top < box.top - 0.5 || r.bottom > box.bottom + 0.5 || e.scrollWidth > e.clientWidth + 1) out.push(`${li.dataset.place} ${name} / ${role}: ${Math.round(r.bottom - box.bottom)} px, ${getComputedStyle(li.querySelector('.podium-name')!).fontSize}`);
              }
            }
          }
          return out;
        }, cases);
        expect(bad.slice(0, 20), `${bad.length} of ${cases.length} cases`).toEqual([]);
        expect(await lowContrast(page, '[data-screen=podium]'), 'the longest name in capitals').toEqual([]);
        // marks above and below, on one line and on two
        const marked = ['Nguyễn Thị Phượng', 'Vượng An3', 'Quang Ngọc', 'Đặng Quỳnh Nghị', 'ĐẶNG QUỐC VƯỢNG', 'Ngọ Gypsy', LONG_NAME, full, 'Phượng Thị Nguyễn Ngọc Quỵnh Thị Ngọc Hậ', 'QUÝ NGỌ ĐỖ THỊ MỸ HẠNH ẤU ỄNH QUỲNH NHẬT'];
        const high = ['Kẻ Sống Sót', widest, ...roster.roles.map((r) => r.name_vi).filter((r) => /[ẤẨẢÁÀẠẮ]/.test(r))]; // the roles with a mark over a capital
        expect(high.length).toBeGreaterThan(10);
        const met = await touching(page, marked.flatMap((n) => high.map((r) => [n, r])));
        expect(met.slice(0, 20), `${met.length} touch`).toEqual([]);
      });
    });

  /** Three names of 40 letters, the longest Setup takes, none like another. */
  const LONG = ['Ý', 'Ỹ', 'Ỵ'].map((c) => [...LONG_NAME].slice(0, 39).join('') + c);
  for (const [theme, stand] of [['newyear', 'lacquer'], ['newyear', 'banhchung'], ['newyear', 'dinh'], ['normal', 'plain'], ['christmas', 'porch']] as const)
    test(`read: the ${stand} stand with three, two and one places and 40-letter names: all of it shows, nothing overlaps`, async ({ page }) => {
      await page.setViewportSize({ width: 1920, height: 1080 });
      for (const n of [3, 2, 1]) {
        await walk(page, { theme, query: `?seed=7&stand=${stand}&scene=street`, list: LONG.slice(0, n), until: 'podium' }, async () => {
          await settled(page, 'podium', { stand });
          await page.emulateMedia({ reducedMotion: 'reduce' });
          const places = page.getByTestId('podium-place');
          expect((await places.evaluateAll((ps) => ps.map((p) => Number((p as HTMLElement).dataset.place)))).sort()).toEqual([1, 2, 3].slice(0, n));
          const order = [2, 1, 3].filter((p) => p <= n);
          const xs = await Promise.all(order.map(async (p) => (await page.locator(`[data-testid=podium-place][data-place="${p}"]`).boundingBox())!.x));
          expect(xs, 'second at the left of first, third at its right').toEqual([...xs].sort((a, b) => a - b));
          for (let p = 1; p <= n; p++) {
            const text = await page.locator(`[data-testid=podium-place][data-place="${p}"]`).innerText();
            expect(LONG.filter((name) => text.includes(name)), `place ${p}: one whole name`).toHaveLength(1);
            expect(text, `place ${p}: its time or the draw`).toMatch(/\d,\d\d giây|Chọn ngẫu nhiên/);
            expect(text.includes(WORDS.vi.winner), `place ${p}: "Người thắng" by the first place only`).toBe(p === 1);
          }
          expect(await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-testid=podium-place], [data-testid=podium-place] *')].filter((e) => e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 && getComputedStyle(e).overflowX !== 'visible').map((e) => e.textContent)), 'text cut short').toEqual([]);
          expect(await spilled(page), 'text beyond its plaque').toEqual([]);
          // whole lines, a hair in from the line box: two lines of one plaque may touch, not cover each other
          const lines = (await textLines(page, '[data-screen=podium]')).map((t) => ({ ...t, y: t.y + t.height * 0.2, height: t.height * 0.6 }));
          expect(lines.flatMap((a, i) => lines.slice(i + 1).filter((b) => meets(a, b)).map((b) => `${a.text} | ${b.text}`)), 'texts that overlap').toEqual([]);
          const figures = await page.evaluate(() =>
            ['victory-pose', 'idle-pose-2', 'idle-pose-3'].flatMap((id) => {
              const c = document.querySelector<HTMLCanvasElement>(`[data-testid=${id}]`);
              if (!c || !c.checkVisibility()) return [];
              const r = c.getBoundingClientRect(), d = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
              let [x0, y0, x1, y1] = [c.width, c.height, 0, 0];
              for (let i = 3, p = 0; i < d.length; i += 4, p++) if (d[i]! > 40) (x0 = Math.min(x0, p % c.width)), (x1 = Math.max(x1, p % c.width)), (y0 = Math.min(y0, (p / c.width) | 0)), (y1 = Math.max(y1, (p / c.width) | 0));
              const k = r.width / c.width;
              return [{ id, x: r.x + x0 * k, y: r.y + y0 * k, width: (x1 - x0) * k, height: (y1 - y0) * k }];
            }),
          );
          expect(figures, 'a figure on each step').toHaveLength(n);
          expect(figures.flatMap((f) => lines.filter((t) => meets(f, t)).map((t) => `${f.id} over "${t.text}"`)), 'figures over text').toEqual([]);
          expect(await controlMisses(page)).toEqual([]);
          expect(await lowContrast(page, '[data-screen=podium]')).toEqual([]);
          await page.emulateMedia({ reducedMotion: 'no-preference' });
        });
      }
    });

  for (const [theme, stand] of [['newyear', 'lacquer'], ['normal', 'plain'], ['christmas', 'porch']] as const)
    test(`read: ${theme}: no piece of confetti ever passes behind the Podium's texts`, async ({ page }) => {
      await walk(page, { theme, query: `?seed=7&scene=street&stand=${stand}`, until: 'podium' }, async () => {
        await settled(page, 'podium', { stand }); // a picture that comes in between two shots would count as confetti
        expect(await page.getByTestId('confetti-piece').count(), 'confetti falls').toBeGreaterThan(20);
        const lines = await textLines(page, '[data-screen=podium]');
        const hide = (on: boolean) => page.evaluate((h) => document.querySelectorAll<HTMLElement>('[data-testid=confetti-piece]').forEach((p) => (p.style.visibility = h ? 'hidden' : '')), on);
        const behind = new Set<string>();
        let seen = 0;
        for (let ms = 0; ms < 2_600; ms += 100) {
          const a = await shot(page);
          await hide(true);
          const b = await shot(page);
          await hide(false);
          seen += changed(a, b) > 0 ? 1 : 0;
          for (const t of lines) if (changed(a, b, t) > 0) behind.add(t.text);
          await pass(page, 100);
        }
        expect(seen, 'pictures with confetti in them').toBeGreaterThan(10);
        expect([...behind], 'texts with confetti behind them').toEqual([]);
      });
    });

  /** The panels of Results, Rules and Cancelled over two scenes: how much of each the scene behind changes. */
  const seeThrough = async (page: Page, query: string, before?: () => Promise<void>) => {
    const PANEL: Partial<Record<Shown, string>> = { results: '.results-body', rules: '.rules-card', notice: '.cancel-notice', standings: '.standings' };
    const shots: Partial<Record<Shown, Buffer>> = {};
    const share: Partial<Record<Shown, number>> = {};
    await before?.();
    for (const scene of ['street', 'river'] as const)
      await walk(page, { query: `?seed=7&scene=${scene}&stand=dinh${query}` }, async (shown) => {
        const sel = PANEL[shown];
        if (!sel) return;
        await settled(page, shown, { scene });
        await pass(page, 100);
        const now = await shot(page);
        if (scene === 'street') return void (shots[shown] = now);
        const box = inset(await boxOf(page, sel), 14);
        share[shown] = changed(shots[shown]!, now, box) / (box.width * box.height);
        const blurred = await page.evaluate(() => [...document.querySelectorAll('.app-screen, .app-screen *')].filter((e) => { const c = getComputedStyle(e); return c.backdropFilter !== 'none' || /blur/.test(c.filter); }).length);
        expect(blurred, `${shown}: elements with a blur`).toBe(0);
      });
    return share;
  };
  test('read: the scene shows through the panels of Results, Rules and Cancelled', async ({ page }) => {
    for (const [shown, s] of Object.entries(await seeThrough(page, ''))) expect(s, `${shown}: share of the panel that the scene changes`).toBeGreaterThan(0.3);
  });
  const SOLID: [string, string, (page: Page) => Promise<void>][] = [
    ['the glass switched off', '&parts=-glassPanels', async () => {}],
    ['a device that asks for more contrast', '', (page) => page.emulateMedia({ contrast: 'more' })],
    ['forced colours', '', (page) => page.emulateMedia({ forcedColors: 'active' })],
    ['a device that asks for less transparency', '', async (page) => void (await (await page.context().newCDPSession(page)).send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] }))],
  ];
  for (const [why, query, ask] of SOLID)
    test(`read: with ${why} the panels are solid`, async ({ page }) => {
      for (const [shown, s] of Object.entries(await seeThrough(page, query, () => ask(page)))) expect(s, `${shown}: share of the panel that the scene changes`).toBe(0);
    });
});

// ---------- TC-07 (AC-FE-10, AC-FE-19, FR-412, FR-413): a missing file, a late file, and the picks ----------

const ART = '**/art/themes/newyear/';
test.describe('missing', () => {
  const block = (page: Page, file: string) => page.route(`${ART}${file}`, (r) => r.fulfill({ status: 404, body: '' }));

  /** What the race page draws of one kind of file, over a race on `clock` up to `until` seconds. */
  const RACE = [
    ['props/stalls.webp', 'the stalls', (s: RaceTrace['suite']) => s.props.some((p) => p.list === 'stall'), 30, 4],
    ['props/near.webp', 'the near pots and cakes', (s: RaceTrace['suite']) => s.props.some((p) => p.list === 'nearProp'), 30, 4],
    ['props/decor.webp', 'the câu đối, firecrackers and trees', (s: RaceTrace['suite']) => s.props.some((p) => p.list === 'decor'), 30, 4],
    ['props/drum.webp', 'the drum', (s: RaceTrace['suite']) => s.props.some((p) => p.list === 'drum'), 30, 2],
    ['anim/dragon.webp', 'the dragon', (s: RaceTrace['suite']) => s.pass?.kind === 'dragon', 30, 6],
    ['anim/sky-lantern.webp', 'the paper lanterns', (s: RaceTrace['suite']) => s.pass?.kind === 'skyLanterns', 120, 44],
    ['anim/kite.webp', 'the kites', (s: RaceTrace['suite']) => s.pass?.kind === 'kites', 120, 64],
  ] as const;
  for (const [file, what, drawn, clock, until] of RACE)
    test(`missing: without ${file} the race runs on with only ${what} left out`, async ({ page }) => {
      const errors = watchErrors(page);
      const run = async () => {
        await openRace(page, `&n=12&seed=1&clock=${clock}`);
        await go(page);
        let seen = false;
        const rest = new Set<string>();
        for (let s = 0.5; s <= until; s += 0.5) {
          await pass(page, 500, 50);
          const { suite } = await raceTrace(page);
          seen ||= drawn(suite);
          for (const p of suite.props) rest.add(p.list);
          if (suite.pass) rest.add(suite.pass.kind);
        }
        return { seen, rest, failed: await page.evaluate(() => (window.__arenaTest!.trace() as { layersFailed: string[] }).layersFailed) };
      };
      const whole = await run();
      expect(whole.seen, `with the file, ${what} show`).toBe(true);
      await block(page, file);
      const without = await run();
      expect(without.seen, `without it, ${what} do not`).toBe(false);
      expect(without.rest.size, 'every other part still shows').toBe(whole.rest.size - 1);
      expect(without.failed, 'files that raise the notice on Setup').toEqual([]);
      await page.evaluate(() => window.__steps.until(() => window.__arenaTest!.race().state === 'WINNER_CELEBRATION', 50, 130_000));
      expect(errors).toEqual([]);
    });

  const controls = (page: Page) =>
    page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('button, input, select, textarea')].filter((e) => e.checkVisibility() && e.dataset.testid !== 'still-toggle').map((e) => {
        const r = e.getBoundingClientRect();
        return { what: e.getAttribute('aria-label') ?? e.textContent!.trim().slice(0, 40), x: r.x, y: r.y, width: r.width, height: r.height };
      }),
    );
  type Control = Awaited<ReturnType<typeof controls>>[number];
  /** Controls gone, new, or not in the same place. 2 px a side: on glass a filled button has a border of that width. */
  const moved = (a: Control[], b: Control[]) => {
    const near = (p: Control, q: Control) => p.what === q.what && Math.abs(p.x - q.x) <= 2 && Math.abs(p.y - q.y) <= 2 && Math.abs(p.width - q.width) <= 4 && Math.abs(p.height - q.height) <= 4;
    return [...a.filter((p) => !b.some((q) => near(p, q))), ...b.filter((q) => !a.some((p) => near(p, q)))];
  };
  /** Every screen's picture and controls, still, with the time held at the same steps. */
  const screens = async (page: Page, query: string) => {
    const out: Partial<Record<Shown, { picture: Buffer; controls: Control[] }>> = {};
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await walk(page, { query: `?seed=7&scene=street&stand=lacquer${query}` }, async (shown) => {
      await settled(page, shown, {});
      await page.waitForLoadState('networkidle'); // a blocked file has answered, a good one is drawn on the next frame
      await pass(page, 200);
      out[shown] = { picture: await shot(page), controls: await controls(page) };
    });
    return out;
  };
  /** Files, and the switch whose absence looks the same as the file's (null: only part of a look). */
  const SCREEN = [
    ['bg/screens/street-wide.webp', 'screenBackground'],
    ['stands/lacquer.webp', 'victoryStand'],
    ['bg/screens/stalls.webp', null],
    ['bg/screens/parts.webp', null],
    ['ui/setup.webp', null],
    ['ui/screens.webp', null],
  ] as const;
  for (const [file, part] of SCREEN)
    test(`missing: without ${file} every screen works, no control moves and no notice shows`, async ({ page }) => {
      const errors = watchErrors(page);
      const whole = await screens(page, '');
      let asked = 0;
      page.on('request', (r) => r.url().endsWith(file) && asked++);
      await block(page, file);
      const without = await screens(page, '');
      expect(asked, 'the game asked for the file').toBeGreaterThan(0);
      let differ = 0;
      for (const s of Object.keys(whole) as Shown[]) {
        expect(moved(whole[s]!.controls, without[s]!.controls), `${s}: controls that moved, came or went`).toEqual([]);
        differ += changed(whole[s]!.picture, without[s]!.picture) > 0 ? 1 : 0;
      }
      expect(differ, 'screens that lost something with the file').toBeGreaterThan(0);
      await expect(page.locator('[data-testid=scenery-notice], [data-testid=theme-notice]')).toHaveCount(0);
      expect(errors).toEqual([]);
      if (!part) return;
      const off = await screens(page, `&parts=-${part}`);
      for (const s of Object.keys(off) as Shown[]) expect(changed(without[s]!.picture, off[s]!.picture), `${s}: pixels unlike the same screen with ${part} off`).toBe(0);
    });

  test('missing: with every new file blocked a host still goes from Rules to Results and through a stop, with no notice and no error', async ({ page }) => {
    const errors = watchErrors(page);
    await page.route(/\/art\/themes\/newyear\/(props|ui|stands|bg\/screens|anim\/(dragon|sky-lantern|kite))/, (r) => r.fulfill({ status: 404, body: '' }));
    await walk(page, { query: '?seed=7' }, async (shown) => {
      if (shown === 'podium') await expect(page.locator('.podium-block'), "today's blocks").toHaveCount(3);
      if (shown !== 'setup') await expect(screen(page, sectionOf(shown)).locator('[data-scene]')).toHaveCount(0);
      await expect(page.locator('[data-testid=scenery-notice], [data-testid=theme-notice]')).toHaveCount(0);
    });
    expect(errors).toEqual([]);
  });

  test('missing: Normal picked while the Tết pictures are still loading: nothing of Tết ever shows under Normal', async ({ page }) => {
    let letGo!: () => void;
    const held = new Promise<void>((r) => (letGo = r));
    let waiting = 0;
    await page.route(/\/art\/themes\/newyear\/(props|ui|stands|bg\/screens)\//, async (r) => (waiting++, await held, r.continue()));
    await installSteps(page);
    await pinToday(page, DAY.newyear);
    await page.goto('./', { waitUntil: 'commit' }); // the page's load event waits for the pictures held here
    await expect(app(page)).toHaveAttribute('data-roster', 'ok', { timeout: 30_000 });
    await expect.poll(() => waiting, { message: 'Tết pictures on their way' }).toBeGreaterThan(0);
    await continueRules(page);
    await page.locator('#setup-theme').selectOption('normal');
    letGo();
    await page.waitForLoadState('networkidle');
    const clean = async () => {
      await expect(page.locator('[data-scene]')).toHaveCount(0);
      await expect(page.getByTestId('screen-decor')).toHaveCount(0);
      await expect(page.getByTestId('night-toggle')).toBeHidden();
      await expect(page.getByTestId(STILL).filter({ visible: true })).toHaveCount(0);
    };
    await clean();
    await toReady(page, names(12), 30);
    await raceTo(page, 'Podium');
    await settled(page, 'podium', { stand: 'plain' });
    await clean();
    await expect(page.getByRole('heading', { name: 'Bục trao giải', exact: true })).toBeVisible();
    await buttonNamed(page, 'final').click();
    await flowIs(page, 'Results');
    await clean();
    await buttonNamed(page, 'new_race').click();
    await flowIs(page, 'Rules');
    await clean();
  });

  test('missing: each new race has another scene and another stand, one scene for all its screens, and no file but those', async ({ page }) => {
    const asked = new Set<string>();
    page.on('request', (r) => {
      const f = /\/art\/themes\/newyear\/(bg\/screens\/(?:street|porch|river)-(?:wide|tall)|stands\/\w+)\.webp$/.exec(r.url())?.[1];
      if (f) asked.add(f);
    });
    await openTheme(page, 'newyear', '?seed=7', 'keep');
    const sceneOn = (kind: 'rules' | 'podium' | 'results') => {
      const b = screen(page, kind).getByTestId('backdrop');
      return expect.poll(async () => (await page.evaluate(() => window.__steps.step(0)).catch(() => {}), (await b.count()) ? b.getAttribute('data-scene') : null), { message: `${kind}: a scene`, timeout: 8_000 }).toMatch(/^(street|porch|river)$/).then(() => b.getAttribute('data-scene'));
    };
    const opening = await sceneOn('rules');
    await continueRules(page);
    await toReady(page, names(12), 30);
    const looks: { scene: string | null; stand: string | null }[] = [];
    for (let race = 0; race < 6; race++) {
      await raceTo(page, 'Podium');
      const scene = await sceneOn('podium');
      const stand = page.getByTestId('stand');
      await expect.poll(async () => (await page.evaluate(() => window.__steps.step(0)), stand.getAttribute('data-stand', { timeout: 2_000 }))).toMatch(/^(lacquer|banhchung|dinh)$/);
      looks.push({ scene, stand: await stand.getAttribute('data-stand') });
      await buttonNamed(page, 'final').click();
      expect(await sceneOn('results'), 'Results shows the scene of its race').toBe(scene);
      if (race === 0) expect([...asked].sort(), 'files asked for by the first race').toEqual([`bg/screens/${scene}-wide`, `stands/${looks[0]!.stand}`].sort());
      await release(page);
      await buttonNamed(page, 'race_again').click();
      await flowIs(page, 'Ready');
    }
    expect(looks[0]!.scene, 'the first race keeps the opening scene').toBe(opening);
    for (const [i, l] of looks.slice(1).entries()) {
      expect(l.scene, `race ${i + 2}: not the scene before it`).not.toBe(looks[i]!.scene);
      expect(l.stand, `race ${i + 2}: not the stand before it`).not.toBe(looks[i]!.stand);
    }
  });

  for (const [width, height, shape] of [[2560, 1080, 'wide'], [812, 375, 'wide'], [375, 812, 'tall'], [1024, 768, 'tall']] as const)
    test(`missing: ${width} x ${height}: each scene fills the window from the ${shape} picture, with no bare bar`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const asked: string[] = [];
      page.on('request', (r) => /bg\/screens\/\w+-(wide|tall)/.test(r.url()) && asked.push(/(\w+-\w+)\.webp/.exec(r.url())![1]!));
      for (const scene of SCENES) {
        asked.length = 0;
        await openTheme(page, 'newyear', `?scene=${scene}`, 'keep');
        await hold(page);
        await settled(page, 'rules', { scene });
        await pass(page, 100);
        expect(asked).toEqual([`${scene}-${shape}`]);
        // today's flat dark blue is not in any scene, so a pixel of it on the window's edge is an uncovered bar
        const bare = await page.evaluate(async (b64) => {
          const img = new Image();
          img.src = `data:image/png;base64,${b64}`;
          await img.decode();
          const g = new OffscreenCanvas(img.width, img.height).getContext('2d')!;
          g.drawImage(img, 0, 0);
          const { width: w, height: h } = img, d = g.getImageData(0, 0, w, h).data;
          let n = 0;
          for (let y = 0; y < h; y++) for (let x = 0; x < w; x += y < 2 || y > h - 3 ? 1 : w - 1) { const i = (y * w + x) * 4; if (d[i] === 0x24 && d[i + 1] === 0x1b && d[i + 2] === 0x5e) n++; }
          return n;
        }, (await shot(page)).toString('base64'));
        expect(bare, `${scene}: bare pixels on the window's edge`).toBe(0);
      }
    });
});

// ---------- TC-08 (AC-FE-21, AC-FE-03): one race from start to end, in real time ----------

test('whole: 200 names, 30 s, Đua đêm on, Rules to Results in real time: no error, no failed file, full night by 60% of the course', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`uncaught: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('requestfailed', (r) => errors.push(`failed: ${r.url()} ${r.failure()?.errorText}`));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()}: ${r.url()}`));
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.addInitScript(() => {
    // the leader's share of the course, as the progress bar says it, when full night is reached
    new MutationObserver(() => {
      const w = window as unknown as { __fullAt?: string | null };
      if (document.querySelector<HTMLElement>('[data-testid=arena-root]')?.dataset.night === 'full') w.__fullAt ??= document.querySelector('[data-testid=leader-pct]')!.textContent;
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ['data-night'] });
  });
  await openTheme(page, 'newyear', '?seed=11');
  await page.getByTestId('night-toggle').click();
  await toReady(page, names(200), 30);
  await startButton(page).click();
  await flowIs(page, 'Racing', 15_000);
  await skipWhenOffered(page);
  await flowIs(page, 'Podium', 60_000);
  await expect(screen(page, 'podium')).toBeVisible();
  await buttonNamed(page, 'final').click();
  await flowIs(page, 'Results');
  await expect(page.getByTestId('results-row')).toHaveCount(200);
  const share = Number(/(\d+) ?%/.exec((await page.evaluate(() => (window as unknown as { __fullAt?: string }).__fullAt)) ?? '')?.[1] ?? NaN);
  expect(share, "the leader's share of the course at full night, %").toBeLessThanOrEqual(60);
  expect(errors).toEqual([]);
});

// ---------- TC-11 (FR-413, A-962, A-967): all three celebrate, in real time ----------

test.describe('three', () => {
  const POSES = ['victory-pose', 'idle-pose-2', 'idle-pose-3'] as const;
  const clips = (page: Page) => page.evaluate((ids) => ids.map((id) => document.querySelector<HTMLElement>(`[data-testid=${id}]`)?.dataset.clip), POSES);
  /** Page times at which each figure changed its frame. */
  const watchFrames = (page: Page) =>
    page.evaluate((ids) => {
      const log = ((window as unknown as { __frames: number[][] }).__frames = ids.map(() => [] as number[]));
      ids.forEach((id, i) => new MutationObserver(() => log[i]!.push(performance.now())).observe(document.querySelector(`[data-testid=${id}]`)!, { attributes: true, attributeFilter: ['data-frame'] }));
    }, POSES);
  const frames = (page: Page) => page.evaluate(() => ({ now: performance.now(), log: (window as unknown as { __frames: number[][] }).__frames }));

  for (const [theme, stand, clip] of [['newyear', 'dinh', 'celebrate'], ['normal', 'plain', 'victory'], ['christmas', 'porch', 'victory']] as const)
    test(`three: under ${theme} all three play ${clip}; second and third ${theme === 'newyear' ? 'go on' : 'stand still within 5 s'}`, async ({ page }) => {
      let letGo!: () => void;
      const held = new Promise<void>((r) => (letGo = r));
      await page.route('**/celebrate.webp', async (r) => (await held, r.continue()));
      await walk(page, { theme, query: `?seed=7&stand=${stand}`, until: 'podium' }, async () => {
        if (theme === 'newyear') {
          await expect.poll(() => clips(page), { message: 'until the clips are in: victory and two standing' }).toEqual(['victory', 'idle', 'idle']);
          letGo();
        }
        for (const id of POSES) await expect(page.getByTestId(id)).toBeVisible();
        await release(page);
        await watchFrames(page);
        await expect.poll(() => clips(page), { message: 'the clips of first, second and third' }).toEqual([clip, clip, clip]);
        const from = (await frames(page)).now;
        // 7 s of real time: the stop is due at 5
        await expect.poll(async () => (await frames(page)).now - from, { timeout: 15_000 }).toBeGreaterThan(7_000);
        const { log } = await frames(page);
        for (const [i, id] of POSES.entries()) {
          expect(log[i]!.filter((t) => t > from && t < from + 3_000).length, `${id} moves`).toBeGreaterThan(8);
          const late = log[i]!.filter((t) => t > from + 5_250).length; // 250: from the first frame to `from`, and one late frame
          if (theme === 'newyear' || i === 0) expect(late, `${id} still moves after 5 s`).toBeGreaterThan(5);
          else expect(late, `${id} moves after 5 s`).toBe(0);
        }
        await expect(page.getByTestId('stand')).toHaveAttribute('data-stand', stand);
      });
    });
});

// ---------- TC-12 (FR-317, FR-320, FR-321, FR-325, NFR-172): the street and the sky ----------

// CR-02 (FR-316): Cảnh tĩnh is New Year's; the other themes have no switch to undo it
for (const theme of ['normal', 'christmas'] as const)
  test(`three: Cảnh tĩnh pressed under New Year holds nothing on the ${theme} Podium after it, and still holds New Year's`, async ({ page }) => {
    const confetti = () => page.evaluate(() => document.querySelector('.confetti')!.getAnimations({ subtree: true }).length);
    const frame = () => page.getByTestId('victory-pose').getAttribute('data-frame');
    await openTheme(page, 'newyear', '?seed=7', 'keep');
    const again = async (pick: string) => {
      await page.locator('#setup-theme').selectOption(pick);
      await toReady(page, names(3), 30);
      await raceTo(page, 'Podium');
      await release(page);
    };
    await screen(page, 'rules').getByTestId('still-toggle').click();
    await continueRules(page);
    await again(theme);
    await expect(screen(page, 'podium').getByTestId('still-toggle')).toBeHidden();
    expect(await confetti(), 'the confetti falls').toBeGreaterThan(0);
    const seen = new Set<string | null>();
    await expect.poll(async () => seen.add(await frame()).size, { message: 'the winner moves', intervals: [70] }).toBeGreaterThan(3);
    await screen(page, 'podium').getByRole('button', { name: named('new_race') }).click();
    await continueRules(page);
    await again('newyear');
    await expect(screen(page, 'podium').getByTestId('still-toggle')).toHaveAttribute('aria-checked', 'true');
    expect(await confetti()).toBe(0);
  });

test.describe('street', () => {
  const FLOWER = ['garden', 'mai', 'dao', 'treeMai', 'treeDao'];
  const CAKE = ['pair', 'feast', 'garden', 'tet', 'chung'];
  const run = (page: Page, extra = '') => openRace(page, `&n=200&seed=1&clock=30${extra}`).then(() => go(page));

  test('street: on 30 s the dragon crosses from 0 to 8 s and nothing else; every view has 6 to 14 props with a flower and a cake, at most 160 petals', async ({ page }) => {
    await run(page);
    const views = await page.evaluate(async () => {
      const T = window.__arenaTest!;
      const out: { e: number; s: RaceTrace['suite'] }[] = [];
      while (T.race().state === 'RACING') {
        window.__steps.step(100);
        await window.__steps.turn();
        out.push({ e: 30_000 - T.race().remainingMs, s: structuredClone((T.trace() as RaceTrace).suite) });
      }
      return out;
    });
    expect(views.length).toBeGreaterThan(200);
    const flights = views.filter((v) => v.s.pass);
    expect(new Set(flights.map((v) => v.s.pass!.kind)), 'what crossed the sky').toEqual(new Set(['dragon']));
    expect(flights[0]!.e, 'it starts with the race').toBeLessThanOrEqual(300);
    expect(flights.at(-1)!.e, 'it is gone after 8 s').toBeGreaterThan(7_700);
    expect(flights.at(-1)!.e).toBeLessThanOrEqual(8_100);
    const xs = flights.map((v) => v.s.pass!.x);
    expect(xs, 'from left to right').toEqual([...xs].sort((a, b) => a - b));
    expect(xs[0]!).toBeLessThan(100);
    expect(xs.at(-1)!).toBeGreaterThan(1_180);

    const thin = views.filter((v) => v.s.props.length < 6 || v.s.props.length > 14).map((v) => `${v.s.props.length} at ${v.e} ms`);
    expect(thin, 'views without 6 to 14 props').toEqual([]);
    const without = (kinds: string[]) => views.filter((v) => !v.s.props.some((p) => kinds.includes(p.kind))).length;
    expect(without(FLOWER), 'views with no flower').toBe(0);
    expect(without(CAKE), 'views with no cake').toBe(0);
    const shown = new Set(views.flatMap((v) => v.s.props.map((p) => p.kind)));
    for (const kind of ['cauDoi', 'phao', 'treeMai', 'treeDao', 'pair', 'feast', 'garden', 'tet', 'chung', 'mai', 'dao']) expect(shown, 'kinds along the course').toContain(kind);
    expect(views.some((v) => v.s.props.some((p) => p.list === 'drum')), 'the drum at the start').toBe(true);
    // the track's rows run from stage y 217 to 613; behind the fence and in the near strip only
    expect([...new Set(views.flatMap((v) => v.s.props.filter((p) => (p.list === 'nearProp' ? p.y0 < 613 : p.y1 > 217)).map((p) => `${p.kind} ${p.y0} to ${p.y1}`)))], 'props on the track').toEqual([]);
    const petals = Math.max(...views.map((v) => v.s.petals));
    expect(petals, 'petals').toBeLessThanOrEqual(160);
    expect(petals, "more than today's 120").toBeGreaterThan(120);
  });

  test('street: no prop shows over a tag, a chip or a panel', async ({ page }) => {
    const at = [500, 4_000, 9_000, 14_000, 20_000];
    /** The same moments of the same race; the boxes of what must stay readable. */
    const pictures = async (extra: string) => {
      await run(page, extra);
      const out: { picture: Buffer; boxes: Box[]; props: number }[] = [];
      for (const [i, ms] of at.entries()) {
        await pass(page, ms - (at[i - 1] ?? 0), 50);
        const t = await raceTrace(page);
        const panels = await page.evaluate(() => [...document.querySelectorAll('.ar-board, .ar-top, .ar-arch-chip, .ar-marker, .ar-banner')].filter((e) => e.checkVisibility()).map((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height }; }));
        out.push({ picture: await shot(page), boxes: [...t.tags.filter((g) => !g.hidden).map((g) => ({ x: g.x, y: g.y, width: g.w, height: g.h })), ...panels], props: t.suite.props.length });
      }
      return out;
    };
    const on = await pictures('');
    const off = await pictures('&off=tetProps');
    for (const [i, p] of on.entries()) {
      expect(p.props, `${at[i]} ms: props in the picture`).toBeGreaterThan(5);
      expect(off[i]!.boxes, 'the same moment of the same race').toEqual(p.boxes);
      expect(changed(p.picture, off[i]!.picture), 'the props are in the picture').toBeGreaterThan(1_000);
      // the plates are 92% solid, so what stands behind one may show by 8% of 255
      expect(p.boxes.filter((b) => changed(p.picture, off[i]!.picture, inset(b, 3), 24) > 0), `${at[i]} ms: tags, chips and panels a prop shows over`).toEqual([]);
    }
  });
});

// ---------- T-FE-19 (AC-FE-20, FR-345): the pictures and 10 s captures Virgo answers from ----------

test.describe('gate', () => {
  const GATE = join(process.cwd(), 'docs/delivery/WI-20261224-01/evidence/gate');
  test.use({ viewport: { width: 1920, height: 1080 } });
  test.beforeAll(() => {
    mkdirSync(GATE, { recursive: true });
    writeFileSync(join(GATE, 'README.md'), `# Suite gate pictures (AC-FE-20)\n\nWritten by \`e2e/tet-suite.spec.ts -g gate\` at ${execSync('git rev-parse --short HEAD').toString().trim()}. Stills at 1920 x 1080. The \`.webm\` files are 10 s each, recorded in real time by Playwright at about 25 frames a second: the game itself runs at the screen's rate.\n`);
  });
  const save = async (page: Page, name: string) => writeFileSync(join(GATE, `${name}.png`), await shot(page));

  for (const night of [false, true])
    test(`gate: the race ${night ? 'at night' : 'at dusk'}: six stills with 200 runners`, async ({ page }) => {
      await openRace(page, `&n=200&seed=4&clock=60&night=${night ? 1 : 0}`);
      await go(page);
      for (const at of [0.02, 0.3, 0.45, 0.6, 0.8, 0.97]) {
        await page.evaluate((p) => window.__steps.until(() => (window.__arenaTest!.trace() as RaceTrace).leaderPos >= p, 50, 70_000), at);
        await save(page, `race-${night ? 'night' : 'dusk'}-${String(Math.round(at * 100)).padStart(2, '0')}`);
      }
      await page.evaluate(() => window.__steps.until(() => ((window.__arenaTest!.trace() as RaceTrace).suite.finaleMs ?? 0) >= 1_300, 50, 70_000));
      await save(page, `finale-${night ? 'night' : 'dusk'}`);
      expect((await raceTrace(page)).suite.bursts, 'the finale is in the picture').toBeGreaterThan(3);
    });

  for (const { scene, stand } of PAIRS)
    test(`gate: Podium, ${scene} with ${stand}`, async ({ page }) => {
      await walk(page, { query: pinned({ scene, stand }), until: 'podium' }, async () => {
        await settled(page, 'podium', { scene, stand });
        await pass(page, 1_000);
        await save(page, `podium-${scene}-${stand}`);
      });
    });
  for (const [theme, stand] of [['normal', 'plain'], ['christmas', 'porch']] as const)
    test(`gate: Podium under ${theme}`, async ({ page }) => {
      await walk(page, { theme, query: '?seed=7', until: 'podium' }, async () => {
        await settled(page, 'podium', { stand });
        await pass(page, 1_000);
        await save(page, `podium-${theme}`);
      });
    });
  for (const [i, scene] of SCENES.entries())
    test(`gate: Results, Rules, Setup and Cancelled, ${scene}`, async ({ page }) => {
      const l = look(i);
      await walk(page, { query: pinned(l), lang: i === 1 ? 'en' : 'vi', list: names(40) }, async (shown) => {
        await settled(page, shown, l);
        if (shown === 'setup') await fillSetup(page, names(40), 30);
        await pass(page, 1_000);
        if (shown !== 'podium') await save(page, shown === 'setup' ? `setup-${i === 1 ? 'en' : 'vi'}` : `${shown}-${scene}`); // Setup has no scene
      });
    });

  /** One part alone, or a whole screen, for 10 s of real time. */
  const capture = (name: string, what: (page: Page) => Promise<void>, theme: ThemeId = 'newyear') =>
    test(`gate: 10 s of ${name}`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width: 1920, height: 1080 }, recordVideo: { dir: test.info().outputDir, size: { width: 1920, height: 1080 } } });
      const page = await context.newPage();
      const began = Date.now();
      await what(page);
      await release(page);
      const at = (Date.now() - began) / 1000;
      await page.waitForTimeout(10_000); // the length of the capture
      await context.close();
      const raw = await page.video()!.path();
      const out = join(GATE, `${name}.webm`);
      // the way there is cut off; without ffmpeg the whole recording is kept
      try {
        execSync(`ffmpeg -y -loglevel error -ss ${at.toFixed(2)} -i "${raw}" -t 10 -b:v 2M "${out}"`);
      } catch {
        await page.video()!.saveAs(out);
      }
      expect(existsSync(out), theme).toBe(true);
    });
  const OWN = (keep: string[]) => `&off=${SUITE_KEYS.filter((k) => !keep.includes(k)).join(',')}`;
  const race = (keep: string[], query: string, until: (s: RaceTrace) => boolean) => async (page: Page) => {
    await openRace(page, `&n=40&seed=4&clock=60${query}${OWN(keep)}`);
    await go(page);
    await page.evaluate((f) => window.__steps.until(() => (0, eval)(`(${f})`)(window.__arenaTest!.trace()), 50, 70_000), until.toString());
  };
  capture('part-skyTint', race(['skyTint'], '', (t) => t.leaderPos >= 0.02));
  capture('part-nightRace', race(['skyTint', 'nightRace'], '&night=1', (t) => t.leaderPos >= 0.4));
  capture('part-fireworksAll', race(['skyTint', 'fireworksAll'], '', (t) => t.leaderPos >= 0.3));
  capture('part-finale', race(['skyTint', 'finale'], '', (t) => t.suite.finaleMs !== null));
  capture('part-skyPass', race(['skyPass'], '', (t) => t.suite.pass !== null));
  capture('part-tetProps', race(['tetProps'], '', (t) => t.leaderPos >= 0.02));
  capture('part-petalsMore', race(['petalsMore'], '', (t) => t.leaderPos >= 0.1));
  for (const [i, scene] of SCENES.entries())
    capture(`podium-${scene}`, async (page) => {
      const l = { scene, stand: STANDS[i]! };
      await walk(page, { query: pinned(l), until: 'podium' }, () => settled(page, 'podium', l));
    });
  for (const [theme, stand] of [['normal', 'plain'], ['christmas', 'porch']] as const) capture(`podium-${theme}`, (page) => walk(page, { theme, query: '?seed=7', until: 'podium' }, () => settled(page, 'podium', { stand })), theme);
  capture('results-street', (page) => walk(page, { query: pinned(look(0)), until: 'results' }, (s) => settled(page, s, look(0))));
  capture('rules-river', (page) => walk(page, { query: pinned(look(2)), until: 'rules' }, (s) => settled(page, s, look(2))));
});
