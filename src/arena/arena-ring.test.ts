// WI-20261222-01 AC-FE-08 a (FR-188, CH-07): the followed runner's ring, moved out of the frame loop into draw.ts, gets
// a 1 px muted rim around its plate edge only while the theme has tagRim.
import { describe, expect, it } from 'vitest';
import type Phaser from 'phaser';
import { drawRing } from './draw';
import { COLOR } from './scenery-draw';
import arenaSource from './arena.ts?raw';

function recorder() {
  const calls: { c: number; w: number; h: number }[] = [];
  let c = 0;
  const g = {
    fillStyle: (colour: number) => ((c = colour), g),
    fillEllipse: (_x: number, _y: number, w: number, h: number) => (calls.push({ c, w, h }), g),
  };
  return { g: g as unknown as Phaser.GameObjects.Graphics, calls };
}

describe('the followed runner ring (AC-FE-08)', () => {
  it('AC-FE-08: plate edge, white ring and the theme road centre; a muted rim 1 px outside the plate only with tagRim', () => {
    for (const k of [0.5, 1]) {
      const plain = recorder();
      drawRing(plain.g, 100, 200, k, 0x123456, false, COLOR);
      expect(plain.calls.map((x) => x.c)).toEqual([COLOR.plate, COLOR.white, 0x123456]);
      const rim = recorder();
      drawRing(rim.g, 100, 200, k, 0x123456, true, COLOR);
      expect(rim.calls.map((x) => x.c)).toEqual([COLOR.muted, COLOR.plate, COLOR.white, 0x123456]);
      const [r, p] = rim.calls as unknown as [{ w: number; h: number }, { w: number; h: number }];
      expect([r.w - p.w, r.h - p.h]).toEqual([2, 2]);
    }
    expect(arenaSource).toMatch(/drawRing\(under, m\.x, baseline, d\.scale, ink\?\.road \?\? road, theme\.tagRim, ink \?\? COLOR\)/);
  });
});
