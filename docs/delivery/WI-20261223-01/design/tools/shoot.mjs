// WI-20261223-01 design shots: dresses the live screens (dev server on :5173, main at 8f6256a) with decor-mock.js and
// captures the three directions (podium) and the chosen direction's setup, podium and results at 1920x1080 and 375x812,
// VI and EN, under reduced motion. Also checks NFR-95 (each control is hit at its centre) and that the greeting and the
// décor box cover no control or text. Usage (repo root): node docs/discovery/werewolf-chase/design/wi-20261223-01/tools/shoot.mjs
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
const DIR = 'docs/discovery/werewolf-chase/design/wi-20261223-01/';
const MOCK = readFileSync(DIR + 'tools/decor-mock.js', 'utf8');
const NAMES = ['Nguyễn Thị Phương Thảo Hoàng Minh Khuê Ý', 'Trần Minh Khuê', 'Lê Văn Đức', 'Phạm Hoàng Yến', 'Võ Thành Long', 'Đặng Mỹ Linh', 'Bùi Quốc Anh', 'Hồ Ngọc Hà', 'Ngô Bảo Châu', 'Dương Tú Anh', 'Lý Gia Hân', 'Mai Phương'];
const L = {
  vi: { cont: 'Tiếp tục', runners: /Người chạy, mỗi dòng một tên/, deal: 'Chia vai', line: 'Ra vạch xuất phát', start: 'Bắt đầu đua', skip: 'Xem kết quả', final: 'Kết quả chung cuộc' },
  en: { cont: 'Continue', runners: /Runners, one name per line/, deal: 'Deal the roles', line: 'To the start line', start: 'Start the race', skip: 'Skip to results', final: 'Final results' },
};
const checks = [];
const b = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

async function check(p, screen, label) {
  const r = await p.evaluate((screen) => {
    const stage = document.querySelector(`[data-screen=${screen}] .app-stage`);
    const ctrls = [...stage.querySelectorAll('button, input, select, textarea, [tabindex="0"]')].filter((e) => e.getBoundingClientRect().width > 0);
    const missed = ctrls.filter((e) => {
      const b = e.getBoundingClientRect();
      const hit = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2);
      return !(hit === e || e.contains(hit));
    }).map((e) => e.textContent.trim().slice(0, 30) || e.tagName);
    const g = stage.querySelector('.xm-greeting')?.getBoundingClientRect();
    const texts = [...stage.querySelectorAll('h1, h2, p, label, li, button, span, footer, select, textarea, input')].filter((e) => !e.closest('.xm-decor') && !e.classList.contains('xm-greeting') && e.getBoundingClientRect().width > 0);
    const hitsG = g ? texts.filter((e) => { const b = e.getBoundingClientRect(); return b.left < g.right && g.left < b.right && b.top < g.bottom && g.top < b.bottom && !e.contains(stage.querySelector('.xm-greeting')); }).map((e) => `${e.tagName}:${e.textContent.trim().slice(0, 24)}`) : [];
    const shapes = [...stage.querySelectorAll('.xm-decor svg > *')].map((e) => e.getBoundingClientRect()).filter((b) => b.width > 0);
    const decorOverlaps = [...new Set(texts.filter((e) => e.children.length === 0 || e.tagName === 'BUTTON').filter((e) => { const b = e.getBoundingClientRect(); return shapes.some((g) => b.left < g.right && g.left < b.right && b.top < g.bottom && g.top < b.bottom); }).map((e) => `${e.tagName}:${e.textContent.trim().slice(0, 24)}`))].filter((x) => x !== 'SPAN:');
    const dupes = (() => { const n = ctrls.filter((e) => e.tagName === 'BUTTON').map((e) => e.textContent.trim()); return n.filter((x, i) => x && n.indexOf(x) !== i); })();
    return { controls: ctrls.length, missed, greetingOverlaps: hitsG, decorOverlaps, duplicateButtonNames: dupes, scrollX: document.documentElement.scrollWidth > innerWidth };
  }, screen);
  checks.push({ shot: label, ...r });
}

