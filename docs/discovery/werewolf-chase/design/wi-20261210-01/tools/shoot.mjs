// Screenshots the mockups to PNG beside them. Usage: node shoot.mjs [filter]
import { chromium } from '@playwright/test';
const dir = new URL('../', import.meta.url);
const only = process.argv[2];
const jobs = [];
for (const d of ['a', 'b', 'c']) for (const n of [19, 200]) for (const phone of [0, 1]) jobs.push({ d, q: `state=racing&n=${n}${phone ? '&phone=1' : ''}`, out: `direction-${d}-race-${n}-${phone ? '360' : '1920'}.png`, phone });
const RACE_STATES = ['ready', 'countdown', 'racing', 'find', 'finalstretch', 'finishing', 'skip', 'verification', 'cancelled'];
const FLOW_STATES = ['rules', 'setup', 'reveal', 'stopdialog', 'verification-timeout', 'podium', 'results', 'standings'];
for (const d of ['a', 'b', 'c']) for (const s of RACE_STATES) jobs.push({ d, q: `state=${s}&n=200`, out: `states/${d}-${s}.png`, phone: 0 });
for (const s of FLOW_STATES) jobs.push({ d: 'b', q: `state=${s}&n=${['results', 'standings', 'reveal', 'setup'].includes(s) ? 19 : 200}`, out: `states/b-${s}.png`, phone: 0 });
jobs.push({ d: 'b', q: 'state=racing&n=200&lang=en', out: 'states/b-racing-en.png', phone: 0 });
const b = await chromium.launch();
const stats = [];
for (const j of jobs) {
  if (only && !j.out.includes(only)) continue;
  const p = await b.newPage({ viewport: j.phone ? { width: 360, height: 760 } : { width: 1920, height: 1080 } });
  await p.goto(new URL(`direction-${j.d}.html?${j.q}`, dir).href);
  await p.waitForFunction(() => document.body.dataset.ready === '1', null, { timeout: 15000 }).catch(async (e) => { console.log(j.out, 'not ready'); });
  await p.waitForTimeout(150);
  const m = await p.evaluate(() => {
    const H = innerHeight, W = innerWidth, race = document.querySelector('.race'), band = document.querySelector('.band'), board = document.querySelector('.board');
    if (!race) return null;
    const rr = race.getBoundingClientRect();
    // A-176: subtract every opaque panel laid over the race area (leaderboard, winner card, FinalStretch clock, banner, referee and Cancelled panels)
    const overlap = [...document.querySelectorAll('.board, .wcard, .announce, .panel')].reduce((a, e) => { const b = e.getBoundingClientRect(); return a + Math.max(0, Math.min(rr.bottom, b.bottom) - Math.max(rr.top, b.top)) * Math.max(0, Math.min(rr.right, b.right) - Math.max(rr.left, b.left)); }, 0);
    const clipped = [...document.querySelectorAll('.board li span:last-child, .wcard .nm, .panel li span')].filter((e) => e.scrollWidth > e.clientWidth + 1).length;
    const tags = [...document.querySelectorAll('.tag')].map((e) => e.getBoundingClientRect());
    let tagHits = 0; for (let i = 0; i < tags.length; i++) for (let k = i + 1; k < tags.length; k++) { const a = tags[i], c = tags[k]; if (a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom) tagHits++; }
    const ring = document.querySelector('.ring'); const fx = ring ? (ring.getBoundingClientRect().left + ring.getBoundingClientRect().width / 2) / W : null;
    return { racePct: +(100 * (rr.width * rr.height - overlap) / (W * H)).toFixed(1), bandPct: band ? +(100 * band.getBoundingClientRect().height / H).toFixed(1) : null, lists: document.querySelectorAll('ol').length, clipped, tagHits, followedX: fx && +(100 * fx).toFixed(1), ...window.__mock };
  });
  await p.screenshot({ path: new URL(j.out, dir).pathname });
  stats.push({ out: j.out, ...m });
  await p.close();
}
await b.close();
console.table(stats.filter((s) => s.racePct != null));
import('node:fs').then((fs) => fs.writeFileSync(new URL('../measures.json', import.meta.url), JSON.stringify(stats, null, 1)));
