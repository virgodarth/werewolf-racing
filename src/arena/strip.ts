// Course strip plan (FR-25, DA-06): every runner in one of 100 density bins, the top-10 dots, the found
// runner's pin and the camera bracket. Drawn by arena.ts with Phaser graphics.
export const BINS = 100;
/** DA-06: the pin label flips to the left of the pin within 15% of the finish. */
export const FLIP_WITHIN = 0.15;

export interface StripPlan {
  bins: number[];
  dots: { lane: number; at: number }[];
  pin: { lane: number; at: number; labelSide: 'left' | 'right' } | null;
  bracket: { start: number; end: number };
}

const clamp01 = (p: number) => Math.min(1, Math.max(0, p));

export function planStrip(
  snapshot: { positions: readonly number[]; top10: readonly number[] },
  pinLane: number | null,
  span: { start: number; end: number },
): StripPlan {
  const bins = new Array<number>(BINS).fill(0);
  for (const p of snapshot.positions) bins[Math.min(BINS - 1, Math.floor(clamp01(p) * BINS))]! += 1;
  const at = (l: number) => clamp01(snapshot.positions[l] as number);
  const dots = snapshot.top10.map((lane) => ({ lane, at: at(lane) }));
  const pin =
    pinLane !== null && pinLane < snapshot.positions.length
      ? { lane: pinLane, at: at(pinLane), labelSide: at(pinLane) > 1 - FLIP_WITHIN ? ('left' as const) : ('right' as const) }
      : null;
  return { bins, dots, pin, bracket: { start: span.start, end: span.end } };
}
