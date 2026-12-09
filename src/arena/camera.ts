// Camera plan (FR-16, FR-17): which lanes are drawn, at what scale, row and x. Reads positions and state only,
// never a role or a name, and never writes to the snapshot (INV-2).
import type { GameState } from '../engine';

/** Design spec v2 "Camera rules", A-74, DA-02: 15% of the course, ending 0.8% ahead of the leader. */
export const SPAN = 0.15;
export const LEAD_AHEAD = 0.008;
/** During a cut the span ends 1% ahead of the target. */
export const CUT_AHEAD = 0.01;
export const MAX_DRAWN = 10; // FR-17
/** DA-03, NFR-15: 128 px for the focus, 96 px for the rest at 1280x720. */
export const SCALE_FOCUS = 1;
export const SCALE_OTHER = 0.75;
/** DA-04: four depth rows 32 px apart, in stage coordinates; row = lane mod 4. */
export const BASELINES = [282, 314, 346, 378] as const;
/** Characters stay left of the leaderboard panel. */
export const X_MIN = 70;
export const X_MAX = 890;

export interface DrawnLane {
  lane: number;
  scale: number;
  row: number;
  baseline: number;
  x: number;
}

export interface CameraPlan {
  span: { start: number; end: number };
  /** The lane at 1.0x: the leader, or the cut target. */
  focus: number;
  /** Rank order. */
  drawn: DrawnLane[];
  /** Every lane by rank: position descending, equal positions by lane. */
  ranked: number[];
}

export function rankLanes(positions: readonly number[]): number[] {
  return positions.map((_, l) => l).sort((a, b) => (positions[b] as number) - (positions[a] as number) || a - b);
}

/** Camera option B, Virgo's pick of 2026-12-09 (FE1-02): at least 76 stage px between drawn characters. */
export const MIN_GAP = 76;

export function planCamera(
  snapshot: { state: GameState; positions: readonly number[] },
  cut: { lane: number } | null,
): CameraPlan {
  const { positions } = snapshot;
  const ranked = rankLanes(positions);
  const pos = (l: number) => positions[l] as number;
  const atStart = snapshot.state === 'READY' || snapshot.state === 'START_COUNTDOWN' || positions.every((p) => p === 0);
  const target = cut && cut.lane < positions.length ? cut.lane : null;
  const focus = target ?? (ranked[0] ?? 0);
  const end = target !== null ? pos(target) + CUT_AHEAD : pos(focus) + LEAD_AHEAD;
  const start = end - SPAN;

  let lanes: number[];
  if (atStart && target === null) lanes = positions.map((_, l) => l).slice(0, MAX_DRAWN);
  else lanes = ranked.filter((l) => pos(l) >= start && pos(l) <= end).slice(0, MAX_DRAWN);
  if (target !== null && !lanes.includes(target)) {
    if (lanes.length === MAX_DRAWN) lanes.pop();
    lanes.push(target);
    lanes = ranked.filter((l) => lanes.includes(l));
  }

  const drawn = lanes.map((lane) => {
    const row = lane % BASELINES.length;
    const x = X_MIN + ((pos(lane) - start) / SPAN) * (X_MAX - X_MIN);
    return {
      lane,
      scale: lane === focus ? SCALE_FOCUS : SCALE_OTHER,
      row,
      baseline: BASELINES[row] as number,
      x: Math.min(X_MAX, Math.max(X_MIN, x)),
    };
  });
  spread(drawn);
  return { span: { start, end }, focus, drawn, ranked };
}

/**
 * At least MIN_GAP between characters, ties in rank order. Right to left, each one moves left of the one before;
 * if that pushes past X_MIN, left to right, each one moves right of the one before (RV-FE-07). Ten characters need
 * 9 x 76 = 684 px, which fits in 70 to 890, so both bounds hold.
 */
function spread(drawn: DrawnLane[]): void {
  const byX = [...drawn].sort((a, b) => b.x - a.x);
  for (let i = 1; i < byX.length; i++) {
    const d = byX[i] as DrawnLane;
    d.x = Math.min(d.x, (byX[i - 1] as DrawnLane).x - MIN_GAP);
  }
  const last = byX[byX.length - 1];
  if (last && last.x < X_MIN) {
    last.x = X_MIN;
    for (let i = byX.length - 2; i >= 0; i--) {
      const d = byX[i] as DrawnLane;
      d.x = Math.max(d.x, (byX[i + 1] as DrawnLane).x + MIN_GAP);
    }
  }
}
