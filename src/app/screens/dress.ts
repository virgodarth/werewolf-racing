// WI-20261223-01 (FR-198 to FR-200, FR-202, FR-203, A-600, A-602): a theme's greeting line and screen décor on setup,
// podium and results. Both exist in the DOM only while their part is on; each call first removes what the last one
// added. The greeting is theme text set by textContent, never a participant name (R-016). The décor is design
// direction A, Đêm làng (P3): the arena's holiday-eve village drawn as static inline SVG in stage px on a 4 px grid,
// built element by element, never parsed from markup. No time or randomness anywhere here (NFR-88): flakes come from a hash.
import { suiteOn, type DecorColors, type ScreenScene, type Theme } from '../../styles/themes';
import { el } from '../dom';
import { sheetUrl } from '../scene';
import type { Lang } from '../strings';

export type DressKind = 'setup' | 'podium' | 'results';

const PART = { setup: 'setupDecor', podium: 'podiumDecor', results: 'resultsDecor' } as const;
const U = 4; // size.decor-grid
// shortcut: the silhouette and unlit-opening colours (the design spec's night token) are not in the theme's decorColors, which
// FE/arena owns in themes.ts; move them there if a second theme draws this village.
const NIGHT = '#140E38';
const UNLIT = '#2E2660';
const SVG_NS = 'http://www.w3.org/2000/svg';

type Shape = SVGElement;
const svgEl = (tag: string, attrs: Record<string, string | number>): Shape => {
  const e = document.createElementNS(SVG_NS, tag) as SVGElement;
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
};
const rect = (x: number, y: number, width: number, height: number, fill: string, opacity?: number): Shape =>
  svgEl('rect', { x, y, width, height, fill, ...(opacity === undefined ? {} : { opacity }) });

/** A house: wall, stepped roof with a snow cap per step, two windows (lit or not) and a door. */
function house(c: DecorColors, x: number, base: number, w: number, h: number, lit: readonly [boolean, boolean] = [false, true]): Shape[] {
  const s = [rect(x, base - h, w, h, NIGHT)];
  const steps = Math.ceil(w / (2 * U));
  for (let i = 0; i < steps; i++) s.push(rect(x - U + i * U, base - h - (i + 1) * U, w + 2 * U - 2 * i * U, U, NIGHT));
  for (let i = 0; i < steps; i++) {
    const y = base - h - (i + 1) * U - U / 2;
    s.push(rect(x - U + i * U, y, U * 1.5, U / 2, c.snow), rect(x + w + U - (i + 1.5) * U, y, U * 1.5, U / 2, c.snow));
  }
  lit.forEach((on, i) => s.push(rect(x + U + i * (w - 3 * U), base - h + U * 2, U * 2, U * 2, on ? c.window : UNLIT)));
  s.push(rect(x + w / 2 - U, base - U * 3, U * 2, U * 3, UNLIT));
  return s;
}

/** The communal house (đình): a long low roof with upturned eaves, snow along it, three lit openings. */
function dinh(c: DecorColors, x: number, base: number, w: number): Shape[] {
  const s = [
    rect(x, base - 5 * U, w, 5 * U, NIGHT),
    rect(x - 2 * U, base - 8 * U, w + 4 * U, 3 * U, NIGHT),
    rect(x - 3 * U, base - 10 * U, U, 2 * U, NIGHT),
    rect(x + w + 2 * U, base - 10 * U, U, 2 * U, NIGHT),
    rect(x - 2 * U, base - 8.5 * U, w + 4 * U, U / 2, c.snow),
    rect(x + 2 * U, base - 11 * U, w - 4 * U, 3 * U, NIGHT),
    rect(x + 2 * U, base - 11.5 * U, w - 4 * U, U / 2, c.snow),
  ];
  for (let i = 0; i < 3; i++) s.push(rect(x + U * 2 + i * ((w - 6 * U) / 2), base - 4 * U, U * 2, U * 2, c.window));
  return s;
}

