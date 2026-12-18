// Task 7.a measurement (AC-FE-04 b to d, A-381), copied from WI-20261210-01's measure-6a.mjs with the scenery fields:
// headed Chrome at 1920x1080, 200 runners, the 60 s and 300 s presets, seeds 1 to 3, the leader followed and `find=5`.
// Self-contained: builds, serves the build with vite preview on port 4180, runs the 12 races one browser each, builds the
// merge base once to compare gzipped JavaScript (A-388), and writes the JSON rows and the report next to this file.
// Usage: node docs/delivery/WI-20261211-01/spike/measure-7a.mjs [--full] [--quick]
//   --full   Task 7.b: writes task-7b-report.md (all five settings, Stories 7.2 to 7.6) instead of task-7a-report.md.
//   --quick  one 60 s race per mode with seed 1, to check the script; the report says QUICK and is not the gate.
// Run it under caffeinate -dimsu with nothing else running on the Mac (A-381).
import { chromium } from '@playwright/test';
import { execSync, spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

const HERE = resolve(import.meta.dirname);
const ROOT = resolve(HERE, '../../../..');
const full = process.argv.includes('--full');
const quick = process.argv.includes('--quick');
const PORT = 4180;
const clocks = quick ? [60] : [60, 300];
const seeds = quick ? [1] : [1, 2, 3];
const modes = full ? ['leader', 'search'] : ['leader', 'find5']; // 7.b: a found runner through the product's search (AC-FE-15 a)
const BOUNDS = { median: 108, low1: 86, peakTextureMB: 62 }; // NFR-40 (DRV-02), R-011 / DRV-03
const LEAD = { worstMs: 33, run: 3 }; // AC-FE-20 b2, DRV-13 proposed (Q-78, A-446): worst < 33 ms, no run of 3+ over 33 ms
const URL = `http://127.0.0.1:${PORT}/arena.html`;
const sh = (cmd, cwd = ROOT) => execSync(cmd, { cwd, stdio: ['ignore', 'pipe', 'inherit'], encoding: 'utf8' });
// A-388: the merge base with main, so work merged into main after 267ef30 (WI-20261216-01, the music picker) is not counted
const BASE_REF = sh('git merge-base HEAD main').trim().slice(0, 7);

const gzJs = (dir) =>
  readdirSync(join(dir, 'dist/assets'))
    .filter((f) => f.endsWith('.js'))
    .reduce((a, f) => a + gzipSync(readFileSync(join(dir, 'dist/assets', f))).length, 0);

/** A-388: gzipped dist/assets/*.js at the merge base, built once from `git archive` and cached beside this script. */
function baseJs() {
  const cache = join(HERE, BASE_REF === '267ef30' ? 'merge-base-js.json' : `merge-base-js-${BASE_REF}.json`);
  if (existsSync(cache)) return JSON.parse(readFileSync(cache, 'utf8'));
  const dir = mkdtempSync(join(tmpdir(), 'wi11-base-'));
  try {
    sh(`git archive ${BASE_REF} | tar -x -C "${dir}"`);
    sh('pnpm install --frozen-lockfile --prefer-offline --silent', dir);
    sh('pnpm exec vite build --logLevel error', dir);
    const out = { ref: BASE_REF, gzipBytes: gzJs(dir) };
    writeFileSync(cache, JSON.stringify(out, null, 2));
    return out;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

console.error('building the head and the merge base');
sh('pnpm build');
const head = { ref: sh('git rev-parse --short HEAD').trim(), gzipBytes: gzJs(ROOT) };
const base = baseJs();
const addedImages = sh(`git diff --name-only --diff-filter=A ${BASE_REF} -- public/`).split('\n').filter((f) => /\.(png|webp|jpe?g|gif|svg|avif)$/i.test(f));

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

const rows = [];
let chromeVersion = '';
for (const clock of clocks) {
  for (const mode of modes) {
    for (const seed of seeds) {
      const browser = await chromium.launch({
        channel: 'chrome',
        headless: false,
        args: ['--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'],
      });
      chromeVersion = browser.version();
      const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
      const query = `n=200&seed=${seed}&clock=${clock}&lang=vi${mode === 'find5' ? '&find=5' : ''}`;
      const t0 = Date.now();
      await page.goto(`${URL}?${query}`);
      if (mode === 'search') {
        // AC-FE-15 a: 2 s after GO, the runner ranked 5th then is followed through the product's find field (type its
        // number, Enter), as Task 6.a's find=5 held it
        await page.getByTestId('arena-status').filter({ hasText: 'Đang diễn ra' }).waitFor({ timeout: 60_000 });
        await page.waitForTimeout(2000);
        const lane = Number(await page.locator('ol [data-testid=leaderboard-row]').nth(4).getAttribute('data-lane'));
        await page.getByTestId('find-input').fill(String(lane + 1));
        await page.getByTestId('find-input').press('Enter');
        await page.getByTestId('find-input').blur();
      }
      let perf = null;
      let timedOut = false;
      let shot = false;
      while (!perf) {
        await page.waitForTimeout(500);
        perf = await page.evaluate(() => window.__arenaPerf ?? null);
        if (!shot && seed === 1 && Date.now() - t0 > 3000 + clock * 500) {
          await page.screenshot({ path: join(HERE, `task7a-${clock}s-${mode}-racing.png`) });
          shot = true;
        }
        if (Date.now() - t0 > (clock + 120) * 1000) {
          timedOut = true;
          break;
        }
      }
      const row = { clock, mode, seed, query, timedOut, wallSeconds: (Date.now() - t0) / 1000, ...(perf ?? {}) };
      rows.push(row);
      console.log(JSON.stringify({ clock, mode, seed, median: row.medianFps, low1: row.low1Fps, timedOut }));
      writeFileSync(join(HERE, full ? 'task-7b-mac.json' : 'task-7a-mac.json'), JSON.stringify({ chromeVersion, head, base, rows }, null, 2));
      await browser.close();
    }
  }
}
stop();

const mb = (b) => (b / 1e6).toFixed(1);
const ok = (r) => !r.timedOut && r.medianFps >= BOUNDS.median && r.low1Fps >= BOUNDS.low1 && r.peakTextureBytes / 1e6 <= BOUNDS.peakTextureMB;
const pass = rows.length === clocks.length * modes.length * seeds.length && rows.every(ok);
// AC-FE-20 a, b2: the 500 ms after each lead banner, per race
const lead = (r) => {
  const w = r.leadWindows ?? [];
  return { banners: w.length, worst: Math.max(0, ...w.map((x) => x.worstMs)), over33: w.reduce((a, x) => a + x.over33, 0), run: Math.max(0, ...w.map((x) => x.longestRun33)) };
};
// RV-FE-S5-02: a hook that publishes no windows fails; a race with no banner still passes
const leadOk = (r) => !r.timedOut && Array.isArray(r.leadWindows) && r.leadWindows.length === r.leadBanners && lead(r).worst < LEAD.worstMs && lead(r).run < LEAD.run;
const leadPass = rows.length === clocks.length * modes.length * seeds.length && rows.every(leadOk);
const addedKB = (head.gzipBytes - base.gzipBytes) / 1024;
const date = new Date().toISOString().slice(0, 10);
const table = rows
  .map((r) => `| ${r.clock} s | ${r.mode === 'find5' ? 'find=5' : r.mode === 'search' ? 'found (search)' : 'leader'} | ${r.seed} | ${r.medianFps?.toFixed(1)} | ${r.low1Fps?.toFixed(1)} | ${mb(r.peakTextureBytes ?? 0)} | ${r.tagCollisionFrames} | ${r.keyTagMissingFrames} | ${r.visibleTagsMean?.toFixed(1)} | ${r.racingFrames} | ${r.over20Share?.toFixed(3)} | ${ok(r) ? 'yes' : 'no'} |`)
  .join('\n');
const report = `# Task ${full ? '7.b' : '7.a'} report (WI-20261211-01${quick ? ', QUICK run: not the gate' : ''}): NFR-40 ${pass ? 'PASS' : 'FAIL'} · Lead frames ${leadPass ? 'PASS' : 'FAIL'} · NFR-48 NOT RUN (Virgo's viewer tests)

**NFR-40: ${pass ? 'PASS' : 'FAIL'}** · **Lead frames: ${leadPass ? 'PASS' : 'FAIL'}** · **NFR-48: NOT RUN** · measured on \`${head.ref}\` (the commit that holds this report comes after it) · Chrome ${chromeVersion} headed, 1920x1080, 200 runners · ${date}

${full ? 'All five settings and Stories 7.2 to 7.6: two-line tags on (role cap 22), the v4 band (O1), the leader followed and a found runner followed through the product\'s search.' : 'Band geometry: design O1 (AC-FE-18, rows at 476 + 101 r px at 1080p). Drawn: S2 Cánh đồng lúa, the S2-to-S3 blend, S3 Bờ sông, the halfway bridge with its "50%" banner chip, the egret and the sampan, on the baseline tags, markers and find. S1, S4 and S5 are the built village until Virgo\'s go (Q-56).'}

IDs (NFR, R, DRV, A, Q) are defined in the Brief: \`docs/delivery/WI-20261211-01/solution-brief.md\`.

| Bound | Target | Result |
|---|---|---|
| NFR-40 median fps | ≥ ${BOUNDS.median} | ${Math.min(...rows.map((r) => r.medianFps ?? 0)).toFixed(1)} lowest |
| NFR-40 1% low fps | ≥ ${BOUNDS.low1} | ${Math.min(...rows.map((r) => r.low1Fps ?? 0)).toFixed(1)} lowest |
| Peak texture | ≤ ${BOUNDS.peakTextureMB} MB | ${mb(Math.max(...rows.map((r) => r.peakTextureBytes ?? 0)))} MB highest |
| Added gzipped JS | ≤ 40 KB | ${addedKB.toFixed(1)} KB (${head.gzipBytes} B at \`${head.ref}\` against ${base.gzipBytes} B at \`${base.ref}\`) |
| Images added | 0 | ${addedImages.length} |

| Clock | Follow | Seed | Median fps | 1% low | Texture MB | Tag overlaps | Key tag missing | Tags shown (mean) | Frames | Figure overlap > 20% | In bounds |
|---|---|---|---|---|---|---|---|---|---|---|---|
${table}

## Lead-change frames

Lead frames: ${leadPass ? 'PASS' : 'FAIL'} against worst frame < ${LEAD.worstMs} ms in the 500 ms after each lead banner and no run of ${LEAD.run} or more consecutive frames over ${LEAD.worstMs} ms (proposed figures, A-446).

| Clock | Follow | Seed | Banners | Worst ms | Over 33 ms | Longest run | In gate |
|---|---|---|---|---|---|---|---|
${rows.map((r) => { const l = lead(r); return `| ${r.clock} s | ${r.mode === 'find5' ? 'find=5' : r.mode === 'search' ? 'found (search)' : 'leader'} | ${r.seed} | ${l.banners} | ${l.worst.toFixed(1)} | ${l.over33} | ${l.run} | ${leadOk(r) ? 'yes' : 'no'} |`; }).join('\n')}

NFR-48 halfway: NOT RUN (Virgo, ${date})
${full ? `NFR-48 overtake: NOT RUN (Virgo, ${date})\n` : ''}
The viewer test (A-380) is Virgo's: five viewers, the bar covered, name where the race is within 3 s; record \`k/5 (Virgo, <date>)\` here.

Raw rows: \`${full ? 'task-7b-mac.json' : 'task-7a-mac.json'}\`. Screenshots: \`task7a-*-racing.png\` (seed 1, mid-race).
`;
writeFileSync(join(HERE, full ? 'task-7b-report.md' : 'task-7a-report.md'), report);
console.log(`NFR-40: ${pass ? 'PASS' : 'FAIL'}`);
console.log(`Lead frames: ${leadPass ? 'PASS' : 'FAIL'}`);
process.exit(0);
