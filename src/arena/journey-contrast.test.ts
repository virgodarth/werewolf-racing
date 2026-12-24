// AC-FE-14 a, AC-FE-17 f (NFR-44, NFR-53, SC 1.4.3, SC 1.4.11; design "Accessibility" and "Role line on tags"): contrast
// of every text-on-plate pair and every mark against every scene colour, computed from the tokens the draw code uses
// (src/styles/scene.ts, scenery-draw.ts COLOR); the HTML marks' CSS in tokens.css and arena.css is checked against them below (RV-FE-S5-03).
import { describe, expect, it } from 'vitest';
import { SCENE } from '../styles/scene';
import { THEMES, normalTheme, type Theme } from '../styles/themes';
import { COLOR } from './scenery-draw';
import tokensCss from '../styles/tokens.css?raw';
import arenaCss from '../styles/arena.css?raw';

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
/**
 * Every colour a setting draws behind the tags and marks, plus the track's, for every theme (WI-20261222-01 NFR-85 a:
 * today's thresholds hold under each theme; Normal's are today's SCENE and COLOR values).
 */
const groundsOf = (t: Theme): RGB[] => [
  ...t.palettes.flatMap((s) => [...s.sky, ...s.far, ...s.ground, ...s.props, s.fence].map(rgb)),
  ...[t.colors.road, t.colors.roadDark, t.colors.speck, t.colors.laneLine].map(rgb),
];
const GROUNDS: RGB[] = THEMES.flatMap(groundsOf);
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

describe('the CSS the HTML marks use equals the colours computed above (RV-FE-S5-03)', () => {
  const token = (name: string) => tokensCss.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1]?.trim().toLowerCase();
  /** Every block of a selector in arena.css, joined. */
  const rule = (sel: string) => [...arenaCss.matchAll(new RegExp(`(?:^|\\n)${sel.replace(/[.*]/g, (c) => `\\${c}`)}\\s*\\{([^}]*)\\}`, 'g'))].map((m) => m[1]).join('\n');
  const hex6 = (n: number) => `#${n.toString(16).padStart(6, '0')}`;

  it('tokens.css: plate, signal, muted and the landmark chip are the TypeScript copies', () => {
    expect(token('--color-plate')).toBe(hex6(COLOR.plate));
    expect(token('--color-signal')).toBe(hex6(COLOR.signal));
    expect(token('--color-muted-on-plate')).toBe(hex6(COLOR.muted));
    expect(token('--scene-landmark-chip')).toBe(SCENE.landmark.chip.toLowerCase());
  });

  it('the tag and list plate is the plate at 92%, by token, with no literal left in arena.css', () => {
    const [r, g, b] = PLATE;
    expect(token('--color-plate-92')).toBe(`rgba(${r}, ${g}, ${b}, 0.92)`);
    expect(arenaCss).not.toMatch(/rgba\(36,\s*27,\s*94/);
    expect(rule('.ar-tag')).toMatch(/background:\s*var\(--color-plate-92\)/);
    expect(rule('.ar-board')).toMatch(/background:\s*var\(--color-plate-92\)/);
  });

  it('the role line is muted on plate tags and plate on the gold ones; the follow outcome is signal (decision 38)', () => {
    expect(rule('.ar-tag-role')).toMatch(/color:\s*var\(--color-muted-on-plate\)/);
    expect(arenaCss).toMatch(/\.ar-tag\.both \.ar-tag-role \{\s*color:\s*var\(--color-plate\)/);
    expect(rule('.ar-follow-out')).toMatch(/color:\s*var\(--color-signal\)/);
  });

  it('RV-UX-Sb-03: the pointer has a 1 stage px (1.5 px at 1080p) plate edge on all four sides', () => {
    const f = arenaCss.match(/\.ar-tag\.ptr-down::after \{[^}]*filter:([^;]+);/)?.[1] ?? '';
    for (const off of ['1px 0 0', '-1px 0 0', '0 1px 0', '0 -1px 0']) expect(f).toContain(`drop-shadow(${off} var(--color-plate))`);
  });
});

describe('WI-20261222-01 tag rim contrast (AC-FE-08 b, NFR-85 b, FR-188)', () => {
  const N = normalTheme();
  /** The colours a theme defines for itself: a slot equal to Normal's (a fallback, FR-187) is held to the Normal tests. */
  const own = (t: Theme): string[] => {
    const out: string[] = [];
    t.palettes.forEach((p, i) => {
      const q = N.palettes[i]!;
      for (const k of ['sky', 'far', 'ground', 'props'] as const) p[k].forEach((c, j) => c !== q[k][j] && out.push(c));
      if (p.fence !== q.fence) out.push(p.fence);
    });
    for (const [k, v] of Object.entries(t.colors)) if (v !== N.colors[k as keyof Theme['colors']]) out.push(v);
    const d = t.decorColors;
    if (d) out.push(d.snow, d.star, d.tree, d.trunk, ...d.lights, d.garland, d.bow);
    return out;
  };
  it('AC-FE-08 b: for each theme with tagRim, the 92% plate or the muted rim reaches 3:1 against every colour it defines', () => {
    const rimmed = THEMES.filter((t) => t.tagRim);
    expect(rimmed.length).toBeGreaterThan(0);
    for (const t of rimmed) {
      for (const c of own(t)) {
        const g = rgb(c);
        expect(Math.max(ratio(plate92(g), g), ratio(MUTED, g)), `${t.id} ${c}`).toBeGreaterThanOrEqual(3);
      }
    }
  });
  it('AC-FE-08 b: Normal has no rim and defines nothing of its own', () => {
    expect(N.tagRim).toBe(false);
    expect(own(N)).toEqual([]);
  });
});

describe('WI-20261223-01 Christmas Eve parts contrast (AC-FE-09, NFR-92)', () => {
  const parted = THEMES.filter((t) => t.decorColors && Object.values(t.parts).some(Boolean));
  /** Moon, star, windows, the sleigh group, reindeer, props and the banner board, as the draw code uses them. */
  const partColours = (t: Theme): [string, string][] => {
    const d = t.decorColors!;
    return Object.entries({
      moon: d.moon, moonShade: d.moonShade, brightStar: d.brightStar, window: d.window,
      sleigh: d.sleigh, brass: d.brass, santa: d.santa, trim: d.trim, face: d.face, sack: d.sack,
      reindeer: d.reindeer, antler: d.antler, harness: d.harness,
      banner: d.banner, bannerEdge: d.bannerEdge, post: d.post,
      carrot: d.carrot, coal: d.coal, cane: d.cane, ornament: d.ornament, bow: d.bow, tree: d.tree, trunk: d.trunk,
      ...Object.fromEntries(d.presents.map((p, i) => [`present${i}`, p])),
    });
  };
  it('AC-FE-09: every tag, chip and mark plate (92%) or its muted rim reaches 3:1 against each new arena colour', () => {
    expect(parted.length).toBeGreaterThan(0);
    for (const t of parted) {
      expect(t.tagRim, `${t.id}: the parts rely on the rim`).toBe(true);
      for (const [k, c] of partColours(t)) {
        const g = rgb(c);
        expect(Math.max(ratio(plate92(g), g), ratio(MUTED, g)), `${t.id} ${k} ${c}`).toBeGreaterThanOrEqual(3);
      }
    }
  });
  it('AC-FE-09: the greeting chips\' white text on their plate (the banner green) ≥ 4.5:1', () => {
    for (const t of parted) expect(ratio(WHITE, rgb(t.decorColors!.banner)), t.id).toBeGreaterThanOrEqual(4.5);
  });
});
