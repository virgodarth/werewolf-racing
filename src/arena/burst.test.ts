import { describe, expect, it } from 'vitest';
import { BURST_LIFE, burstDots, burstStage, OPEN } from './burst';

const PAIR = ['#F4A93A', '#FFADBD'] as const;

describe('one burst shape (WI-20261224-01, design spec "One burst")', () => {
  it('no square leaves the circle, at every radius the race, finale and screens use, ring stage included', () => {
    for (let r = 12; r <= 40; r++)
      for (const d of burstDots(r, PAIR, '#FFF6DC'))
        for (const [x, y] of [[d.x, d.y], [d.x + d.size, d.y], [d.x, d.y + d.size], [d.x + d.size, d.y + d.size]] as const) expect(Math.hypot(x, y), `r ${r}`).toBeLessThanOrEqual(r);
  });

  it('0.8 r spokes with tips of 2 px, 3 px from radius 30, in both colours, a white 4 px centre last; the same every time', () => {
    for (const [r, size] of [[24, 2], [30, 3]] as const) {
      const dots = burstDots(r, PAIR, '#FFF6DC');
      const n = Math.round(0.8 * r);
      const far = dots.filter((d) => d.colour === PAIR[0] && d.size === size && Math.hypot(d.x + size / 2, d.y + size / 2) > 0.86 * r);
      expect(far).toHaveLength(n);
      expect(dots.filter((d) => d.colour === PAIR[1])).toHaveLength(n + Math.ceil(n / 2));
      expect(dots.at(-1)).toEqual({ x: -2, y: -2, size: 4, colour: '#FFFFFF' });
      expect(burstDots(r, PAIR, '#FFF6DC')).toEqual(dots);
    }
  });

  it('life 1.8 s: ring at 0.6 r to 0.3 s, open to 0.9 s, then fading at 0.45 and falling at most 4.5 px', () => {
    expect([burstStage(-0.01), burstStage(BURST_LIFE)]).toEqual([null, null]);
    expect(burstStage(0.29)).toEqual({ scale: 0.6, alpha: 1, fall: 0 });
    expect(burstStage(0.3)).toBe(OPEN);
    expect(burstStage(0.9)).toEqual({ scale: 1, alpha: 0.45, fall: 0 });
    expect(burstStage(1.799)!.fall).toBeLessThanOrEqual(4.5);
  });
});