/** A decorated fir: trunk, `tiers` tiers, two ornaments per tier and the bright-star shape on top. */
function tree(c: DecorColors, x: number, base: number, tiers: number): Shape[] {
  const s = [rect(x - U, base - 2 * U, 2 * U, 2 * U, c.trunk)];
  for (let i = 0; i < tiers; i++) s.push(rect(x - U * (tiers + 1 - i), base - U * (2 + (i + 1) * 3), U * 2 * (tiers + 1 - i), U * 3, c.tree));
  const orn = [c.santa, c.snow, c.ornament];
  for (let i = 0; i < tiers; i++)
    s.push(rect(x - U * (tiers - i) + ((i * 5) % 3) * U, base - U * (3 + i * 3), U, U, orn[i % 3]!), rect(x + U * (tiers - 1 - i), base - U * (4 + i * 3), U, U, orn[(i + 1) % 3]!));
  const ty = base - U * (2 + tiers * 3) - U * 2;
  s.push(rect(x - U / 2, ty - U, U, U * 3, c.brightStar), rect(x - U * 1.5, ty, U * 3, U, c.brightStar));
  return s;
}

/** The full moon with a 2-ring halo and 3 crater blocks. */
function moon(c: DecorColors, cx: number, cy: number, r: number): Shape[] {
  return [
    svgEl('circle', { cx, cy, r: r * 1.6, fill: c.moon, opacity: 0.08 }),
    svgEl('circle', { cx, cy, r: r * 1.25, fill: c.moon, opacity: 0.1 }),
    svgEl('circle', { cx, cy, r, fill: c.moon }),
    rect(cx - r * 0.45, cy - r * 0.3, U * 2, U * 2, c.moonShade),
    rect(cx + r * 0.2, cy + r * 0.25, U * 3, U * 2, c.moonShade),
    rect(cx - r * 0.1, cy + r * 0.5, U, U, c.moonShade),
  ];
}

const bright = (c: DecorColors, x: number, y: number): Shape[] => [
  rect(x - U / 2, y - U * 3, U, U * 7, c.brightStar),
  rect(x - U * 3, y, U * 7, U, c.brightStar),
  rect(x - U * 1.5, y - U, U * 3, U * 2, c.brightStar, 0.5),
];

/** `n` still flakes in the box, placed by a multiplicative hash of their index (no random source, NFR-88). */
function flakes(c: DecorColors, x0: number, y0: number, w: number, h: number, n: number, seed: number): Shape[] {
  return Array.from({ length: n }, (_, i) => {
    const a = Math.imul(i + seed, 2654435761) >>> 0;
    const big = (a & 7) === 0;
    return rect(x0 + (a % w), y0 + ((a >>> 11) % h), big ? U : U / 2, big ? U : U / 2, c.snow, 0.85);
  });
}

/** One low village band: a house, the đình, a fir and two or three more houses, on a night ground strip unless `ground` is false. */
function village(c: DecorColors, x0: number, base: number, o: { ground: boolean; low: boolean; tiers: number }): Shape[] {
  const s: Shape[] = [];
  if (o.ground) s.push(rect(x0 - 20, base, 1300 - x0, 720 - base, NIGHT), rect(x0 - 20, base, 1300 - x0, U / 2, c.snow));
  s.push(...house(c, x0 + 8, base, 36, o.low ? 16 : 22), ...dinh(c, x0 + 70, base, o.low ? 72 : 96));
  const t = x0 + (o.low ? 188 : 212);
  s.push(...tree(c, t, base, o.tiers), ...house(c, t + 38, base, 40, o.low ? 18 : 26), ...house(c, t + 106, base, 32, o.low ? 14 : 20, [true, true]));
  if (!o.low) s.push(...house(c, t + 168, base, 36, 24));
  return s;
}

