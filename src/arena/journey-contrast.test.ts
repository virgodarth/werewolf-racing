// AC-FE-14 a, AC-FE-17 f (NFR-44, NFR-53, SC 1.4.3, SC 1.4.11; design "Accessibility" and "Role line on tags"): contrast
// of every text-on-plate pair and every mark against every scene colour, computed from the tokens the draw code uses
// (src/styles/scene.ts, scenery-draw.ts COLOR); the HTML chips' CSS twins in tokens.css carry the same values.
import { describe, expect, it } from 'vitest';
import { SCENE } from '../styles/scene';
import { COLOR } from './scenery-draw';

type RGB = [number, number, number];
const rgb = (c: string | number): RGB => {
  const n = typeof c === 'number' ? c : parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const lin = (v: number) => {
  const s = v / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};
const lum = ([r, g, b]: RGB) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a: RGB, b: RGB) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p) as [number, number];
  return (x + 0.05) / (y + 0.05);
};
/** `fg` at `alpha` composited over `bg`. */
const over = (fg: RGB, alpha: number, bg: RGB): RGB => fg.map((v, i) => Math.round(v * alpha + (bg[i] as number) * (1 - alpha))) as RGB;
const PLATE = rgb(COLOR.plate);
const WHITE = rgb(COLOR.white);
const SIGNAL = rgb(COLOR.signal);
const MUTED = rgb(COLOR.muted); // the bar bridge icon and the role line's muted lavender (tokens.css --color-muted-on-plate)
const SETTINGS = [SCENE.s1, SCENE.s2, SCENE.s3, SCENE.s4, SCENE.s5] as const;
/** Every colour a setting draws behind the tags and marks, plus the track's. */
const GROUNDS: RGB[] = [
  ...SETTINGS.flatMap((s) => [...s.sky, ...s.far, ...s.ground, ...s.props, s.fence].map(rgb)),
  ...[COLOR.road, COLOR.roadDark, COLOR.speck, COLOR.laneLine].map(rgb),
];
const plate92 = (g: RGB) => over(PLATE, 0.92, g);
const worst = (f: (g: RGB) => number) => Math.min(...GROUNDS.map(f));

describe('journey contrast (AC-FE-14 a)', () => {
  it('text on its 92% plate over every scene colour: white (tags, chips, labels, status) ≥ 4.5:1', () => {
    expect(worst((g) => ratio(WHITE, plate92(g)))).toBeGreaterThanOrEqual(4.5);
  });

  it('plate ink on the gold leader and combined tags ≥ 4.5:1 (10.44:1)', () => {
    expect(ratio(PLATE, SIGNAL)).toBeCloseTo(10.44, 1);
  });

  it('marks ≥ 3:1 by their better side over every scene colour: crown (signal, plate edge), triangle, ring and pointer (white, plate edge)', () => {
    const better = (fill: RGB) => worst((g) => Math.max(ratio(fill, g), ratio(PLATE, g)));
    expect(better(SIGNAL)).toBeGreaterThanOrEqual(3);
    expect(better(WHITE)).toBeGreaterThanOrEqual(3);
  });

  it('bar marks on the band plate: bridge icon (muted) ≥ 3:1, flag and triangle (white) and crown (signal) ≥ 3:1; bar labels ≥ 4.5:1', () => {
    expect(ratio(MUTED, PLATE)).toBeGreaterThanOrEqual(3);
    expect(ratio(WHITE, PLATE)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(SIGNAL, PLATE)).toBeGreaterThanOrEqual(4.5);
    expect(ratio(MUTED, PLATE)).toBeCloseTo(8.99, 1);
  });

  it('the "50%" chip and the arch chips: white on the landmark chip red ≥ 4.5:1 (7.46:1)', () => {
    const chip = rgb(SCENE.landmark.chip); // tokens.css --scene-landmark-chip
    expect(ratio(WHITE, chip)).toBeCloseTo(7.46, 1);
  });
});

describe('role line contrast (AC-FE-17 f, NFR-53)', () => {
  it('role text #C9C3EE on the 92% plate ≥ 4.5:1 over S1 to S5 and the track (design worst 7.18:1)', () => {
    expect(MUTED).toEqual(rgb('#C9C3EE'));
    const w = worst((g) => ratio(MUTED, plate92(g)));
    expect(w).toBeGreaterThanOrEqual(4.5);
    expect(w).toBeGreaterThan(7);
  });

  it('plate role text on the gold tag ≥ 4.5:1', () => {
    expect(ratio(PLATE, SIGNAL)).toBeGreaterThanOrEqual(4.5);
  });
});
