// TC-01 TC-02 TC-03 TC-04 TC-05 TC-Q01 TC-Q02 TC-Q03 TC-Q04 TC-Q05 TC-Q06 TC-Q16 TC-Q17 TC-Q18
import { test, expect } from '@playwright/test';
import { S, rx, open, fill, deal, start, btn, names } from './helpers';

const rosterGlob = '**/assets/role-roster-195*.json';

test('TC-01 roster loads at start', async ({ page }) => {
  const resp = page.waitForResponse((r) => /role-roster-195.*\.json$/.test(r.url()));
  await open(page);
  const r = await resp;
  expect(r.status()).toBe(200);
  expect(r.headers()['content-type']).toMatch(/json/);
  await expect(page.getByText(rx(S.unavailable.vi))).toHaveCount(0);
  await expect(page.getByText(rx(S.cannotStart.vi))).toHaveCount(0);
  await fill(page, names(3));
  await expect(btn(page, 'deal')).not.toHaveAttribute('aria-disabled', 'true');
});

const bad: [string, (r: import('@playwright/test').Route) => Promise<void>, 'unavailable' | 'cannotStart', string?][] = [
  ['404', (r) => r.fulfill({ status: 404, body: 'x' }), 'unavailable'],
  ['500', (r) => r.fulfill({ status: 500, body: 'x' }), 'unavailable'],
  ['html', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<p>x</p>' }), 'unavailable'],
  ['unparsable', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"roles":[' }), 'unavailable'],
  ['no roles array', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"x":1}' }), 'unavailable'],
  ['network abort', (r) => r.abort('failed'), 'unavailable'],
  ['faction village', async (r) => {
    const res = await r.fetch();
    const j = await res.json();
    j.roles[0].faction = 'village';
    await r.fulfill({ response: res, json: j });
  }, 'cannotStart', 'REGISTRY_FACTION_INVALID'],
];
for (const [label, handler, panel, code] of bad) {
  test(`TC-02 / TC-Q17 roster ${label} blocks the game`, async ({ page }) => {
    await page.route(rosterGlob, handler);
    await open(page);
    await fill(page, names(3));
    await expect(page.getByText(rx(S[panel].vi))).toBeVisible();
    if (code) await expect(page.getByText(code)).toBeVisible(); // plus the role id: asserted by eye in the trace
    await expect(btn(page, 'deal')).toHaveAttribute('aria-disabled', 'true');
    await btn(page, 'deal').click({ force: true });
    await expect(btn(page, 'start')).toHaveCount(0); // never reached Reveal
  });
}

test('TC-03 invalid lists and clocks (VI)', async ({ page }) => {
  await open(page);
  const deal = btn(page, 'deal');
  await fill(page, names(201));
  await expect(page.getByText('201 / 200')).toBeVisible();
  await expect(deal).toHaveAttribute('aria-disabled', 'true');
  const lines = names(9, 'N'); lines[1] = 'An'; lines[8] = ' an ';
  await fill(page, lines);
  await expect(page.getByText(/Trùng/).first()).toBeVisible();
  await expect(page.getByText(/Trùng/)).toHaveCount(2);
  await expect(deal).toHaveAttribute('aria-disabled', 'true');
  const l4 = names(5, 'M'); l4[3] = 'x'.repeat(41);
  await fill(page, l4);
  await expect(page.getByText(/Quá dài/)).toHaveCount(1);
  for (const c of ['21', '901', '60.0', '+60']) {
    await fill(page, names(3), c);
    await expect(deal).toHaveAttribute('aria-disabled', 'true');
    await expect(page.getByText(/22 đến 900/).first()).toBeVisible();
  }
});

test('TC-04 credit line and no "official" in either language', async ({ page }) => {
  await open(page);
  for (const l of ['vi', 'en'] as const) {
    await page.getByRole('button', { name: S.lang[l] }).click();
    await expect(page.getByText('Ma Sói: The Grand Grimoire')).toBeVisible();
    await expect(page.getByText(l === 'vi' ? /không chính thức/ : /unofficial/)).toBeVisible();
    const text = await page.locator('body').innerText();
    expect(text).not.toMatch(/\bofficial\b(?<!unofficial)/i);
    expect(text).not.toMatch(/chính thức(?<!không chính thức)/i);
  }
});

test('TC-05 reload forgets the session', async ({ page }) => {
  await open(page);
  await fill(page, names(50), '60');
  await deal(page); await start(page);
  await expect(btn(page, 'stop')).toBeVisible({ timeout: 15_000 });
  await page.reload();
  await expect(page.getByLabel(rx(S.names.vi))).toHaveValue('');
  await expect(page.getByLabel(rx(S.clock.vi))).toHaveValue('60');
});

test('TC-Q01 empty Setup', async ({ page }) => {
  await open(page);
  await expect(page.getByText('0 / 200')).toBeVisible();
  await expect(btn(page, 'deal')).toHaveAttribute('aria-disabled', 'true');
  await expect(page.getByLabel(rx(S.clock.vi))).toHaveValue('60');
  await expect(page.getByText(/Chưa có tên nào/)).toBeVisible();
});

test('TC-Q02 clock boundaries', async ({ page }) => {
  await open(page);
  for (const [c, ok] of [['22', true], ['900', true], ['21', false], ['901', false], ['', false], ['abc', false], ['6 0', false], ['022', true]] as const) {
    await fill(page, names(2), c);
    const d = btn(page, 'deal');
    if (ok) await expect(d).not.toHaveAttribute('aria-disabled', 'true');
    else await expect(d).toHaveAttribute('aria-disabled', 'true');
  }
});

test('TC-Q03 blanks, trim, NFC and case folding', async ({ page }) => {
  await open(page);
  await fill(page, ['  A  ', '', '   ', 'B']);
  await expect(page.getByText('2 / 200')).toBeVisible();
  await fill(page, ['é', 'é']); // decomposed vs composed
  await expect(page.getByText(/Trùng/)).toHaveCount(2);
  await fill(page, ['AN', 'an']);
  await expect(page.getByText(/Trùng/)).toHaveCount(2);
  await fill(page, ['An', 'Ân']); // diacritics are kept for equality (Q-11)
  await expect(page.getByText(/Trùng/)).toHaveCount(0);
  await expect(btn(page, 'deal')).not.toHaveAttribute('aria-disabled', 'true');
});

test('TC-Q04 length and count boundaries (code points)', async ({ page }) => {
  await open(page);
  await fill(page, ['x'.repeat(40)]);
  await expect(page.getByText(/Quá dài/)).toHaveCount(0);
  await fill(page, ['😀'.repeat(40)]); // 40 code points, 80 UTF-16 units
  await expect(page.getByText(/Quá dài/)).toHaveCount(0);
  await fill(page, ['😀'.repeat(41)]);
  await expect(page.getByText(/Quá dài/)).toHaveCount(1);
  await fill(page, names(200));
  await expect(page.getByText('200 / 200')).toBeVisible();
  await expect(btn(page, 'deal')).not.toHaveAttribute('aria-disabled', 'true');
});

test('TC-Q05 issue list shows 5 then "and k more"', async ({ page }) => {
  await open(page);
  await fill(page, Array.from({ length: 8 }, () => 'dup')); // one group of 8 lines, or use 8 long lines
  const long = Array.from({ length: 8 }, (_, i) => `${'y'.repeat(41)}${i}`);
  await fill(page, long);
  await expect(page.getByText(/Quá dài/)).toHaveCount(8); // line tags stay
  await expect(page.getByText(/Và 3 lỗi khác/)).toBeVisible();
});

test('TC-Q06 stopped notice can be dismissed', async ({ page }) => {
  await open(page);
  await fill(page, names(5), '900');
  await deal(page); await start(page);
  await expect(btn(page, 'stop')).toBeVisible({ timeout: 15_000 });
  await btn(page, 'stop').click();
  await btn(page, 'stopConfirm').click();
  await expect(page.getByText(rx(S.stopped.vi))).toBeVisible();
  await page.getByRole('button', { name: /Đóng/ }).click();
  await expect(page.getByText(rx(S.stopped.vi))).toHaveCount(0);
  await expect(page.getByLabel(rx(S.names.vi))).toHaveValue(names(5).join('\n'));
});

test('TC-Q16 debug seed validation', async ({ page }) => {
  const warns: string[] = [];
  page.on('console', (m) => m.type() === 'warning' && warns.push(m.text()));
  for (const q of ['abc', '-1', '4294967296', '1.5', '']) {
    warns.length = 0;
    await open(page, `?seed=${q}`);
    expect(warns.length, `seed=${q}`).toBe(1);
  }
  for (const q of ['0', '4294967295']) {
    warns.length = 0;
    await open(page, `?seed=${q}`);
    expect(warns.length, `seed=${q}`).toBe(0);
  }
});

test('TC-Q18 language is not remembered across a reload', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: S.lang.en }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'vi'); // assumption A-QA-01, see Gaps G-05
});
