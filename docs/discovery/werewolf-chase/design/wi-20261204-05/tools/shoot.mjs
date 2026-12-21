// Renders the WI-05 boards to ../boards and measures them. Usage (repo root): node docs/discovery/werewolf-chase/design/wi-20261204-05/tools/shoot.mjs [filter]
// Writes only inside wi-20261204-05/ (boards/*.png, measures.json).
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';
const dir = new URL('../', import.meta.url);
const only = process.argv[2];
const SIZES = { pp640: [360, 640], pp800: [360, 800], pl: [800, 360], tp: [768, 1024], tl: [1024, 768], w320: [320, 640] };
const RACE = ['ready', 'countdown', 'racing', 'finalstretch', 'finishing', 'stopdialog', 'verification', 'cancelled'];
const FLOW = ['rules', 'setup', 'results', 'toggles', 'reveal', 'podium'];
const jobs = [];
for (const [k, vp] of Object.entries(SIZES)) for (const lang of ['vi', 'en']) {
  for (const s of RACE) jobs.push({ q: `state=${s}&n=200&lang=${lang}`, vp, out: `${k}-${s}-${lang}` });
  jobs.push({ q: `state=racing&n=200&lang=${lang}&follow=60`, vp, out: `${k}-find60-${lang}` });
  jobs.push({ q: `state=finishing&n=200&lang=${lang}&follow=60`, vp, out: `${k}-finfind60-${lang}` });
  if (k === 'pl') jobs.push({ q: `state=finishing&n=200&lang=${lang}&follow=60&safe=47`, vp, out: `${k}-finsafe-${lang}` }, { q: `state=ready&n=200&lang=${lang}&safe=47`, vp, out: `${k}-readysafe-${lang}` });
  if (k.startsWith('p') || k === 'w320') jobs.push({ q: `state=findpanel&n=200&lang=${lang}`, vp, out: `${k}-findpanel-${lang}` }, { q: `state=findpanel&n=200&lang=${lang}&kb=1`, vp, out: `${k}-findpanelkb-${lang}` });
  if (k === 'pl') jobs.push({ q: `state=findpanel&n=200&lang=${lang}&kb=180`, vp, out: `pl-findpanelkb180-${lang}` });
  if (k.startsWith('p')) jobs.push({ q: `state=racing&n=200&lang=${lang}&board=open`, vp, out: `${k}-boardopen-${lang}` });
  for (const s of FLOW) jobs.push({ q: `state=${s}&n=19&lang=${lang}`, vp, out: `${k}-${s}-${lang}` });
}
// boards kept as PNG (the rest are measured only)
const KEEP = new Set(['pp800-racing-vi', 'pp800-racing-en', 'pl-racing-vi', 'tp-racing-vi', 'tl-racing-vi', 'pp800-setup-vi', 'pp800-results-vi', 'w320-racing-vi', 'w320-setup-en',
  'pp640-finishing-vi', 'pp640-find60-vi', 'pl-finishing-en', 'pp800-countdown-en', 'pp800-stopdialog-vi', 'pp800-toggles-vi', 'pp800-rules-vi', 'tl-finishing-vi', 'pp800-ready-vi', 'pp640-finalstretch-vi', 'pl-finfind60-vi', 'pl-finsafe-vi', 'tl-find60-vi', 'pp640-finfind60-vi', 'pp800-verification-vi', 'pp800-verification-en', 'pp800-cancelled-vi', 'pp800-cancelled-en', 'pp800-podium-vi', 'pp800-podium-en', 'pp800-reveal-vi', 'pp800-reveal-en', 'pl-verification-vi', 'pp640-racing-vi', 'pl-racing-en', 'pp800-findpanel-vi', 'pp800-findpanelkb-vi', 'pp800-findpanelkb-en', 'pp640-findpanelkb-vi', 'pp800-boardopen-vi', 'w320-findpanelkb-vi', 'pl-stopdialog-vi', 'pl-findpanelkb-vi', 'pl-boardopen-vi', 'pl-findpanelkb180-vi', 'pl-findpanelkb180-en', 'pp800-findpanelkb-vi']);