/** Design spec "Screens and states": setup inside the header band; podium and results low at the bottom right. */
const SCENES: Record<DressKind, { h: number; draw: (c: DecorColors) => Shape[] }> = {
  setup: { h: 64, draw: (c) => [...moon(c, 1234, 30, 16), ...bright(c, 1180, 16), ...village(c, 904, 64, { ground: false, low: true, tiers: 3 }), ...flakes(c, 880, 4, 400, 56, 12, 9)] },
  podium: { h: 720, draw: (c) => [...moon(c, 1200, 590, 26), ...bright(c, 1092, 566), ...village(c, 836, 704, { ground: true, low: false, tiers: 5 }), ...flakes(c, 816, 540, 464, 160, 18, 3)] },
  results: { h: 720, draw: (c) => [...moon(c, 1206, 648, 18), ...bright(c, 1120, 640), ...village(c, 836, 712, { ground: true, low: true, tiers: 4 }), ...flakes(c, 816, 628, 464, 84, 14, 5)] },
};

function decorLayer(kind: DressKind): HTMLElement {
  const layer = el('div', `screen-decor decor-${kind}`);
  layer.dataset.testid = 'screen-decor';
  layer.setAttribute('aria-hidden', 'true');
  return layer;
}

/**
 * WI-20261224-01 FR-330 to FR-333: the drawn décor of a theme with the suite, as backgrounds of empty boxes: a file
 * shows once it is there, and a failed one shows nothing. Each box is a 300 px high row of its sheet.
 */
function drawnDecor(kind: DressKind, theme: Theme, scene: ScreenScene | null): HTMLElement {
  const layer = decorLayer(kind);
  layer.classList.add('decor-drawn');
  const part = (cls: string, sheet: Parameters<typeof sheetUrl>[1], row = 0) => {
    const e = el('div', cls);
    e.style.backgroundImage = `url("${sheetUrl(theme, sheet)}")`;
    e.style.backgroundPositionY = `${row * -300}px`;
    layer.append(e);
  };
  const river = scene?.id === 'river'; // its stalls are boats, and it has no lanterns to hang beside
  if (kind === 'setup') part('decor-all', 'ui/setup');
  else {
    if (kind === 'results') part('decor-top', 'ui/screens', 2);
    else {
      part('decor-top decor-edge', 'ui/screens', 0);
      if (!river) part('decor-top decor-edge', 'ui/screens', 1);
    }
    part('decor-stalls', 'bg/screens/stalls', (kind === 'podium' ? 2 : 3) + (river ? 4 : 0));
  }
  return layer;
}

/** The décor layer for `kind`: one aria-hidden, pointer-events-free box (app.css) holding one SVG. */
function decor(kind: DressKind, c: DecorColors): HTMLElement {
  const { h, draw } = SCENES[kind];
  const layer = decorLayer(kind);
  const svg = svgEl('svg', { width: 1280, height: h, viewBox: `0 0 1280 ${h}`, 'shape-rendering': 'crispEdges', focusable: 'false' });
  svg.append(...draw(c));
  layer.append(svg);
  return layer;
}

/**
 * Rewrites `host`'s greeting line (after its h1, read once: a plain `<p lang>`) and décor layer for `theme` in `lang`.
 * The setup décor goes inside the header band (its ground); the others are the stage's first child, under everything.
 * The drawn décor sits above the screen's scene and Setup's header band, and under all that follows.
 * WI-20261224-01: `scene` is the background behind the screen (stalls, or boats on the river).
 */
export function dress(host: HTMLElement, kind: DressKind, theme: Theme, lang: Lang, scene: ScreenScene | null = null): void {
  host.querySelectorAll('[data-testid=greeting-line], [data-testid=screen-decor]').forEach((e) => e.remove());
  const c = theme.decorColors;
  if (theme.parts[PART[kind]] && c) {
    const layer = decor(kind, c);
    (kind === 'setup' ? host.querySelector('header') ?? host : host).prepend(layer);
  } else if (theme.suite && suiteOn(theme, PART[kind])) {
    const layer = drawnDecor(kind, theme, scene);
    const under = host.querySelector(':scope > header, :scope > [data-testid=backdrop]');
    if (under) under.after(layer);
    else host.prepend(layer);
  }
  if (!theme.parts.greeting || !theme.greeting) return;
  const line = el('p', `greeting-line greeting-${kind}`, theme.greeting[lang]);
  line.dataset.testid = 'greeting-line';
  line.lang = lang;
  if (c) line.style.color = c.moon;
  host.querySelector('h1')?.after(line);
}
