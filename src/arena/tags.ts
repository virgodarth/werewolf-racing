// Floating name tags (FR-52, A-145, A-146, A-173): text and placement. The overlay sets the text with textContent
// (R-016); this module only cuts the text and places boxes. A tag carries the name and, on a second line, the role
// (FR-113); never a rank (A-187).
import type { Box } from './draw';

export const TAG_MAX = 18;
/** Row 36 (Virgo, 2026-12-11, "Track tags, up to 50"): at most 50 tags, by rank after the followed runner and the leader. */
export const TAG_CAP = 50;
/** The tag's centre sits at 55% of the figure's height, measured up from the feet. */
const AT_HEIGHT = 0.55;
const GAP = 4;
/** FR-111, design tag.pointer: a key tag's pointer counts inside its box, 8 px at 1080p (stage px here). */
export const TAG_POINTER = (8 * 720) / 1080;

/**
 * FR-115, Q-66 (decision 20): the role line's cap in code points. Virgo, 2026-12-18, "Restore cap 22": the dense frame of
 * AC-FE-17 (d) shows 21 of 50 at both 22 and A-421's 18, so the cap is not the cause and stays 22.
 */
export const ROLE_MAX = 22;
/** A-426: a rank-driven show or hide of a role line waits this long after that tag's last one (LEAD_QUIET_MS). */
export const ROLE_HOLD_MS = 2000;
/** FR-117, A-427: before GO the role line goes on the first 10 names listed (lanes 0 to 9). */
export const ROLE_RANKS = 10;

const cut = (raw: string, max: number): string => {
  const cps = Array.from(raw.normalize('NFC'));
  if (cps.length <= max) return cps.join('');
  return `${cps.slice(0, max).join('').trimEnd()}…`;
};

/** At most 18 code points of the NFC name; trailing spaces trimmed before "…". */
export const tagText = (raw: string): string => cut(raw, TAG_MAX);
/** The role line: the registry name cut by `tagText`'s rule at ROLE_MAX code points (AC-FE-16 b). */
export const roleText = (raw: string): string => cut(raw, ROLE_MAX);

/** FR-117, A-423, A-427: the lanes whose rank gives them a role line: lanes 0 to 9 before GO, the top 10 from GO. */
export function roleCoverage(atStart: boolean, top10: readonly number[], runners: number): number[] {
  return atStart ? Array.from({ length: Math.min(ROLE_RANKS, runners) }, (_, l) => l) : top10.slice(0, ROLE_RANKS);
}

/**
 * A-426: rank-driven role lines settle symmetrically. A lane's line switches on or off only when 2,000 ms of wall
 * clock have passed since that lane's last switch; a lane's first switch of a race applies at once. Presentation state
 * only: it reads lanes and wall time, never the race.
 */
export class RoleLineHold {
  private readonly on = new Set<number>();
  private readonly at = new Map<number, number>();

  reset(): void {
    this.on.clear();
    this.at.clear();
  }

  frame(wanted: readonly number[], now: number): ReadonlySet<number> {
    const want = new Set(wanted);
    for (const lane of new Set([...this.on, ...want])) {
      if (want.has(lane) === this.on.has(lane)) continue;
      const last = this.at.get(lane);
      if (last !== undefined && now - last < ROLE_HOLD_MS) continue;
      if (want.has(lane)) this.on.add(lane);
      else this.on.delete(lane);
      this.at.set(lane, now);
    }
    return this.on;
  }
}

export interface TagFigure {
  lane: number;
  box: Box;
}

/** FR-99 to FR-101: `both` is the followed runner while it leads, one tag with both icons (AC-FE-08 d). */
export type TagKind = 'leader' | 'followed' | 'both' | 'plain';

export interface PlacedTag {
  lane: number;
  x: number;
  y: number;
  kind: TagKind;
  hidden: boolean;
  /** Row 36: shrunk to the small size (12 px at 1080p, NFR-15's floor) because the full one did not fit. */
  small: boolean;
  /** FR-113: the tag shows its second line, the role (never with `small`). */
  role: boolean;
  /** Box size, the pointer included. */
  w: number;
  h: number;
  /** Key tags: the pointer at the right edge (tag behind the figure) or the bottom edge (tag above the head). */
  pointer: 'right' | 'down' | null;
}

export interface TagInput {
  figures: readonly TagFigure[];
  /** Drawn lanes by rank. */
  order: readonly number[];
  /** No leader before GO: no crown on the start line or in the countdown (Q-08). */
  leader: number | null;
  /** May equal `leader`: then one combined tag (AC-FE-08 d). */
  followed: number | null;
  /** The tag's size at full size (with or without its role line), or at the small size (never a role line). */
  size(lane: number, small: boolean, role: boolean): { w: number; h: number };
  /** FR-113, FR-117: lanes whose tag carries the role line when it fits (the key tags among them always keep it). */
  roleLines?: ReadonlySet<number>;
  area: Box;
  /** Opaque HTML over the race area (the ranked list): no shown tag may sit under it (RV-FE-S3-01). */
  avoid?: readonly Box[];
}

