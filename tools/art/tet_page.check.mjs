// Opens a review page in a headless browser and uses every control. node tet_page.check.mjs REPO PAGE.html OUTFIT_ID
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const [repo, file, rid] = process.argv.slice(2);
const { chromium } = createRequire(repo + '/package.json')('@playwright/test');
let bad = 0;
const ok = (name, fine, extra = '') => { console.log((fine ? 'ok   ' : 'FAIL ') + 'page: ' + name, extra); if (!fine) bad++; };
const browser = await chromium.launch({ headless: true });
const open = async (options) => {
  const page = await (await browser.newContext({ viewport: { width: 1360, height: 1000 }, ...options })).newPage();
  page.log = [];
  page.on('console', (m) => { if (!m.text().includes('willReadFrequently')) page.log.push(m.text()); });
  page.on('pageerror', (e) => page.log.push('ERROR ' + e));
  page.on('request', (r) => { if (!/^(data|blob|file):/.test(r.url())) page.log.push('REQUEST ' + r.url()); });
  await page.goto(pathToFileURL(file).href);
  await page.waitForSelector('body[data-ready="2"]', { timeout: 60000 });
  return page;
};
const p = await open({});
const state = () => p.evaluate(() => ({ role: S.role, frame: S.frame, playing: S.playing, speed: S.speed, off: [...S.off], ready: !!D.roles[S.role].seen }));
const hash = (id) => p.evaluate((i) => { const c = document.getElementById(i), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let h = 0; for (const v of d) h = (h * 31 + v) | 0; return h; }, id);
const rows = () => p.locator('#roles li:visible').count();
const pick = async (id) => { await p.fill('#q', id); await p.click(`#roles button[data-id=${id}]`); await p.waitForFunction((i) => S.role === i && D.roles[i].seen, id); await p.fill('#q', ''); };
ok('195 characters', await rows() === 195);
const f0 = (await state()).frame; let moved = false;
for (let i = 0; i < 12; i++) { await p.waitForTimeout(90); moved ||= (await state()).frame !== f0; }
ok('plays', moved);
await p.click('#play'); const a = (await state()).frame; await p.waitForTimeout(300);
ok('pauses', !(await state()).playing && (await state()).frame === a);
await p.click('#next'); ok('next frame', (await state()).frame === (a + 1) % 8);
await p.click('#prev'); ok('previous frame', (await state()).frame === a);
await p.locator('#frame').fill('3'); ok('frame slider', await p.textContent('#fno') === '4 of 8');
await p.locator('#speed').selectOption('.5'); ok('speed', (await state()).speed === 0.5);
await p.fill('#q', rid); ok('search by id', await rows() === 1);
await p.fill('#q', 'tiên tri'); ok('search by Vietnamese name', await rows() >= 1);
const [suite, item, name] = await p.evaluate((i) => [D.roles[i].suite, Object.values(D.roles[i].items).find((x) => x.item).item, D.roles[i].name], rid);
for (const [k, v] of [['suite', suite], ['item', item], ['name', name]]) { await p.fill('#q', v); ok('search by ' + k, await p.locator(`#roles li:visible button[data-id=${rid}]`).count() === 1, v); }
await p.fill('#q', '');
const outfits = await p.evaluate(() => Object.values(D.roles).filter((r) => !r.kit).length);
await p.locator('#has').selectOption('outfit'); ok('only outfits', await rows() === outfits, outfits);
await p.locator('#has').selectOption('kit'); ok('only kits', await rows() === 195 - outfits);
await p.locator('#has').selectOption(''); await p.locator('#fac').selectOption('WEREWOLF'); ok('faction filter', await rows() === 55); await p.locator('#fac').selectOption('');
await pick(rid);
await p.locator('#clip').selectOption('run'); await p.locator('#frame').fill('3');
const whole = await hash('eb');
for (const box of await p.locator('#slots input:enabled').all()) { const id = await box.getAttribute('id'); await box.uncheck(); const without = await hash('eb'); await box.check(); ok(id + ' switch', without !== whole && await hash('eb') === whole); }
await p.click('#none'); await p.waitForTimeout(50); ok('all off shows the original', await p.evaluate((i) => !!D.roles[i].mount, rid) || await hash('eb') === await hash('ob'));
await p.click('#all'); await p.waitForTimeout(50); ok('all on', await hash('eb') === whole);
const looks = new Set(); for (const v of ['classic', 'blossom', 'jade']) { await p.locator('#style').selectOption(v); looks.add(await hash('eb')); } ok('three styles', looks.size === 3); await p.locator('#style').selectOption('');
for (const c of ['idle', 'run', 'victory', 'defeat', 'celebrate']) { await p.locator('#clip').selectOption(c); const seen = new Set(); for (let i = 0; i < 8; i++) { await p.locator('#frame').fill('' + i); seen.add(await hash('eb')); } ok('clip ' + c, seen.size === 8); }
const layers = await p.evaluate(async () => { let n = 0; const miss = []; for (const [id, r] of Object.entries(D.roles)) { if (r.kit) continue; await load(id); for (const c of D.clips) for (let f = 0; f < 8; f++) { const mk = () => { const k = document.createElement('canvas'); k.width = k.height = 128; const x = k.getContext('2d', { willReadFrequently: true }); x.imageSmoothingEnabled = false; return x; }; const x = mk(), y = mk(); x.drawImage(r.seen.eq[c], f * 128, 0, 128, 128, 0, 0, 128, 128); drawLayers(y, 1, id, c, f, r.style, new Set()); const u = x.getImageData(0, 0, 128, 128).data, v = y.getImageData(0, 0, 128, 128).data; n++; if (u.some((q, i) => q !== v[i])) miss.push(id + c + f); } } return [n, miss.slice(0, 4)]; });
ok('the switches redraw the packed frames exactly', layers[1].length === 0 && layers[0] > 0, layers);
const kit = await p.evaluate(() => Object.keys(D.roles).find((r) => D.roles[r].kit));
if (kit) { await pick(kit); ok('a kit is named as one', await p.textContent('#eqcap') === 'New Year kit' && await p.locator('#slots input:enabled').count() === 0); const c = await hash('eb'); ok('and drawn', c !== 0 && await hash('ob') !== c); }
const c1 = await hash('crowd'); await p.locator('#ceq').uncheck(); ok('crowd switch', await hash('crowd') !== c1); await p.locator('#ceq').check(); await p.locator('#cgap').check();
await p.evaluate(() => document.activeElement.blur()); const k = await state();
await p.keyboard.press('ArrowRight'); ok('key Right', (await state()).frame === (k.frame + 1) % 8); await p.keyboard.press('ArrowLeft');
await p.keyboard.press('ArrowDown'); await p.waitForTimeout(150); ok('key Down', (await state()).role !== k.role); await p.keyboard.press(' '); ok('key Space', (await state()).playing);
await p.setViewportSize({ width: 390, height: 844 }); ok('fits 390 px', await p.evaluate(() => document.documentElement.scrollWidth) <= 390);
const q = await open({ reducedMotion: 'reduce' }); const g = await q.evaluate(() => S.frame); await q.waitForTimeout(400);
ok('reduced motion starts still', await q.evaluate(() => !S.playing) && await q.evaluate(() => S.frame) === g);
ok('clean console, nothing loaded from outside', !p.log.length && !q.log.length, [...p.log, ...q.log].slice(0, 3));
await browser.close();
process.exit(bad ? 1 : 0);