const b = await chromium.launch();
const rows = [];
for (const j of jobs) {
  if (only && !j.out.includes(only)) continue;
  const p = await b.newPage({ viewport: { width: j.vp[0], height: j.vp[1] }, deviceScaleFactor: 2 });
  await p.goto(new URL(`mobile.html?${j.q}`, dir).href);
  await p.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 15000 }).catch(() => console.log(j.out, 'not ready'));
  await p.waitForTimeout(120);
  const m = await p.evaluate(() => {
    const W = innerWidth, H = innerHeight;
    const hScroll = document.documentElement.scrollWidth - W;
    // every element's box against the viewport, except figures and the canvas (clipped by the camera on purpose)
    const out = [...document.body.querySelectorAll('*')].filter((e) => !e.closest('.fig, canvas, script, svg') && e.getClientRects().length).filter((e) => { const r = e.getBoundingClientRect(); return r.right > W + 0.5 || r.left < -0.5; }).map((e) => e.className || e.tagName).slice(0, 5);
    // a string is clipped when its box is narrower than its text (tags are cut by FR-52 on purpose, before layout)
    const clipped = [...document.querySelectorAll('span, button, h1, h2, p, li, label, .tag, .chip, .mlabel, .announce, .pnm, .prl')].filter((e) => !e.classList.contains('srx')).filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible' || (e.scrollWidth > e.clientWidth + 1 && e.closest('.board, .band, .top, .actions, .dialog'))).map((e) => e.textContent.slice(0, 24));
    const small = [...document.querySelectorAll('button, input, textarea, [role=radio]')].filter((e) => e.getClientRects().length && e.type !== 'checkbox').filter((e) => { const r = e.getBoundingClientRect(); return r.width < 43.5 || r.height < 43.5; }).map((e) => e.getAttribute('aria-label') || e.textContent.slice(0, 16));
    const chk = [...document.querySelectorAll('label.chk')].filter((e) => e.getBoundingClientRect().height < 43.5).length;
    const inputs = [...document.querySelectorAll('input:not([type=checkbox]), textarea')].map((e) => parseFloat(getComputedStyle(e).fontSize)).filter((f) => f < 16).length;
    const race = document.querySelector('.race');
    let racePct = null, raceH = null;
    if (race) {
      const rr = race.getBoundingClientRect();
      const ov = [...document.querySelectorAll('.race .board, .race .announce, .race .fspanel')].reduce((a, e) => { const b = e.getBoundingClientRect(); return a + Math.max(0, Math.min(rr.bottom, b.bottom) - Math.max(rr.top, b.top)) * Math.max(0, Math.min(rr.right, b.right) - Math.max(rr.left, b.left)); }, 0);
      racePct = +(100 * (rr.width * rr.height - ov) / (W * H)).toFixed(1); raceH = Math.round(rr.height);
    }
    const tags = [...document.querySelectorAll('.tag')].map((e) => e.getBoundingClientRect());
    const obs = [...document.querySelectorAll('.race .announce, .race .fspanel, .race .board, .race .mlabel')].map((e) => { const q = e.getBoundingClientRect(); return { left: q.left - 1, right: q.right + 1, top: q.top - 1, bottom: q.bottom + 1 }; });
    // a control cut by a scrolling or clipping ancestor, or lying under the simulated keyboard, counts as cut
    const kbTop = innerHeight - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kb')) || 0);
    const cut = [...document.querySelectorAll('button, input')].filter((e) => e.getClientRects().length).filter((e) => { const q = e.getBoundingClientRect(); let scrolledOut = false; for (let a = e.parentElement; a; a = a.parentElement) { const o = getComputedStyle(a).overflow; if (o === 'visible') continue; const z = a.getBoundingClientRect(); const outside = q.bottom <= z.top + 0.5 || q.top >= z.bottom - 0.5; const partial = !outside && (q.top < z.top - 0.5 || q.bottom > z.bottom + 0.5 || q.left < z.left - 0.5 || q.right > z.right + 0.5); if (partial || (outside && o === 'hidden')) return true; if (outside) { scrolledOut = true; break; } } return !scrolledOut && kbTop < innerHeight && q.bottom > kbTop + 0.5; }).map((e) => e.getAttribute('aria-label') || e.textContent.slice(0, 16));
    const tagOcc = tags.filter((a) => obs.some((c) => a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom)).length;
    // a distance chip, banner or panel is covered when the topmost element at any of 5 points in it is something else (a figure, a tag, a panel)
    const covered = document.querySelector('.scrim, .stillscrim') ? [] : [...document.querySelectorAll('.race .mlabel, .race .announce, .race .fspanel')].filter((e) => { const q = e.getBoundingClientRect(); if (q.bottom <= 0 || q.top >= innerHeight) return false; const pts = [[0.5, 0.5], [0.15, 0.3], [0.85, 0.3], [0.15, 0.7], [0.85, 0.7]]; return pts.some(([fx, fy]) => { const h = document.elementFromPoint(q.left + q.width * fx, q.top + q.height * fy); return h && h !== e && !e.contains(h); }); }).map((e) => e.textContent.slice(0, 12));
    const mustTags = document.querySelectorAll('.tag.leader, .tag.followed').length;
    let tagHits = 0; for (let i = 0; i < tags.length; i++) for (let k = i + 1; k < tags.length; k++) { const a = tags[i], c = tags[k]; if (a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom) tagHits++; }
    const progW = document.querySelector('.prog') ? Math.round(document.querySelector('.prog').getBoundingClientRect().width) : null;
    const band = document.querySelector('.band'), topb = document.querySelector('.race-screen .top');
    const minTag = Math.min(99, ...[...document.querySelectorAll('.tag, .board li span:last-child')].map((e) => parseFloat(getComputedStyle(e).fontSize)));
    return { hScroll, offscreen: out.join('|'), clipped: clipped.join('|'), small: small.join('|'), chk, inputs, racePct, raceH, band: band && Math.round(band.getBoundingClientRect().height), top: topb && Math.round(topb.getBoundingClientRect().height), lists: document.querySelectorAll('ol').length, tagHits, tagOcc, mustTags, progW, cut: cut.join('|'), covered: covered.join('|'), folVisible: !!document.querySelector('.following') && document.querySelector('.following').getBoundingClientRect().bottom <= innerHeight - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kb')) || 0) + 0.5, clockVisible: !!document.querySelector('.clock'), minName: minTag, ...(window.__mock || {}) };
  });
  if (KEEP.has(j.out)) await p.screenshot({ path: new URL(`boards/${j.out}.png`, dir).pathname });
  rows.push({ out: j.out, ...m });
  await p.close();
}
await b.close();
console.table(rows.map(({ out, hScroll, offscreen, racePct, raceH, top, band, drawn, of, tags, tagHits, minName, small, clipped, inputs, chk }) => ({ out, hScroll, offscreen, racePct, raceH, top, band, drawn: drawn && `${drawn}/${of}`, tags, tagHits, minName, small, clipped, inputs, chk })));
const bad = rows.filter((r) => r.hScroll > 0 || r.offscreen || r.clipped || r.small || r.inputs || r.chk || r.tagHits || r.tagOcc || r.cut || r.covered);
console.log('FAILING JOBS', bad.length); for (const r of bad) console.log(r.out, JSON.stringify({ h: r.hScroll, off: r.offscreen, clipped: r.clipped, small: r.small, inputs: r.inputs, chk: r.chk, tagHits: r.tagHits, tagOcc: r.tagOcc, cut: r.cut, covered: r.covered }));
if (!only) writeFileSync(new URL('measures.json', dir), JSON.stringify(rows, null, 1));
