// Geometry check of the three directions on real engine frames (race-frames.json), 1920x1080.
// Figure box from the shipped sprites: 50 x 104 px inside the 128 px cell (tools/measure-sprites.mjs), stage x1.5 at 1080p.
// Usage: node geometry.mjs [sweep]. Overlap between the followed runner and the leader counts too; both are exempt from skipping.
import { readFileSync } from 'node:fs';
const here = (f) => new URL(f, import.meta.url);
const races = JSON.parse(readFileSync(here('../race-frames.json')));
const window = {}; eval(readFileSync(here('../names.js'), 'utf8')); const NAMES = window.SAMPLE_NAMES;
const cut18 = (s) => { const a = Array.from(s.normalize('NFC')); return a.length > 18 ? a.slice(0, 18).join('') + '…' : s; };
const K = 1.5, FW = 50, FH = 104, TAG_PX = 8.6, TAG_PAD = 14, TAG_H = 30; // tag: 15 px Be Vietnam Pro 600 ≈ 8.6 px per code point (measured in the mockups)

// A direction: rows (lane mod R), baselines, per-row scale, span, where tags sit.
export const DIRS = {
  // A Callout: 5 depth rows, back row smaller; tags on stems in a sky tier per row.
  a: { name: 'Callout', W: 1920, rows: 5, span: 0.07, focusX: 0.40,
       base: (r) => 600 + r * 84, scale: (r) => 0.6 + r * 0.05, tag: 'stem' },
  // B Lanes: 10 flat rows at the 0.5x floor; the tag rides in the lane behind the figure.
  b: { name: 'Lanes', W: 1920, rows: 10, span: 0.05, focusX: 0.40,
       base: (r) => 150 + (r + 1) * 82, scale: () => 0.5, tag: 'inlane' },
  // C Board: 6 flat rows on numbered squares; the tag sits on the head.
  c: { name: 'Board', W: 1920, rows: 6, span: 0.06, focusX: 0.40,
       base: (r) => 330 + (r + 1) * 96, scale: () => 0.6, tag: 'head' },
};
const DRAW_LIMIT = 0.2, RETURN_LIMIT = 0.15; // A-169: skip above 20%; a skipped figure returns only below 15%

// Candidates: the top 10, with the followed runner in place of the 10th when it is outside them (A-186).
function frameBoxes(d0, f, nameOf, follow) {
  let top = f.top.map(([lane, pos], rank) => ({ lane, pos, rank }));
  const fol = follow === 'leader' ? top[0] : follow === 'pack' ? top[4] : { lane: f.far[0], pos: f.far[1], rank: 10 };
  if (!top.some((c) => c.lane === fol.lane)) top = [...top.slice(0, 9), fol];
  const fx = d0.focusX;
  // A-171: span widens (to at most 15%) until every candidate fits, behind and ahead of the followed runner
  const behind = Math.max(0, ...top.map((c) => fol.pos - c.pos)), ahead = Math.max(0, ...top.map((c) => c.pos - fol.pos));
  const span = Math.min(0.15, Math.max(d0.span, behind / (fx - 0.03), ahead / (1 - fx - 0.03)));
  return { fol, boxes: top.map((c) => {
    const row = c.lane % d0.rows, isF = c.lane === fol.lane, s = isF ? 1.0 : d0.scale(row);
    const x = fx * d0.W + ((c.pos - fol.pos) / span) * d0.W, y = d0.base(row);
    const w = FW * s * K, h = FH * s * K;
    const fig = { x0: x - w / 2, x1: x + w / 2, y0: y - h, y1: y };
    const tw = Array.from(cut18(nameOf(c.lane))).length * TAG_PX + TAG_PAD;
    let tag;
    if (d0.tag === 'inlane') { tag = { x0: fig.x0 - 6 - tw, y0: y - 34 }; if (tag.x0 < 4) tag = { x0: Math.max(4, x - tw / 2), y0: fig.y0 - 4 - TAG_H }; }
    else if (d0.tag === 'head') tag = { x0: x - tw / 2, y0: fig.y0 - 6 - TAG_H };
    else tag = { x0: x - 10, y0: 150 + row * 36 }; // stem from head up to a tier per row
    tag.x0 = Math.max(4, Math.min(d0.W - 4 - tw, tag.x0)); tag.x1 = tag.x0 + tw; tag.y1 = tag.y0 + TAG_H;
    const off = x < -20 || x > d0.W + 20;
    if (off && c.rank === 0) tag = { x0: d0.W - 12 - tw - 24, x1: d0.W - 12, y0: 480, y1: 480 + TAG_H }; // leader edge tag (A-186)
    return { lane: c.lane, rank: c.rank, row, fig, tag, off, isF, isL: c.rank === 0 };
  }) };
}
const inter = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
const area = (a) => (a.x1 - a.x0) * (a.y1 - a.y0);

