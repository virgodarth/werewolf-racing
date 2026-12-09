// Camera plan (FR-16, FR-17): which lanes are drawn, at what scale, row and x. Reads positions and state only,
// never a role or a name, and never writes to the snapshot (INV-2). T-FE-14 changes these numbers at the gate.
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
  /** Lanes, back rows first, so overlaps always stack the same way. */
  drawOrder: number[];
  /** Every lane by rank: position descending, equal positions by lane. */
  ranked: number[];
}

export function rankLanes(positions: readonly number[]): number[] {
  return positions.map((_, l) => l).sort((a, b) => (positions[b] as number) - (positions[a] as number) || a - b);
}

/** T-FE-14: the camera numbers the gate compares. `minGap` is the least stage px between drawn characters. */
export interface CameraTuning {
  span: number;
  scaleOther: number;
  minGap: number;
}

/**
 * The options shown to Virgo at the Task 3.a gate (FE1-02). A is the spec; B keeps every AC-FE-04 number and adds a
 * minimum gap; C narrows the span; D narrows the span and shrinks the others. Virgo picked B on 2026-12-09.
 * The harness can still show any option (`arena.html?...&cam=`).
 */
export const CAMERA_OPTIONS = {
  A: { span: SPAN, scaleOther: SCALE_OTHER, minGap: 0 },
  B: { span: SPAN, scaleOther: SCALE_OTHER, minGap: 76 },
  C: { span: 0.05, scaleOther: SCALE_OTHER, minGap: 76 },
  D: { span: 0.04, scaleOther: 0.6, minGap: 64 },
} as const satisfies Record<string, CameraTuning>;
export const DEFAULT_CAMERA: CameraTuning = CAMERA_OPTIONS.B;

export function planCamera(
  snapshot: { state: GameState; positions: readonly number[] },
  cut: { lane: number } | null,
  tuning: CameraTuning = DEFAULT_CAMERA,
): CameraPlan {
  const { positions } = snapshot;
  const ranked = rankLanes(positions);
  const pos = (l: number) => positions[l] as number;
  const atStart = snapshot.state === 'READY' || snapshot.state === 'START_COUNTDOWN' || positions.every((p) => p === 0);
  const target = cut && cut.lane < positions.length ? cut.lane : null;
  const focus = target ?? (ranked[0] ?? 0);
  const end = target !== null ? pos(target) + CUT_AHEAD : pos(focus) + LEAD_AHEAD;
  const start = end - tuning.span;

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
    const x = X_MIN + ((pos(lane) - start) / tuning.span) * (X_MAX - X_MIN);
    return {
      lane,
      scale: lane === focus ? SCALE_FOCUS : tuning.scaleOther,
      row,
      baseline: BASELINES[row] as number,
      x: Math.min(X_MAX, Math.max(X_MIN, x)),
    };
  });
  if (tuning.minGap > 0) {
    // Right to left, ties in rank order: each character at least minGap left of the one before it.
    const byX = [...drawn].sort((a, b) => b.x - a.x);
    for (let i = 1; i < byX.length; i++) {
      const d = byX[i] as DrawnLane;
      d.x = Math.max(X_MIN, Math.min(d.x, (byX[i - 1] as DrawnLane).x - tuning.minGap));
    }
  }
  const drawOrder = [...drawn].sort((a, b) => a.row - b.row).map((d) => d.lane);
  return { span: { start, end }, focus, drawn, drawOrder, ranked };
}
