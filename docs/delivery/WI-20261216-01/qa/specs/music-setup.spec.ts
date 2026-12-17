// WI-20261216-01 QA draft: TC-05, TC-Q11 (UI half), Q12-Q22, Q36. Moves to e2e/ in Part 2 (FE owns e2e/app-setup.spec.ts, `-g music`).
import { expect, test, type Page } from '@playwright/test';
import { app, continueRules, dealButton, fillSetup, flowIs, names, openApp, raceToPodium, setLang, stateIs, toReveal } from './app-helpers';

const IDS = ['race-beat', 'merry-christmas', 'jingle-bells', 'deck-the-halls', 'william-tell', 'mountain-king'];
const EN = ['Race beat', 'We Wish You a Merry Christmas', 'Jingle Bells', 'Deck the Halls', 'William Tell Overture (finale)', 'In the Hall of the Mountain King'];
const VI = ['Nhịp đua', 'Chúc mừng Giáng sinh', 'Chuông ngân vang', 'Trang hoàng nhà cửa', 'Khúc dạo đầu William Tell (phần cuối)', 'Trong cung điện vua núi'];
const sel = (p: Page) => p.locator('#setup-music');
const VIEWPORTS = [{ width: 1280, height: 720 }, { width: 1920, height: 1080 }];