export function evaluate(d, race, follow = 'leader') {
  const nameOf = (lane) => NAMES[lane % NAMES.length];
  let over20 = 0, rawOver20 = 0, sameOver20 = 0, maxOv = 0, frames = 0, collide = 0, minVisible = 10, drawnSum = 0, minDrawn = 10, visSum = 0;
  let over50 = 0, leadFig = 0, leadTag = 0, folFig = 0, folTag = 0, leadOff = 0;
  let skipped = new Set();
  for (const f of race.frames) {
    const { boxes: bx } = frameBoxes(d, f, nameOf, follow); frames++;
    const ovr = (p, q) => inter(p.fig, q.fig) / Math.min(area(p.fig), area(q.fig));
    let worstRaw = 0, worstSame = 0;
    for (let i = 0; i < bx.length; i++) for (let j = i + 1; j < bx.length; j++) { const o = ovr(bx[i], bx[j]); worstRaw = Math.max(worstRaw, o); if (bx[i].row === bx[j].row) worstSame = Math.max(worstSame, o); }
    if (worstRaw > 0.2) rawOver20++; if (worstSame > 0.2) sameOver20++;
    // Draw order: followed, leader, then rank. Followed and leader are never skipped; others yield (A-169).
    const order = [...bx].sort((p, q) => (q.isF - p.isF) || (q.isL - p.isL) || p.rank - q.rank);
    const drawn = [], nowSkipped = new Set();
    for (const b of order) {
      if (b.off) continue;
      const lim = skipped.has(b.lane) ? RETURN_LIMIT : DRAW_LIMIT;
      if (b.isF || b.isL || !drawn.some((q) => ovr(q, b) > lim)) drawn.push(b); else nowSkipped.add(b.lane);
    }
    skipped = nowSkipped;
    drawnSum += drawn.length; minDrawn = Math.min(minDrawn, drawn.length);
    let worst = 0;
    for (let i = 0; i < drawn.length; i++) for (let j = i + 1; j < drawn.length; j++) if (!(drawn[i].isF && drawn[j].isL) && !(drawn[i].isL && drawn[j].isF)) worst = Math.max(worst, ovr(drawn[i], drawn[j]));
    const fl = drawn.find((b) => b.isF), ld = drawn.find((b) => b.isL);
    const flLd = fl && ld && fl !== ld ? ovr(fl, ld) : 0;
    if (Math.max(worst, flLd) > 0.2) over20++; if (Math.max(worst, flLd) > 0.5) over50++; maxOv = Math.max(maxOv, worst, flLd);
    if (ld) leadFig++; if (fl) folFig++;
    const L = bx.find((b) => b.isL); if (L.off) leadOff++;
    // Tag hide rule (FR-52): followed and leader first, then rank; a tag that overlaps a shown tag hides.
    const tagSet = [...drawn, ...(L.off ? [L] : [])].sort((p, q) => (q.isF - p.isF) || (q.isL - p.isL) || p.rank - q.rank);
    const shown = [];
    { const tf = tagSet.find((b) => b.isF), tl = tagSet.find((b) => b.isL); // both never hide: the leader's tag stacks above the followed tag when they meet (A-186)
      if (tf && tl && tf !== tl && inter(tf.tag, tl.tag) > 0) { const h = tl.tag.y1 - tl.tag.y0; tl.tag = { ...tl.tag, y0: tf.tag.y0 - h - 4, y1: tf.tag.y0 - 4 }; } }
    for (const b of tagSet) if (b.isF || b.isL || !shown.some((s) => inter(s.tag, b.tag) > 0)) shown.push(b);
    if (shown.some((b) => b.isL)) leadTag++; if (shown.some((b) => b.isF)) folTag++;
    visSum += shown.length; minVisible = Math.min(minVisible, shown.length);
    for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) if (inter(shown[i].tag, shown[j].tag) > 0) collide++;
  }
  const pc = (x) => +(100 * x / frames).toFixed(1);
  return { frames, rawPctOver20: pc(rawOver20), sameRowPct: pc(sameOver20), pctOver20: pc(over20), pctOver50: pc(over50), maxOverlapPct: Math.round(100 * maxOv), meanDrawn: +(drawnSum / frames).toFixed(1), minDrawn, meanTags: +(visSum / frames).toFixed(1), minTags: minVisible, tagCollisions: collide, leaderFigPct: pc(leadFig), leaderOffPct: pc(leadOff), leaderTagPct: pc(leadTag), followedTagPct: pc(folTag) };
}

if (process.argv[2] === 'sweep') {
  for (const rows of [4, 5, 6, 8, 10, 12]) for (const span of [0.05, 0.07, 0.1, 0.15]) for (const sc of [0.5, 0.6]) {
    const d = { ...DIRS.b, rows, span, scale: () => sc, base: (r) => 984 - 20 - (rows - 1 - r) * Math.min(96, 760 / rows) };
    const rs = races.filter((r) => r.n === 200).map((r) => evaluate(d, r, 'leader'));
    console.log(`rows ${rows} span>=${span} scale ${sc}: no draw rule, frames over 20%: ${rs.map((r) => r.rawPctOver20).join('/')}% (same row ${rs.map((r) => r.sameRowPct).join('/')}%)`);
  }
} else {
  // follow: leader (default), pack (the 5th-ranked runner), far (a found runner outside the top 10: rank 60 of 200, 13 of 19)
  for (const follow of ['leader', 'pack', 'far']) for (const [k, d] of Object.entries(DIRS)) for (const r of races) console.log(follow, k, `n=${r.n} seed=${r.seed}`, JSON.stringify(evaluate(d, r, follow)));
}
