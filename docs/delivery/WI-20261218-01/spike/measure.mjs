// WI-20261218-01 same-sitting measurement (AC-FE-01, AC-FE-07), copied from WI-20261211-01's measure-7a.mjs.
// Headed Chrome at 1920x1080, 200 runners, the 60 s and 300 s presets, seeds 1 to 3, the leader followed and a found
// runner followed (--full: through the product's search; else find=5). Builds the head, serves it with vite preview on
// port 4180 and runs each race in its own browser. The JS base is the journey's recorded 8c2f911 figure (A-463); no
// merge base is built. Writes measure-<label>.json and measure-<label>-report.md beside this file, and with --shots the
// four held views to ../evidence/fe/shapes-<label>-<view>.png.
// Usage: node docs/delivery/WI-20261218-01/spike/measure.mjs --label <name> [--full] [--quick] [--shots] [--compare <label>]
//   --quick    one 60 s race per mode with seed 1, to check the script; the report says QUICK and is not the gate.
//   --compare  the after run's verdict against measure-<label>.json from the same sitting: one NOT-WORSE line.
// Always exits 0: the report's NOT-WORSE line is the verdict. Run it under caffeinate -dimsu with nothing else running (A-464).
import { chromium } from '@playwright/test';
import { execSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { crc32, deflateSync, gzipSync, inflateSync } from 'node:zlib';

const HERE = resolve(import.meta.dirname);
const ROOT = resolve(HERE, '../../../..');
const EVIDENCE = resolve(HERE, '../evidence/fe');
const arg = (k) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : null);
const full = process.argv.includes('--full');
const quick = process.argv.includes('--quick');
const shots = process.argv.includes('--shots');
const label = arg('--label');
const compareTo = arg('--compare');
if (!label || !/^[a-z0-9-]+$/.test(label)) {
  console.error('--label <name> is required (a-z, 0-9, -)');
  process.exit(0);
}
const PORT = 4180;
const clocks = quick ? [60] : [60, 300];
const seeds = quick ? [1] : [1, 2, 3];
const modes = full ? ['leader', 'search'] : ['leader', 'find5'];
const NFR40 = { median: 108, low1: 86, peakTextureMB: 62 }; // A-460
const DROP = { median: 1, low1: 3 }; // A-461
const LEAD = { slowMs: 33, maxSlowWindows: 1, run: 3, worstMs: 50 }; // A-462
const JS_BYTES = 64_213; // A-463, Brief v2 Q-103: the growth measured at 0b1bff7 (62.7 KB), for this item only
const URL = `http://127.0.0.1:${PORT}/arena.html`;
const sh = (cmd, cwd = ROOT) => execSync(cmd, { cwd, stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8' });
const LAUNCH = {
  channel: 'chrome',
  headless: false,
  args: ['--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'],
};

const gzJs = (dir) =>
  readdirSync(join(dir, 'dist/assets'))
    .filter((f) => f.endsWith('.js'))
    .reduce((a, f) => a + gzipSync(readFileSync(join(dir, 'dist/assets', f))).length, 0);

// --- PNG decode and encode (8-bit RGB or RGBA, not interlaced: what Chrome's screenshots are) for the pixel counts ---
function decodePng(buf) {
  let p = 8;
  let w = 0, h = 0, depth = 0, type = 0, interlace = 0;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p);
    const kind = buf.toString('ascii', p + 4, p + 8);
    const data = buf.subarray(p + 8, p + 8 + len);
    if (kind === 'IHDR') [w, h, depth, type, interlace] = [data.readUInt32BE(0), data.readUInt32BE(4), data[8], data[9], data[12]];
    else if (kind === 'IDAT') idat.push(data);
    else if (kind === 'IEND') break;
    p += 12 + len;
  }
  if (depth !== 8 || interlace !== 0 || (type !== 2 && type !== 6)) throw new Error(`unsupported PNG: depth ${depth}, colour type ${type}, interlace ${interlace}`);
  const bpp = type === 6 ? 4 : 3;
  const stride = w * bpp;
  const raw = inflateSync(Buffer.concat(idat));
  const rgba = Buffer.alloc(w * h * 4);
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < h; y++) {
    const filter = raw[y * (stride + 1)];
    const line = Buffer.from(raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? line[i - bpp] : 0;
      const b = prev[i];
      const c = i >= bpp ? prev[i - bpp] : 0;
      const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
      const add = filter === 0 ? 0 : filter === 1 ? a : filter === 2 ? b : filter === 3 ? (a + b) >> 1 : pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      line[i] = (line[i] + add) & 255;
    }
    for (let x = 0; x < w; x++) {
      for (let k = 0; k < bpp; k++) rgba[(y * w + x) * 4 + k] = line[x * bpp + k];
      if (bpp === 3) rgba[(y * w + x) * 4 + 3] = 255;
    }
    prev = line;
  }
  return { w, h, rgba };
}
function encodePng({ w, h, rgba }) {
  const chunk = (kind, data) => {
    const head = Buffer.alloc(8);
    head.writeUInt32BE(data.length, 0);
    head.write(kind, 4, 'ascii');
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])) >>> 0, 0);
    return Buffer.concat([head, data, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0);
  ihdr.writeUInt32BE(h, 4);
  ihdr.set([8, 6, 0, 0, 0], 8);
  const raw = Buffer.alloc(h * (w * 4 + 1));
  for (let y = 0; y < h; y++) rgba.copy(raw, y * (w * 4 + 1) + 1, y * w * 4, (y + 1) * w * 4);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
/** Pixels whose RGBA bytes differ; a size change counts every pixel. With `diffPath`, writes a diff PNG (red = differs). */
function pixelDiff(fileA, fileB, diffPath) {
  const a = decodePng(readFileSync(fileA));
  const b = decodePng(readFileSync(fileB));
  if (a.w !== b.w || a.h !== b.h) return Math.max(a.w * a.h, b.w * b.h);
  let n = 0;
  const out = Buffer.from(b.rgba);
  for (let i = 0; i < a.rgba.length; i += 4) {
    if (a.rgba.readUInt32BE(i) !== b.rgba.readUInt32BE(i)) {
      n++;
      out.set([255, 0, 0, 255], i);
    }
  }
  if (n > 0 && diffPath) writeFileSync(diffPath, encodePng({ w: b.w, h: b.h, rgba: out }));
  return n;
}
// self-check: the codec round-trips a small image byte for byte
{
  const img = { w: 3, h: 2, rgba: Buffer.from(Array.from({ length: 24 }, (_, i) => (i * 37) & 255)) };
  const back = decodePng(encodePng(img));
  if (back.w !== 3 || back.h !== 2 || !back.rgba.equals(img.rgba)) throw new Error('PNG codec self-check failed');
}

const waitFrames = (page, n) =>
  page.evaluate((count) => new Promise((r) => { let left = count; const f = () => (--left <= 0 ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);

/** AC-FE-01 b: four held views on the start line, reduced motion, each shot twice 2 frames apart. */
async function heldViews() {
  mkdirSync(EVIDENCE, { recursive: true });
  const browser = await chromium.launch(LAUNCH);
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(`${URL}?n=40&seed=7&clock=60&lang=en&hold=1`);
  await page.getByTestId('harness-status').filter({ hasText: /^Racing/ }).waitFor({ timeout: 60_000 });
  const canvas = await page.locator('canvas').boundingBox();
  const s = canvas.width / 1280; // the 1280x720 stage, scaled to fit
  const out = {};
  for (const [view, center] of [['shadows', 0.02], ['ring', 0.02], ['trees', 0.3], ['bar', 0.5]]) {
    if (view === 'ring') {
      const name = await page.evaluate(() => window.__arenaTest.participants()[4].name);
      await page.getByTestId('find-input').fill(name);
      await page.getByTestId('find-input').press('Enter');
      await page.getByTestId('find-input').blur();
    }
    await page.evaluate((c) => window.__arenaTest.viewAt(c), center);
    await waitFrames(page, 3);
    // the bottom band (stage y 656 to 720, BAND_Y in scenery-draw.ts) for the bar; the whole viewport otherwise
    const clip = view === 'bar' ? { x: canvas.x, y: canvas.y + 656 * s, width: canvas.width, height: 64 * s } : undefined;
    const a = await page.screenshot({ clip });
    await waitFrames(page, 2);
    const b = await page.screenshot({ clip });
    const file = join(EVIDENCE, `shapes-${label}-${view}.png`);
    writeFileSync(file, a);
    const row = { file: `evidence/fe/shapes-${label}-${view}.png`, stable: a.equals(b) };
    if (view === 'ring') row.followed = await page.evaluate(() => window.__arenaTest.trace().followed);
    if (view === 'bar') {
      const r = await page.locator('.ar-window').boundingBox();
      const barMid = canvas.x + (470 + 770 / 2) * s; // BAR_X + BAR_W / 2 (overlay.ts)
      row.rect = r;
      row.rectInShot = !!r && r.x >= clip.x && r.x + r.width <= clip.x + clip.width && r.y >= clip.y && r.y + r.height <= clip.y + clip.height;
      row.rectMidBar = !!r && r.x <= barMid && barMid <= r.x + r.width;
    }
    out[view] = row;
  }
  await browser.close();
  return out;
}

console.error('building the head');
sh('pnpm build');
const head = { ref: sh('git rev-parse --short HEAD').trim(), gzipBytes: gzJs(ROOT) };
const base = JSON.parse(readFileSync(join(ROOT, 'docs/delivery/WI-20261211-01/spike/merge-base-js-8c2f911.json'), 'utf8'));
const bootTime = sh('sysctl -n kern.boottime').trim();

const server = spawn('pnpm', ['exec', 'vite', 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], { cwd: ROOT, stdio: 'ignore', detached: true });
const stop = () => {
  try {
    process.kill(-server.pid, 'SIGTERM');
  } catch {}
};
process.on('exit', stop);
for (let i = 0; i < 60; i++) {
  try {
    if ((await fetch(URL)).ok) break;
  } catch {}
  await new Promise((r) => setTimeout(r, 500));
}

const OUT = join(HERE, `measure-${label}.json`);
const result = { label, full, quick, chromeVersion: '', bootTime, head, base, shots: null, rows: [] };
const save = () => writeFileSync(OUT, JSON.stringify(result, null, 2));
if (shots) {
  result.shots = await heldViews();
  save();
}
for (const clock of clocks) {
  for (const mode of modes) {
    for (const seed of seeds) {
      const browser = await chromium.launch(LAUNCH);
      result.chromeVersion = browser.version();
      const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
      const query = `n=200&seed=${seed}&clock=${clock}&lang=vi${mode === 'find5' ? '&find=5' : ''}`;
      const t0 = Date.now();
      await page.goto(`${URL}?${query}`);
      if (mode === 'search') {
        // 2 s after GO, the runner ranked 5th then is followed through the product's find field (type its number, Enter)
        await page.getByTestId('arena-status').filter({ hasText: 'Đang diễn ra' }).waitFor({ timeout: 60_000 });
        await page.waitForTimeout(2000);
        const lane = Number(await page.locator('ol [data-testid=leaderboard-row]').nth(4).getAttribute('data-lane'));
        await page.getByTestId('find-input').fill(String(lane + 1));
        await page.getByTestId('find-input').press('Enter');
        await page.getByTestId('find-input').blur();
      }
      let perf = null;
      let timedOut = false;
      while (!perf) {
        await page.waitForTimeout(500);
        perf = await page.evaluate(() => window.__arenaPerf ?? null);
        if (Date.now() - t0 > (clock + 120) * 1000) {
          timedOut = true;
          break;
        }
      }
      const row = { clock, mode, seed, query, timedOut, wallSeconds: (Date.now() - t0) / 1000, ...(perf ?? {}) };
      result.rows.push(row);
      console.log(JSON.stringify({ clock, mode, seed, median: row.medianFps, low1: row.low1Fps, timedOut }));
      save();
      await browser.close();
    }
  }
}
stop();

// --- report ---
const mb = (b) => (b / 1e6).toFixed(1);
const kb = (b) => (b / 1024).toFixed(1);
const modeName = (m) => (m === 'find5' ? 'find=5' : m === 'search' ? 'found (search)' : 'leader');
const expected = clocks.length * modes.length * seeds.length;
const lead = (r) => {
  const w = r.leadWindows ?? [];
  return {
    banners: w.length,
    worst: Math.max(0, ...w.map((x) => x.worstMs)),
    slowWindows: w.filter((x) => x.worstMs >= LEAD.slowMs).length,
    run: Math.max(0, ...w.map((x) => x.longestRun33)),
  };
};
const summary = (rows) => {
  const settings = {};
  for (const r of rows) {
    const k = `${r.clock} s · ${modeName(r.mode)}`;
    const s = (settings[k] ??= { median: Infinity, low1: Infinity });
    s.median = Math.min(s.median, r.medianFps ?? 0);
    s.low1 = Math.min(s.low1, r.low1Fps ?? 0);
  }
  const l = rows.map(lead);
  return {
    complete: rows.length === expected && rows.every((r) => !r.timedOut && Array.isArray(r.leadWindows) && r.leadWindows.length === r.leadBanners),
    median: Math.min(...rows.map((r) => r.medianFps ?? 0)),
    low1: Math.min(...rows.map((r) => r.low1Fps ?? 0)),
    peakMB: Math.max(...rows.map((r) => r.peakTextureBytes ?? 0)) / 1e6,
    settings,
    slowWindows: l.reduce((a, x) => a + x.slowWindows, 0),
    run: Math.max(0, ...l.map((x) => x.run)),
    worstLead: Math.max(0, ...l.map((x) => x.worst)),
    longFrames: rows.reduce((a, r) => a + (r.longFrames ?? 0), 0),
  };
};
const now = summary(result.rows);
const raceTable = result.rows
  .map((r) => { const l = lead(r); return `| ${r.clock} s | ${modeName(r.mode)} | ${r.seed} | ${r.medianFps?.toFixed(1)} | ${r.low1Fps?.toFixed(1)} | ${mb(r.peakTextureBytes ?? 0)} | ${r.racingFrames} | ${r.longFrames} | ${l.banners} | ${l.worst.toFixed(1)} | ${l.slowWindows} | ${l.run} | ${r.timedOut ? 'yes' : 'no'} |`; })
  .join('\n');
const shotLines = result.shots
  ? Object.entries(result.shots)
      .map(([v, s]) => `| ${v} | \`${s.file}\` | ${s.stable ? 'stable (two shots 2 frames apart are byte-equal)' : '**UNSTABLE: the two shots differ**'} | ${v === 'bar' ? `window rectangle in the shot: ${s.rectInShot ? 'yes' : '**no**'}; over the bar's midpoint: ${s.rectMidBar ? 'yes' : '**no**'}` : v === 'ring' ? `followed lane ${s.followed}` : ''} |`)
      .join('\n')
  : '';

let verdict = '';
let compareSection = '';
if (compareTo) {
  const before = JSON.parse(readFileSync(join(HERE, `measure-${compareTo}.json`), 'utf8'));
  const was = summary(before.rows);
  const rows = []; // [bound, baseline, after, target, pass]
  const sameSitting = before.chromeVersion === result.chromeVersion && before.bootTime === result.bootTime;
  rows.push(['A-464 same sitting (Chrome version, boot time)', `${before.chromeVersion}, ${before.bootTime}`, `${result.chromeVersion}, ${result.bootTime}`, 'equal', sameSitting]);
  rows.push(['A-460 all races complete', `${before.rows.length}/${expected}`, `${result.rows.length}/${expected}`, 'all, no timeout', now.complete]);
  rows.push(['A-460 lowest median fps', was.median.toFixed(1), now.median.toFixed(1), `≥ ${NFR40.median}`, now.median >= NFR40.median]);
  rows.push(['A-460 lowest 1% low fps', was.low1.toFixed(1), now.low1.toFixed(1), `≥ ${NFR40.low1}`, now.low1 >= NFR40.low1]);
  rows.push(['A-460 peak texture MB', was.peakMB.toFixed(1), now.peakMB.toFixed(1), `≤ ${NFR40.peakTextureMB}`, now.peakMB <= NFR40.peakTextureMB]);
  for (const [k, s] of Object.entries(now.settings)) {
    const b = was.settings[k];
    rows.push([`A-461 ${k}: lowest median fps`, b ? b.median.toFixed(1) : 'missing', s.median.toFixed(1), b ? `≥ ${(b.median - DROP.median).toFixed(1)}` : 'n/a', !!b && s.median >= b.median - DROP.median]);
    rows.push([`A-461 ${k}: lowest 1% low fps`, b ? b.low1.toFixed(1) : 'missing', s.low1.toFixed(1), b ? `≥ ${(b.low1 - DROP.low1).toFixed(1)}` : 'n/a', !!b && s.low1 >= b.low1 - DROP.low1]);
  }
  rows.push([`A-462 lead windows with a frame ≥ ${LEAD.slowMs} ms (all races)`, String(was.slowWindows), String(now.slowWindows), `≤ ${LEAD.maxSlowWindows}`, now.slowWindows <= LEAD.maxSlowWindows]);
  rows.push([`A-462 longest run of frames over ${LEAD.slowMs} ms in a lead window`, String(was.run), String(now.run), `< ${LEAD.run}`, now.run < LEAD.run]);
  rows.push(['A-462 worst lead-window frame ms', was.worstLead.toFixed(1), now.worstLead.toFixed(1), `< ${LEAD.worstMs}`, now.worstLead < LEAD.worstMs]);
  const added = result.head.gzipBytes - base.gzipBytes;
  rows.push([`A-463 gzipped JS added over \`${base.ref}\` (${base.gzipBytes} B)`, `${kb(before.head.gzipBytes - base.gzipBytes)} KB`, `${kb(added)} KB`, `≤ ${kb(JS_BYTES)} KB (${JS_BYTES} B)`, added <= JS_BYTES]);
  rows.push([`A-463 gzipped JS growth over \`3b4f32c\` (${before.head.gzipBytes} B, built at the baseline's \`${before.head.ref}\`, whose src, e2e, package.json and pnpm-lock.yaml equal 3b4f32c's)`, '0.0 KB', `${kb(result.head.gzipBytes - before.head.gzipBytes)} KB`, 'reported, not bounded', true]);
  for (const v of ['shadows', 'ring', 'trees', 'bar']) {
    const a = before.shots?.[v];
    const b = result.shots?.[v];
    let n = null;
    if (a && b) n = pixelDiff(join(HERE, '..', a.file), join(HERE, '..', b.file), join(EVIDENCE, `shapes-diff-${v}.png`));
    const ok = n === 0 && a.stable && b.stable && (v !== 'bar' || (a.rectInShot && b.rectInShot));
    rows.push([`AC-FE-05 c pixels differing, \`${v}\``, a ? (a.stable ? 'stable' : 'unstable') : 'no shot', n === null ? 'no shot' : `${n} px${b.stable ? '' : ' (unstable)'}`, '0', ok]);
  }
  const pass = rows.every((r) => r[4]);
  verdict = `NOT-WORSE: ${pass ? 'PASS' : 'FAIL'}`;
  const worst = result.rows
    .flatMap((r) => (r.leadWindows ?? []).map((w) => ({ race: `${r.clock} s ${modeName(r.mode)} seed ${r.seed}`, ...w })))
    .sort((x, y) => y.worstMs - x.worstMs)[0];
  compareSection = `## After against \`${compareTo}\` (same sitting)

| Bound | Baseline | After | Target | Pass |
|---|---|---|---|---|
${rows.map((r) => `| ${r[0]} | ${r[1]} | ${r[2]} | ${r[3]} | ${r[4] ? 'yes' : '**no**'} |`).join('\n')}

Every frame over 50 ms in the whole race (informational; A-462 bounds the lead windows): baseline ${was.longFrames}, after ${now.longFrames}.
${worst ? `\nWorst lead window of the after run: ${worst.race}, banner at ${worst.atMs} ms, worst frame ${worst.worstMs.toFixed(1)} ms, frames: ${worst.frames.map((f) => f.toFixed(1)).join(', ')}\n` : ''}
A non-zero pixel count writes \`evidence/fe/shapes-diff-<view>.png\` (red: pixels that differ).

${verdict}
`;
}

const report = `# Measurement \`${label}\` (WI-20261218-01${quick ? ', QUICK run: not the gate' : ''})
${verdict ? `\n**${verdict}** (against \`${compareTo}\`; the bounds are in the last section)\n` : ''}
Measured on \`${head.ref}\` (the commit that holds this report comes after it) · Chrome ${result.chromeVersion} headed, 1920x1080, 200 runners · Mac booted \`${bootTime}\` · ${new Date().toISOString()}

Settings: ${clocks.join(' s and ')} s clocks, seeds ${seeds.join(', ')}, followed: ${modes.map(modeName).join(' and ')}. Gzipped JS ${head.gzipBytes} B at \`${head.ref}\`: ${kb(head.gzipBytes - base.gzipBytes)} KB over ${base.gzipBytes} B at \`${base.ref}\` (the journey's recorded figure). IDs (A, AC, DRV) are the Brief's: \`docs/delivery/WI-20261218-01/solution-brief.md\`.

| Clock | Follow | Seed | Median fps | 1% low | Texture MB | Frames | Frames > 50 ms | Banners | Worst lead ms | Lead windows ≥ 33 ms | Longest run > 33 ms | Timed out |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
${raceTable}
${result.shots ? `\n## Held views (AC-FE-01 b)\n\n\`arena.html?n=40&seed=7&clock=60&lang=en&hold=1\`, reduced motion, camera by \`viewAt\`: shadows 0.02, ring 0.02 after the 5th runner's name in the find field, trees 0.3, bar 0.5 (the bottom band).\n\n| View | File | Stability | Check |\n|---|---|---|---|\n${shotLines}\n` : ''}
${compareSection}
Raw rows: \`measure-${label}.json\`.
`;
writeFileSync(join(HERE, `measure-${label}-report.md`), report);
if (verdict) console.log(verdict);
process.exit(0);