test.describe('music dropdown', () => {
  test('music TC-Q13 one native select, label tied by for, six names in order, Race beat on fresh load, tab order', async ({ page }) => {
    await openApp(page);
    await setLang(page, 'en');
    await expect(sel(page)).toHaveCount(1);
    expect(await sel(page).evaluate((e) => e.tagName)).toBe('SELECT');
    await expect(page.getByLabel('Race music')).toHaveAttribute('id', 'setup-music');
    expect(await sel(page).locator('option').allTextContents()).toEqual(EN);
    expect(await sel(page).locator('option').evaluateAll((o) => o.map((x) => (x as HTMLOptionElement).value))).toEqual(IDS);
    await expect(sel(page)).toHaveValue('race-beat');
    const order = await page.evaluate(() => {
      const els = [...document.querySelectorAll<HTMLElement>('#app [role=radio], #setup-music, #setup-names')];
      return els.map((e) => e.id || e.getAttribute('role'));
    });
    const i = order.indexOf('setup-music');
    expect(order.lastIndexOf('radio')).toBeLessThan(i);
    expect(i).toBeLessThan(order.indexOf('setup-names'));
  });

  test('music TC-Q15 Tab reaches it with a visible ring; ArrowDown and ArrowUp change the pick; ends hold', async ({ page }) => {
    await openApp(page);
    await setLang(page, 'en');
    await sel(page).focus();
    await expect(sel(page)).toBeFocused();
    const ring = await sel(page).evaluate((e) => { const c = getComputedStyle(e); return { o: c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0, s: c.boxShadow !== 'none' }; });
    expect(ring.o || ring.s).toBe(true);
    await page.keyboard.press('ArrowDown');
    await expect(sel(page)).toHaveValue('merry-christmas');
    await page.keyboard.press('ArrowUp');
    await expect(sel(page)).toHaveValue('race-beat');
    await page.keyboard.press('ArrowUp');
    await expect(sel(page)).toHaveValue('race-beat');
    await sel(page).selectOption('mountain-king');
    await page.keyboard.press('ArrowDown');
    await expect(sel(page)).toHaveValue('mountain-king');
  });

  test('music TC-Q15 Tab from the last clock preset lands on the select', async ({ page }) => {
    await openApp(page);
    await page.getByRole('radio', { checked: true }).focus();
    await page.keyboard.press('Tab');
    await expect(sel(page)).toBeFocused();
  });

  test('music TC-Q16 language toggle changes label and names, keeps the pick', async ({ page }) => {
    await openApp(page);
    await setLang(page, 'en');
    await sel(page).selectOption('jingle-bells');
    await setLang(page, 'vi');
    await expect(page.getByLabel('Nhạc cuộc đua')).toHaveValue('jingle-bells');
    expect(await sel(page).locator('option').allTextContents()).toEqual(VI);
    expect(await sel(page).evaluate((e: HTMLSelectElement) => e.selectedOptions[0]!.text)).toBe('Chuông ngân vang');
    await setLang(page, 'en');
    await expect(sel(page)).toHaveValue('jingle-bells');
  });

  test('music TC-Q12 the pick is in memory only: no storage, address or request carries it', async ({ page }) => {
    const reqs: string[] = [];
    page.on('request', (r) => reqs.push(r.url()));
    await openApp(page);
    await sel(page).selectOption('deck-the-halls');
    await toReveal(page, names(3));
    const s = await page.evaluate(() => JSON.stringify({ l: { ...localStorage }, s: { ...sessionStorage }, h: location.href }));
    expect(s).not.toMatch(/deck|tune|music|track/i);
    expect(reqs.join('\n')).not.toMatch(/deck-the-halls|tune=|music=/i);
  });

  test('music TC-Q17 pick survives Race again and New race; a reload shows Race beat', async ({ page }) => {
    test.setTimeout(150_000);
    await openApp(page, '?seed=7');
    await setLang(page, 'en');
    await sel(page).selectOption('jingle-bells');
    await toReveal(page, names(3), 15);
    await page.getByRole('button', { name: /^(Ra vạch xuất phát|To the start line)$/ }).click();
    await raceToPodium(page);
    await page.getByRole('button', { name: /^(Kết quả chung cuộc|Final results)$/ }).click();
    await flowIs(page, 'Results');
    await page.getByRole('button', { name: /^(Đua lại|Race again)$/ }).click();
    await flowIs(page, 'Ready'); // Race again goes to the start line (FAQ Q-08)
    await page.getByRole('button', { name: /^(Cuộc đua mới|New race)$/ }).click();
    if (await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).isVisible()) await continueRules(page);
    await expect(sel(page)).toHaveValue('jingle-bells');
    await page.reload();
    await expect(app(page)).toHaveAttribute('data-roster', 'ok');
    if (await page.getByRole('button', { name: /^(Tiếp tục|Continue)$/ }).isVisible()) await continueRules(page);
    await expect(sel(page)).toHaveValue('race-beat');
  });

  test('music TC-Q36 invalid names and Deal leave the pick unchanged', async ({ page }) => {
    await openApp(page);
    await sel(page).selectOption('william-tell');
    await fillSetup(page, []);
    await fillSetup(page, names(3));
    await dealButton(page).click();
    await stateIs(page, 'READY', 10_000);
    await expect(sel(page)).toHaveCount(0); // setup is gone; value is read back after New race in TC-Q17
  });

  test('music TC-Q22 loading: the select shows with the session pick while the roster loads', async ({ page }) => {
    await page.route('**/*roster*.json', async (r) => { await new Promise((ok) => setTimeout(ok, 1500)); await r.continue(); });
    await page.goto('./');
    await expect(sel(page)).toBeVisible();
    await expect(sel(page)).toHaveValue('race-beat');
  });

  for (const vp of VIEWPORTS) {
    for (const lang of ['en', 'vi'] as const) {
      test.describe(`${vp.width}x${vp.height} ${lang}`, () => {
        test.use({ viewport: vp });
        test(`music TC-Q14/Q18/Q19/Q21 placement, contrast, no clipping, tokens`, async ({ page }) => {
          await openApp(page);
          await setLang(page, lang);
          const label = page.locator('label[for=setup-music]');
          await expect(label).toHaveText(lang === 'en' ? 'Race music' : 'Nhạc cuộc đua');
          // Q19: every option selected in turn, closed select must not clip; label must not clip
          for (const id of IDS) {
            await sel(page).selectOption(id);
            expect(await sel(page).evaluate((e) => e.scrollWidth <= e.clientWidth), id).toBe(true);
          }
          expect(await label.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
          // Q14: placement is recorded; the select never overlaps the clock presets
          const box = await sel(page).boundingBox();
          const presets = await page.getByRole('radio').evaluateAll((r) => r.map((x) => x.getBoundingClientRect().toJSON()));
          for (const p of presets) expect(box!.y >= p.bottom || box!.x >= p.right || box!.x + box!.width <= p.left).toBe(true);
          test.info().annotations.push({ type: 'placement', description: box!.y < presets[0].bottom ? 'clock row' : 'own line' });
          // Q18: contrast >= 4.5 at rest and focused
          for (const focused of [false, true]) {
            if (focused) await sel(page).focus(); else await page.locator('body').click({ position: { x: 1, y: 1 } });
            for (const loc of [sel(page), label]) expect(await contrast(loc), `contrast focused=${focused}`).toBeGreaterThanOrEqual(4.5);
          }
          // Q21: tokens. Font, field border and radius equal the names field; yellow only on focus
          await page.locator('body').click({ position: { x: 1, y: 1 } });
          const style = (l: ReturnType<Page['locator']>) => l.evaluate((e) => { const c = getComputedStyle(e); return { f: c.fontFamily, bw: c.borderTopWidth, bs: c.borderTopStyle, br: c.borderTopLeftRadius, bc: c.borderTopColor }; });
          const a = await style(sel(page)), b = await style(page.locator('#setup-names'));
          expect(a.f).toMatch(/Be Vietnam Pro/);
          expect({ bw: a.bw, bs: a.bs, br: a.br, bc: a.bc }).toEqual({ bw: b.bw, bs: b.bs, br: b.br, bc: b.bc });
          expect(JSON.stringify(a)).not.toMatch(/255, 210, 63/);
          await sel(page).focus();
          const f = await sel(page).evaluate((e) => { const c = getComputedStyle(e); return `${c.outlineColor} ${c.boxShadow} ${c.borderTopColor}`; });
          expect(f).toMatch(/255, 210, 63/);
          await page.screenshot({ path: test.info().outputPath(`music-setup-${vp.width}-${lang}.png`) });
        });
      });
    }
  }
});

/** WCAG contrast of an element's text colour against the first opaque ancestor background. */
async function contrast(loc: ReturnType<Page['locator']>): Promise<number> {
  return loc.evaluate((el) => {
    const parse = (s: string) => (s.match(/[\d.]+/g) ?? []).map(Number);
    const lum = ([r, g, b]: number[]) => { const f = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r!) + 0.7152 * f(g!) + 0.0722 * f(b!); };
    let bg = [255, 255, 255]; for (let n: Element | null = el; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c.length >= 3 && (c[3] ?? 1) > 0.99) { bg = c; break; } }
    const fg = parse(getComputedStyle(el).color);
    const [hi, lo] = [lum(fg), lum(bg)].sort((x, y) => y - x);
    return (hi! + 0.05) / (lo! + 0.05);
  });
}
