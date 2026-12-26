// WI-20261224-01 the one firework shape, for the race, the finale and the screens (design spec "One burst", "Life").
// Pure: the caller passes the radius, the colours and the seconds since the burst began; it draws the squares itself.

/** One square, its top left corner in whole px from the burst's centre. */
export interface BurstDot {
  x: number;
  y: number;
  size: number;
  colour: string;
}

/** The open burst of radius r: spokes from the core out, a tip on each, a second ring half a step round, a white centre. No square leaves the circle. */
export function burstDots(r: number, [a, b]: readonly [string, string], core: string): BurstDot[] {
  const out: BurstDot[] = [];
  const dot = (angle: number, far: number, size: number, colour: string) => {
    const d = Math.min(far, r - (size + 1) * Math.SQRT1_2); // half the square's diagonal and the rounding
    out.push({ x: Math.round(Math.cos(angle) * d - size / 2), y: Math.round(Math.sin(angle) * d - size / 2), size, colour });
  };
  const n = Math.round(0.8 * r);
  const step = (2 * Math.PI) / n;
  const tip = r >= 30 ? 3 : 2;
  for (let i = 0; i < n; i++) {
    for (let d = 0.24 * r; d < 0.86 * r; d += 2.2) dot(i * step, d, d < 0.5 * r ? 1 : 2, d < 0.42 * r ? core : a);
    dot(i * step, 0.94 * r, tip, a);
    dot((i + 0.5) * step, 0.68 * r, tip, b);
  }
  for (let i = 0; i < n / 2; i++) dot(i * 2 * step + 0.2, 0.34 * r, 2, b);
  out.push({ x: -2, y: -2, size: 4, colour: '#FFFFFF' });
  return out;
}

export const BURST_LIFE = 1.8;
/** Where a burst is `s` seconds after it began: the share of its radius to draw, its alpha and how far it fell; null when out. Still: draw `OPEN`. */
export function burstStage(s: number): { scale: number; alpha: number; fall: number } | null {
  if (s < 0 || s >= BURST_LIFE) return null;
  if (s < 0.3) return { scale: 0.6, alpha: 1, fall: 0 };
  return s < 0.9 ? OPEN : { scale: 1, alpha: 0.45, fall: (s - 0.9) * 5 };
}
export const OPEN = { scale: 1, alpha: 1, fall: 0 } as const;
