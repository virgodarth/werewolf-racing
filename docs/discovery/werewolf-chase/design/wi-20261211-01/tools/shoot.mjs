// Renders the WI-20261211-01 boards to ../boards and measures them into ../measures.json.
// Usage (repo root): node docs/discovery/werewolf-chase/design/wi-20261211-01/tools/shoot.mjs [filter]
import { chromium } from '@playwright/test';
import { readFileSync, writeFileSync } from 'node:fs';
const dir = new URL('../', import.meta.url);
const only = process.argv[2];
const jobs = [];
// 2026-12-16 role-line amendment: AMEND=1 renders the role-line boards (longest role names first) and measures the name-only baseline
const AMEND = process.env.AMEND === '1';
// amendment 2 (2026-12-16): AMEND2=1 renders the recommended band (O1) and the three-option sheet, and measures every option
const AMEND2 = process.env.AMEND2 === '1';
if (AMEND2) {
  const R = '&roles=1&worst=1&rolecap=10';
  jobs.push({ q: 'scene=s3&lang=vi&band=o1' + R, vp: [1920, 1080], out: 'band-o1-s3-1920-vi' });
  jobs.push({ q: 'scene=s2&lang=vi&band=o1' + R, vp: [1920, 1080], out: 'band-o1-dense-1920-vi' });
  jobs.push({ q: 'scene=s3&lang=en&band=o1' + R, vp: [1280, 720], out: 'band-o1-s3-1280-en', noShot: true });
  jobs.push({ q: 'view=bands', vp: [1920, 1080], out: 'band-options-1280', clip: { x: 0, y: 0, width: 1920, height: 520 } });
  for (const b of ['base', 'o2', 'o3']) for (const sc of ['s2', 's3']) jobs.push({ q: `scene=${sc}&lang=vi&band=${b}` + R, vp: [1920, 1080], out: `band-${b}-${sc === 's2' ? 'dense' : 's3'}-1920-vi`, noShot: true });
}
if (AMEND && !AMEND2) {
  for (const [q, vp, out] of [['scene=s3&lang=vi', [1920, 1080], 's3-1920-vi'], ['scene=s3&lang=en', [1280, 720], 's3-1280-en'], ['scene=fs&lang=vi', [1920, 1080], 'fs-1920-vi'], ['scene=s2&lang=vi', [1920, 1080], 'dense-1920-vi']]) {
    jobs.push({ q: q + '&roles=1&worst=1', vp, out });
    jobs.push({ q, vp, out: out + '-nameonly', noShot: true });
  }
  jobs.push({ q: 'view=parts&roles=1', vp: [1920, 1080], out: 'parts-1920' });
  jobs.push({ q: 'scene=s2&lang=vi&roles=1&worst=1&rolecap=10', vp: [1920, 1080], out: 'dense-1920-vi-rolecap10', noShot: true });
}
for (const s of AMEND || AMEND2 ? [] : ['s1', 's2', 's3', 's4', 's5', 'fs', 'blend']) {
  jobs.push({ q: `scene=${s}&lang=vi`, vp: [1920, 1080], out: `${s}-1920-vi` });
  jobs.push({ q: `scene=${s}&lang=en`, vp: [1280, 720], out: `${s}-1280-en` });
}
if (!AMEND && !AMEND2) jobs.push({ q: 'view=dirs', vp: [1920, 1080], out: 'directions-1920', clip: { x: 0, y: 0, width: 1920, height: 520 } });
if (!AMEND && !AMEND2) jobs.push({ q: 'view=parts', vp: [1920, 1080], out: 'parts-1920' });
const b = await chromium.launch();
const rows = [];
for (const j of jobs) {
  if (only && !j.out.includes(only)) continue;
  const p = await b.newPage({ viewport: { width: j.vp[0], height: j.vp[1] } });
  await p.goto(new URL(`board.html?${j.q}`, dir).href);
  await p.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 20000 }).catch(() => console.log(j.out, 'not ready'));
  await p.waitForTimeout(300);
  const m = await p.evaluate(() => {
    const s = innerWidth / 1920; // stage scale
    const R = (e) => e.getBoundingClientRect();
    const PT = 8 * s;
    const tags = [...document.querySelectorAll('.race .tag')].map((e) => { const r = R(e); const k = e.classList; return { x0: r.left, y0: r.top, x1: r.right + (k.contains('behind') ? PT : 0), y1: r.bottom + (k.contains('above') ? PT : 0), key: k.contains('key') }; });
    let hits = 0; for (let i = 0; i < tags.length; i++) for (let k = i + 1; k < tags.length; k++) { const a = tags[i], c = tags[k]; if (a.x0 < c.x1 && c.x0 < a.x1 && a.y0 < c.y1 && c.y0 < a.y1) hits++; }
    const race = document.querySelector('.race'); let racePct = null;
    if (race) { const rr = R(race); const ov = [...document.querySelectorAll('.race .board, .race .wcard, .flist')].reduce((a, e) => { const q = R(e); return a + Math.max(0, Math.min(rr.bottom, q.bottom) - Math.max(rr.top, q.top)) * Math.max(0, Math.min(rr.right, q.right) - Math.max(rr.left, q.left)); }, 0); racePct = +(100 * (rr.width * rr.height - ov) / (innerWidth * innerHeight)).toFixed(1); }
    const band = document.querySelector('.band'); const bandPct = band ? +(100 * R(band).height / innerHeight).toFixed(1) : null;
    const bt = band ? R(band).top : 0, bb = innerHeight - 6 * s;
    const bandOut = [...document.querySelectorAll('.ends, .count, .blab, .status, .findl, .folbtn')].filter((e) => { const r = R(e); return r.top < bt - 0.5 || r.bottom > bb + 0.5 || r.left < 0 || r.right > innerWidth; }).map((e) => e.textContent.slice(0, 20));
    const bandTexts = [...document.querySelectorAll('.ends, .count, .blab, .status')].map((e) => R(e));
    let bandHits = 0; for (let i = 0; i < bandTexts.length; i++) for (let k = i + 1; k < bandTexts.length; k++) { const a = bandTexts[i], c = bandTexts[k]; if (a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom) bandHits++; }
    const clipped = [...document.querySelectorAll('.tag span, .tag .role, .board span, .flist .nm, .loc span, .btn span, .chip')].filter((e) => !e.classList.contains('srx')).filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent.slice(0, 24));
    const ov = (a, c) => a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom;
    const panels = [...document.querySelectorAll('.race .board, .race .fspanel, .race .wcard, .race .banner')].map(R);
    const chipUnderPanel = [...document.querySelectorAll('.race .mlabel')].map(R).filter((a) => panels.some((b) => ov(a, b))).length;
    const marks = [...document.querySelectorAll('.bar-svg .m-crown, .bar-svg .m-tri, .bar-svg .m-bridge, .bar-svg .m-flag')].map((e) => ({ k: e.getAttribute('class'), r: R(e) }));
    const texts = [...document.querySelectorAll('.ends, .count, .blab, .status')].map(R);
    const markOnText = marks.filter((m) => texts.some((t) => ov(m.r, t))).length;
    const markOnMark = []; for (let i = 0; i < marks.length; i++) for (let k = i + 1; k < marks.length; k++) if (marks[i].k !== marks[k].k && ov(marks[i].r, marks[k].r)) markOnMark.push(marks[i].k + '/' + marks[k].k);
    const minText = Math.min(99, ...[...document.querySelectorAll('.race .tag, .race .tag .role, .race .tag .num, .race .tag span')].filter((e) => !e.classList.contains('srx')).map((e) => parseFloat(getComputedStyle(e).fontSize)));
    const twoLine = document.querySelectorAll('.race .tag.two').length, oneLine = document.querySelectorAll('.race .tag:not(.two):not(.small)').length, smallTags = document.querySelectorAll('.race .tag.small').length;
    const minTag = Math.min(99, ...[...document.querySelectorAll('.race .tag')].map((e) => parseFloat(getComputedStyle(e).fontSize)));
    return { figOver20: (window.__mock || {}).figOver20, minTextCss1080: minText, twoLine, oneLine, smallTags, chipUnderPanel, markOnText, markOnMark: [...new Set(markOnMark)].join(' '), tags: tags.length, keyTags: tags.filter((t) => t.key).length, tagHits: hits, racePct, bandPct, bandOut: bandOut.join('|'), bandHits, clipped: clipped.join('|'), minTagCss1080: minTag, lists: document.querySelectorAll('.race ol').length, ...(window.__mock || {}) };
  });
  if (!j.noShot) await p.screenshot({ path: new URL(`boards/${j.out}.png`, dir).pathname, clip: j.clip });
  rows.push({ out: j.out, ...m });
  console.log(j.out, JSON.stringify(m));
  await p.close();
}
await b.close();
if (!only && !AMEND && !AMEND2) writeFileSync(new URL('measures.json', dir), JSON.stringify(rows, null, 1));
if (AMEND || AMEND2) { // replace or add these rows in measures.json, tagged with the amendment
  const old = JSON.parse(readFileSync(new URL('measures.json', dir), 'utf8')).filter((r) => !rows.some((n) => n.out === r.out));
  writeFileSync(new URL('measures.json', dir), JSON.stringify([...old, ...rows.map((r) => ({ ...r, amendment: AMEND2 ? '2026-12-16 amendment 2, track band' : '2026-12-16 role line' }))], null, 1));
}
