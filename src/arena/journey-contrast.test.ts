// AC-FE-14 a, AC-FE-17 f (NFR-44, NFR-53, SC 1.4.3, SC 1.4.11; design "Accessibility" and "Role line on tags"): contrast
// of every text-on-plate pair and every mark against every scene colour, computed from the tokens the draw code uses
// (src/styles/scene.ts, scenery-draw.ts COLOR); the HTML marks' CSS in tokens.css and arena.css is checked against them below (RV-FE-S5-03).
import { describe, expect, it } from 'vitest';
import { SCENE } from '../styles/scene';
import { THEMES, normalTheme, type Theme } from '../styles/themes';
import { COLOR } from './scenery-draw';
import { FULL, mix, nightTrack } from './sky';
import { deltaE2000 } from '../styles/ciede2000';
import tokensCss from '../styles/tokens.css?raw';
import arenaCss from '../styles/arena.css?raw';
import appCss from '../styles/app.css?raw';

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

/** WI-20261227-02 AC-FE-02: the rules hold for every theme with the data, so each is a function that names its faults. */
describe('WI-20261223-02 ornament colours (AC-FE-50, NFR-134, A-778; WI-20261227-02 AC-FE-02)', () => {
  const themes = THEMES.filter((t) => t.ornament);
  const faults = (t: Theme): string[] => {
    const o = t.ornament!;
    /** Every colour the code of a theme with ornaments draws: the track, lane lines and specks, the ornaments, the burst and fireworks, the dusk. */
    const code = [t.colors.road, t.colors.roadDark, t.colors.speck, t.colors.laneLine, o.gold, o.goldDark, o.peach, o.red, o.ivory, o.outline, o.chip, ...o.burst, o.dusk];
    const text: [string, RGB, RGB][] = [
      ['ivory on the plate', rgb(o.ivory), PLATE], // the greeting line
      ['gold on the plate', rgb(o.gold), PLATE], // the gold ornament line beside plate text
      ['white on the chip', WHITE, rgb(o.chip)], // FR-224: the greeting chips' white text on ornament.chip
    ];
    return [
      ...code.filter((c) => Math.max(ratio(plate92(rgb(c)), rgb(c)), t.tagRim ? ratio(MUTED, rgb(c)) : 0) < 3).map((c) => `${c}: tag under 3:1`),
      ...code.filter((c) => deltaE2000(c, '#FFD23F') < 10).map((c) => `${c}: close to #FFD23F`),
      ...text.filter(([, a, b]) => ratio(a, b) < 4.5).map(([what]) => `${what}: under 4.5:1`),
    ];
  };

  it('AC-FE-50: for every theme with ornaments: tag plate or rim ≥ 3:1 on each code colour, none near #FFD23F, its texts ≥ 4.5:1', () => {
    expect(themes.map((t) => t.id)).toContain('newyear');
    for (const t of themes) expect(faults(t), t.id).toEqual([]);
    expect(ratio(WHITE, PLATE)).toBeGreaterThanOrEqual(4.5);
  });

  it('AC-FE-02: planted faults: a yellow track, a pale chip, a dark ivory and gold, a mid tone without the rim', () => {
    const t = themes[0]!;
    const orn = (o: Partial<NonNullable<Theme['ornament']>>): Theme => ({ ...t, ornament: { ...t.ornament!, ...o } });
    expect(faults({ ...t, colors: { ...t.colors, road: '#FFD23F' } })).toEqual(['#FFD23F: close to #FFD23F']);
    expect(faults(orn({ chip: '#F4F8FF' }))).toEqual(['white on the chip: under 4.5:1']);
    expect(faults(orn({ ivory: '#241B5E', gold: '#241B5E' }))).toEqual(['ivory on the plate: under 4.5:1', 'gold on the plate: under 4.5:1']);
    expect(faults({ ...orn({ red: '#3E4A66' }), tagRim: false })).toContain('#3E4A66: tag under 3:1');
  });
});

