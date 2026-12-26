import { describe, expect, it } from 'vitest';
import { clipFrame, FIGURES, partsFor, piece, PIECES } from './stand';

describe('WI-20261224-01 the victory stand (AC-FE-13)', () => {
  it('three boxes: the winner in the middle and highest, second left, third right, whole art pixels at 1080p', () => {
    const [one, two, three] = FIGURES;
    expect(FIGURES.map((f) => f.place)).toEqual([1, 2, 3]);
    expect([two.cx, one.cx, three.cx]).toEqual([272, 640, 1008]);
    expect([one.feetY, two.feetY, three.feetY]).toEqual([352, 412, 412]);
    expect(FIGURES.map((f) => Number(((f.size * 1.5) / 128).toFixed(6)))).toEqual([4, 3, 3]);
  });

  it('one, two and three places draw only their own steps, the centre last', () => {
    expect([1, 2, 3].map(partsFor)).toEqual([[2], [0, 2], [0, 1, 2]]);
  });

  it('the frame: from 0 after the lag, 120 ms each, looping', () => {
    expect([-1, 0, 119, 120, 959, 960].map((ms) => clipFrame(ms, 120))).toEqual([0, 0, 0, 1, 7, 0]);
  });

  it('no confetti piece starts or ends its fall outside its own area, in 2.6 s', () => {
    for (let i = 0; i < PIECES; i++) {
      const p = piece(i);
      const end = p.y + p.fall;
      if (i < 16) expect([p.x >= 366, p.x <= 914, end]).toEqual([true, true, 340]);
      else expect([(p.x >= 30 && p.x <= 354) || (p.x >= 920 && p.x <= 1244), p.y, end]).toEqual([true, 72, 392]);
      expect(p.delay + p.ms).toBeLessThanOrEqual(2600);
      expect(p.ms).toBeGreaterThanOrEqual(1500);
    }
  });
});
