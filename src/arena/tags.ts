// Floating name tags (FR-52, A-145, A-146, A-173): text and placement. The overlay sets the text with textContent
// (R-016); this module only cuts the text and places boxes. Tags carry the name only, never a rank (A-187).
import type { Box } from './draw';

export const TAG_MAX = 18;
/** Row 36 (Virgo, 2026-12-11, "Track tags, up to 50"): at most 50 tags, by rank after the followed runner and the leader. */
export const TAG_CAP = 50;
/** The tag's centre sits at 55% of the figure's height, measured up from the feet. */
const AT_HEIGHT = 0.55;
const GAP = 4;

/** At most 18 code points of the NFC name; trailing spaces trimmed before "…". */
export function tagText(raw: string): string {
  const cps = Array.from(raw.normalize('NFC'));
  if (cps.length <= TAG_MAX) return cps.join('');
  return `${cps.slice(0, TAG_MAX).join('').trimEnd()}…`;
}

export interface TagFigure {
  lane: number;
  box: Box;
}

export type TagKind = 'leader' | 'followed' | 'plain';

export interface PlacedTag {
  lane: number;
  x: number;
  y: number;
  kind: TagKind;
  hidden: boolean;
  /** Row 36: shrunk to the small size (12 px at 1080p, NFR-15's floor) because the full one did not fit. */
  small: boolean;
  w: number;
  h: number;
}

export interface TagInput {
  figures: readonly TagFigure[];
  /** Drawn lanes by rank. */
  order: readonly number[];
  leader: number;
  followed: number | null;
  /** The tag's size at full size, or at the small size. */
  size(lane: number, small: boolean): { w: number; h: number };
  area: Box;
  /** Opaque HTML over the race area (the ranked list): no shown tag may sit under it (RV-FE-S3-01). */
  avoid?: readonly Box[];
}

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
const hit = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

/** Behind (left of) the figure at 55% of its height; above the head if that leaves the area; inside the area. */
function place(f: TagFigure, w: number, h: number, area: Box): { x: number; y: number } {
  const figH = f.box.y1 - f.box.y0;
  const behindX = f.box.x0 - GAP - w;
  if (behindX >= area.x0) return { x: behindX, y: clamp(f.box.y1 - figH * AT_HEIGHT - h / 2, area.y0, area.y1 - h) };
  // above the head, its right end no further forward than the figure's front
  const x = clamp(f.box.x1 - w, area.x0, area.x1 - w);
  return { x, y: clamp(f.box.y0 - GAP - h, area.y0, area.y1 - h) };
}

export function layoutTags(input: TagInput): PlacedTag[] {
  const { leader, followed, area } = input;
  const avoid = input.avoid ?? [];
  const covered = (b: Box) => avoid.find((a) => hit(a, b));
  const byLane = new Map(input.figures.map((f) => [f.lane, f]));
  const walk: number[] = [];
  for (const l of [followed, leader, ...input.order]) if (l !== null && byLane.has(l) && !walk.includes(l)) walk.push(l);
  const shown: Box[] = [];
  const out: PlacedTag[] = [];
  let followedTag: { x: number; y: number } | null = null;
  for (const lane of walk.slice(0, TAG_CAP)) {
    const f = byLane.get(lane) as TagFigure;
    const kind: TagKind = lane === leader ? 'leader' : lane === followed ? 'followed' : 'plain';
    const always = kind !== 'plain';
    let small = false;
    let { w, h } = input.size(lane, false);
    let { x, y } = place(f, w, h, area);
    let box = { x0: x, y0: y, x1: x + w, y1: y + h };
    const under = covered(box);
    if (always && under) {
      // the leader's and the followed runner's tags never hide: move behind (left of) the list, at the same height
      x = clamp(under.x0 - GAP - w, area.x0, area.x1 - w);
      box = { x0: x, y0: y, x1: x + w, y1: y + h };
    }
    // Checked after the move above, so a tag moved out from under the list still stacks (RV-FE2-04).
    if (kind === 'leader' && followedTag && hit(box, shown[0] as Box)) {
      // the leader's tag stacks directly above the followed runner's
      x = followedTag.x;
      y = followedTag.y - h;
      box = { x0: x, y0: y, x1: x + w, y1: y + h };
    }
    if (!always && (shown.some((s) => hit(s, box)) || covered(box))) {
      // row 36: where crowded, try the small size before hiding
      ({ w, h } = input.size(lane, true));
      ({ x, y } = place(f, w, h, area));
      box = { x0: x, y0: y, x1: x + w, y1: y + h };
      small = true;
    }
    const hidden = !always && (shown.some((s) => hit(s, box)) || !!covered(box));
    if (!hidden) shown.push(box);
    if (kind === 'followed') followedTag = { x, y };
    out.push({ lane, x, y, kind, hidden, small, w, h });
  }
  return out;
}
