// Scenery (FR-62, A-155, A-182): the race area's backdrop, code-drawn into the arena's one canvas with Phaser
// graphics, so it adds no texture and no image file. Reads only the camera view, never the engine.
import { atOf, screenX, type View } from './camera';

/** One scenery pixel is 4 screen px at 1080p: 8/3 stage px on the 1280x720 stage. */
export const SCENERY_PX = (4 * 720) / 1080;
export const PARALLAX_FAR = 0.15;
export const PARALLAX_NEAR = 0.5;
/** Row 34 ("add more surrounding landscape"): a mid layer of distant trees and roofs, and a foreground below the rows. */
export const PARALLAX_MID = 0.3;
export const PARALLAX_FORE = 1;
/** Under reduced motion the track scrolls in steps of this many stage px. */
export const REDUCED_STEP = 64;
/** Graphics draw straight to the canvas: no scenery texture is made (AC-FE-13 c, ≤ 16 MB). */
export const SCENERY_TEXTURE_BYTES = 0;

export interface Area {
  x0: number;
  y0: number;
  w: number;
  h: number;
}

export interface SceneryPlan {
  /** Track scroll in stage px (world x of the area's left edge); stepped under reduced motion. */
  scroll: number;
  /** Layer offsets in stage px, 0 under reduced motion. */
  far: number;
  mid: number;
  near: number;
  fore: number;
  /** The fence at track speed (A-335): world-anchored, so it steps with the track under reduced motion. */
  fence: number;
  /** Markers every 10% between start and finish, with their screen x, when inside the area. */
  markers: { pct: number; x: number }[];
  startX: number | null;
  finishX: number | null;
}

const inside = (x: number, a: Area) => x >= a.x0 - 8 && x <= a.x0 + a.w + 8;

/** World x of the area's left edge at the current zoom. */
const leftEdgePx = (view: View, w: number) => (view.center - view.span * atOf(view)) * (w / view.span);

/**
 * Track scroll that follows camera travel at the current zoom but does not move when only the span changes, so the
 * dither and the layers stay world-fixed through a span ease (RV-FE-S2-04). A change of `at` slides the whole view, so it counts.
 */
export class TrackScroll {
  private last: View | null = null;
  private px = 0;

  at(view: View, w: number): number {
    const prev = this.last;
    // A jump wider than the view (a new race, the Verification still) starts afresh.
    if (!prev || Math.abs(view.center - prev.center) > view.span) this.px = leftEdgePx(view, w);
    else this.px += ((view.center - prev.center) * w) / view.span - (atOf(view) - atOf(prev)) * w;
    this.last = view;
    return this.px;
  }

  reset(): void {
    this.last = null;
  }
}

export function planScenery(view: View, area: Area, reduced: boolean, travel = leftEdgePx(view, area.w)): SceneryPlan {
  let scroll = travel;
  if (reduced) scroll = Math.floor(scroll / REDUCED_STEP) * REDUCED_STEP;
  const shift = (pos: number) => screenX(pos, view, area.x0, area.w);
  const markers: { pct: number; x: number }[] = [];
  for (let k = 1; k <= 9; k++) {
    const x = shift(k / 10);
    if (inside(x, area)) markers.push({ pct: k * 10, x });
  }
  const s = shift(0);
  const f = shift(1);
  return {
    scroll,
    far: reduced ? 0 : -scroll * PARALLAX_FAR,
    mid: reduced ? 0 : -scroll * PARALLAX_MID,
    near: reduced ? 0 : -scroll * PARALLAX_NEAR,
    fore: reduced ? 0 : -scroll * PARALLAX_FORE,
    fence: -scroll,
    markers,
    startX: inside(s, area) ? s : null,
    finishX: inside(f, area) ? f : null,
  };
}

/** World-fixed dither specks on the track: a hash of the world column, no randomness. */
export function ditherSpecks(scroll: number, area: Area, rows: number): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  const step = SCENERY_PX * 6;
  const first = Math.floor(scroll / step);
  for (let c = first; c * step - scroll < area.w; c++) {
    const h = ((c * 2654435761) >>> 0) % 997;
    const x = area.x0 + c * step - scroll + (h % 5) * SCENERY_PX;
    const y = area.y0 + (area.h * (h % rows)) / rows + ((h >> 3) % 4) * SCENERY_PX * 3;
    out.push({ x, y });
  }
  return out;
}

/** The finish line: checkered in the race; in Verification a 4 px signal line, or none when every place is random (A-179). */
export type FinishLook = 'checker' | 'signal' | 'none';

/** RV-FE-S5-02 (Virgo, 2026-12-11): the all-random Verification neither draws nor centres on the finish line. */
export function finishLook(still: boolean, places: readonly { method: string }[] | undefined): FinishLook {
  if (!still) return 'checker';
  return places && places.length > 0 && places.every((p) => p.method === 'timeout') ? 'none' : 'signal';
}