describe('WI-20261224-01 the night tint (AC-FE-03, NFR-169, §4f; WI-20261227-02 AC-FE-02)', () => {
  const themes = THEMES.filter((t) => t.ornament && t.suite);
  const num = (c: string) => parseInt(c.slice(1), 16);
  const steps = Array.from({ length: 21 }, (_, i) => i / 20);
  const track = (t: Theme, w: number): RGB[] => {
    const k = nightTrack(t, w)!;
    const lane = rgb(k.laneLine);
    return [k.road, k.roadDark, k.speck, k.laneLine, k.dash, k.kerb].map(rgb).concat([over(lane, 0.65, rgb(k.road)), over(lane, 0.65, rgb(k.roadDark)), over(lane, 0.7, rgb(k.road))]);
  };
  const best = (g: RGB, rim: RGB) => Math.max(ratio(plate92(g), g), ratio(rim, g));
  const faults = (t: Theme): string[] => {
    const o = t.ornament!;
    const s = t.suite!;
    const rim = t.tagRim ? rgb(s.nightRim) : PLATE; // arena.css shows the rim under [data-rim] only
    const code = [o.gold, o.goldDark, o.peach, o.red, o.ivory, o.outline, o.chip, s.lanternGlow, s.burstCore, ...s.bursts.flat(), ...s.mai, ...s.dao, ...s.cake, ...s.cloth];
    return [
      ...steps.flatMap((w) => track(t, w).filter((g) => best(g, rim) < 3).map((g) => `track at ${w}: ${g}`)),
      // the colours of the props, petals, bursts and lanterns behind the tags, tinted at every step or not at all
      ...code.flatMap((c) => steps.filter((w) => best(rgb(mix(num(c), num(s.night), FULL.scene * w)), rim) < 3).map((w) => `${c} at ${w}`)),
      ...code.filter((c) => deltaE2000(c, '#FFD23F') < 10).map((c) => `${c}: close to #FFD23F`),
    ];
  };

  it('for every theme with ornaments and a suite: the plate or the night rim holds 3:1 on every track and prop colour at every 0.05 step', () => {
    expect(themes.map((t) => t.id)).toContain('newyear');
    for (const t of themes) expect(faults(t), t.id).toEqual([]);
  });

  it("New Year's day rim would not hold it", () => {
    const ny = themes.find((t) => t.id === 'newyear')!;
    expect(Math.min(...steps.flatMap((w) => track(ny, w).map((g) => best(g, MUTED))))).toBeLessThan(3);
  });

  it('AC-FE-02: planted faults: a dark night rim, no rim at all, a yellow lantern glow', () => {
    const t = themes[0]!;
    const suite = (s: Partial<NonNullable<Theme['suite']>>): Theme => ({ ...t, suite: { ...t.suite!, ...s } });
    expect(faults(suite({ nightRim: t.suite!.night })).some((f) => f.startsWith('track at'))).toBe(true);
    expect(faults({ ...t, tagRim: false }).length).toBeGreaterThan(0);
    expect(faults(suite({ lanternGlow: '#FFD23F' }))).toEqual(['#FFD23F: close to #FFD23F']);
  });

  it('arena.css takes the rim from the entry while the arena says night', () => {
    expect(arenaCss).toMatch(/\[data-rim\]\[data-night\] :is\(\.ar-tag, \.ar-marker, \.ar-arch-chip, \.ar-find-option\) \{\s*outline-color: var\(--night-rim\);/);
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

describe('the still switch (WI-20261223-02 AC-FE-47, SC 1.4.11, SC 1.4.3, RV-ux-1-02)', () => {
  const token = (name: string) => rgb(new RegExp(`--${name}: (#[0-9a-f]{6})`, 'i').exec(tokensCss)![1]!);
  /** A colour the app.css rule for exactly this selector sets, as its token. */
  const set = (selector: string, prop: string) => {
    const rules = [...appCss.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^}]*)\}/g)];
    const body = rules.filter((m) => m[1]!.split(',').some((x) => x.trim() === selector)).map((m) => m[2]!).join(';');
    return token(new RegExp(`(?:^|[;\\s])${prop}: (?:[^;]* )?var\\(--(color-[a-z0-9-]+)\\)`).exec(body)![1]!);
  };
  const ON = ".still-btn[aria-checked='true']";

  it('AC-FE-47: on is told from off by its fill, 3:1 or more against the bar; its text 4.5:1 on that fill', () => {
    expect(ratio(set(ON, 'background'), PLATE)).toBeGreaterThanOrEqual(3); // off is transparent: the bar's plate shows
    expect(ratio(set(ON, 'color'), set(ON, 'background'))).toBeGreaterThanOrEqual(4.5);
    expect(ratio(token('color-plate-2'), PLATE)).toBeLessThan(3); // the first build's fill
  });

  it('AC-FE-47: focus shows on the filled switch: a ring on the bar and a plate line inside the fill', () => {
    expect(ratio(set(`${ON}:focus-visible`, 'outline'), PLATE)).toBeGreaterThanOrEqual(3);
    expect(ratio(set(`${ON}:focus-visible`, 'box-shadow'), set(ON, 'background'))).toBeGreaterThanOrEqual(3);
  });
});