const clamp = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v);
const hit = (a: Box, b: Box) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

interface Spot {
  x: number;
  y: number;
  w: number;
  h: number;
  pointer: PlacedTag['pointer'];
}

/**
 * Behind (left of) the figure at 55% of its height; above the head if that leaves the area; inside the area. A key
 * tag's pointer adds 8 px at 1080p to the side that faces the figure: the width behind, the height above (FR-111).
 */
function place(f: TagFigure, w: number, h: number, area: Box, ptr: boolean): Spot {
  const p = ptr ? TAG_POINTER : 0;
  const figH = f.box.y1 - f.box.y0;
  // RV-UX-Sb-01: a figure at or past the right edge keeps its tag inside the area
  const behindX = Math.min(f.box.x0 - GAP - (w + p), area.x1 - (w + p));
  if (behindX >= area.x0) return { x: behindX, y: clamp(f.box.y1 - figH * AT_HEIGHT - h / 2, area.y0, area.y1 - h), w: w + p, h, pointer: ptr ? 'right' : null };
  // above the head, its right end no further forward than the figure's front
  const x = clamp(f.box.x1 - w, area.x0, area.x1 - w);
  return { x, y: clamp(f.box.y0 - GAP - (h + p), area.y0, area.y1 - (h + p)), w, h: h + p, pointer: ptr ? 'down' : null };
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
  let followedTag: Box | null = null;
  for (const lane of walk.slice(0, TAG_CAP)) {
    const f = byLane.get(lane) as TagFigure;
    const kind: TagKind = lane === leader ? (lane === followed ? 'both' : 'leader') : lane === followed ? 'followed' : 'plain';
    const always = kind !== 'plain';
    let small = false;
    let role = !!input.roleLines?.has(lane);
    const full = input.size(lane, false, role);
    let spot = place(f, full.w, full.h, area, always);
    let { x, y, w, h } = spot;
    let box = { x0: x, y0: y, x1: x + w, y1: y + h };
    const under = covered(box);
    if (always && under) {
      // the leader's and the followed runner's tags never hide: move behind (left of) the list, at the same height
      x = clamp(under.x0 - GAP - w, area.x0, area.x1 - w);
      box = { x0: x, y0: y, x1: x + w, y1: y + h };
    }
    // Checked after the move above, so a tag moved out from under the list still stacks (RV-FE2-04).
    let pointer = spot.pointer;
    if ((kind === 'leader' || kind === 'both') && followedTag && hit(box, shown[0] as Box)) {
      // the leader's tag stacks directly above the followed runner's (below it at the area's top, RV-FE-S2-02),
      // right-aligned with it so a wider leader tag reaches away from the list, not under it (RV-FE-S2-01)
      x = clamp(followedTag.x1 - w, area.x0, area.x1 - w);
      y = followedTag.y0 - h < area.y0 ? followedTag.y1 : followedTag.y0 - h;
      box = { x0: x, y0: y, x1: x + w, y1: y + h };
      const stillUnder = covered(box);
      if (stillUnder) {
        x = clamp(stillUnder.x0 - GAP - w, area.x0, area.x1 - w);
        box = { x0: x, y0: y, x1: x + w, y1: y + h };
      }
      pointer = null; // its first spot's pointer would point beside the followed tag (RV-FE-S2-03)
    }
    if (!always && role && (shown.some((s) => hit(s, box)) || covered(box))) {
      // FR-116: a crowded plain tag first drops its role line
      role = false;
      const one = input.size(lane, false, false);
      spot = place(f, one.w, one.h, area, false);
      ({ x, y, w, h } = spot);
      box = { x0: x, y0: y, x1: x + w, y1: y + h };
    }
    if (!always && (shown.some((s) => hit(s, box)) || covered(box))) {
      // row 36: where crowded, try the small size before hiding
      const sm = input.size(lane, true, false);
      spot = place(f, sm.w, sm.h, area, false);
      ({ x, y, w, h } = spot);
      box = { x0: x, y0: y, x1: x + w, y1: y + h };
      small = true;
    }
    const hidden = !always && (shown.some((s) => hit(s, box)) || !!covered(box));
    if (!hidden) shown.push(box);
    if (kind === 'followed') followedTag = box;
    out.push({ lane, x, y, kind, hidden, small, role, w, h, pointer: kind === 'plain' ? spot.pointer : pointer });
  }
  return out;
}