async function shot(p, screen, dir, lang, name, sizes = [[1920, 1080], [375, 812]]) {
  for (const [w, h] of sizes) {
    await p.setViewportSize({ width: w, height: h });
    await p.waitForTimeout(250);
    await p.evaluate(([s, d, l]) => window.__dress(s, d, l), [screen, dir, lang]);
    await p.waitForTimeout(150);
    const label = `${name}-${w}-${lang}`;
    await p.screenshot({ path: `${DIR}shots/${label}.png` });
    if (dir) await check(p, screen, label);
  }
}

for (const lang of ['vi', 'en']) {
  const t = L[lang];
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, reducedMotion: 'reduce' });
  await p.goto('http://localhost:5173/');
  await p.locator('#app[data-roster=ok]').waitFor({ timeout: 30000 });
  await p.getByRole('button', { name: L.vi.cont }).or(p.getByRole('button', { name: L.en.cont })).click();
  if (lang === 'en') {
    // the language toggle lives on the race screen only (A-382): deal two, set EN on the start line, back to setup
    await p.getByLabel(L.vi.runners).fill('A\nB');
    await p.getByRole('button', { name: L.vi.deal, exact: true }).click();
    await p.locator('#app[data-state=READY]').waitFor({ timeout: 20000 });
    await p.getByRole('button', { name: L.vi.line }).click();
    await p.locator('#app[data-flow=Ready]').waitFor({ timeout: 20000 });
    await p.getByRole('button', { name: 'EN', exact: true }).click();
    await p.getByRole('button', { name: 'New race', exact: true }).click();
    await p.locator('#app[data-flow=Rules], #app[data-flow=Assembly]').waitFor({ timeout: 20000 });
    if ((await p.locator('#app').getAttribute('data-flow')) === 'Rules') await p.getByRole('button', { name: L.en.cont }).click();
    await p.locator('#app[data-flow=Assembly]').waitFor({ timeout: 20000 });
    await p.getByLabel(t.runners).fill('');
  }
  await p.addScriptTag({ content: MOCK });
  await shot(p, 'setup', 'A', lang, 'A-setup-empty');
  await p.setViewportSize({ width: 1920, height: 1080 });
  await p.evaluate(() => window.__dress('setup', null, 'vi', false));
  await p.getByRole('radio', { name: /^✓? ?30 s$/ }).click();
  await p.getByLabel(t.runners).fill(NAMES.join('\n'));
  await shot(p, 'setup', 'A', lang, 'A-setup-12');
  await p.setViewportSize({ width: 1920, height: 1080 });
  await p.evaluate(() => document.querySelectorAll('.xm-decor, .xm-greeting').forEach((e) => e.remove()));
  const deal = p.locator('[data-screen=setup] button.btn-primary');
  await deal.click();
  await p.locator('#app[data-state=READY]').waitFor({ timeout: 20000 });
  await p.getByRole('button', { name: t.line }).click();
  await p.locator('#app[data-flow=Ready]').waitFor({ timeout: 20000 });
  await p.getByRole('button', { name: t.start }).click();
  const skip = p.getByRole('button', { name: t.skip });
  await Promise.race([skip.waitFor({ timeout: 60000 }).then(() => skip.click()).catch(() => {}), p.locator('#app[data-flow=Podium]').waitFor({ timeout: 60000 })]);
  await p.locator('#app[data-flow=Podium]').waitFor({ timeout: 60000 });
  await p.waitForTimeout(1500);
  if (lang === 'vi') for (const d of ['A', 'B', 'C']) await shot(p, 'podium', d, lang, `dir-${d}-podium`, [[1920, 1080]]);
  await shot(p, 'podium', 'A', lang, 'A-podium');
  await p.setViewportSize({ width: 1920, height: 1080 });
  await p.locator('[data-screen=podium] button.btn-signal').click();
  await p.locator('[data-screen=results]').waitFor({ state: 'visible' });
  await p.waitForTimeout(500);
  if (lang === 'vi') for (const d of ['B', 'C']) await shot(p, 'results', d, lang, `dir-${d}-results`, [[1920, 1080]]);
  await shot(p, 'results', 'A', lang, 'A-results');
  await p.close();
}
writeFileSync(DIR + 'shots/checks.json', JSON.stringify(checks, null, 1) + '\n');
console.log(JSON.stringify(checks.map((c) => [c.shot, c.missed.length, c.greetingOverlaps.length, c.decorOverlaps.length, c.duplicateButtonNames.length, c.scrollX])));
await b.close();
