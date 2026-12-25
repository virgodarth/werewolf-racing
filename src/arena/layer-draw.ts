// WI-20261223-02 layer renderer plan (FR-262, FR-263, FR-267, FR-268, A-740, A-755, A-795): which image layers to draw
// for a camera view, where and how faded, as plain data. arena.ts applies the plan to Phaser tile sprites; the tests
// read the plan as a recording stub. The track, lane lines, arches, bridge and markers stay code-drawn by
// scenery-draw.ts in the entry's colours. Pure: no engine import, no clock and no randomness (BR-15, BR-16).
import type { Theme, ThemeParts } from '../styles/themes';
import type { ArenaStrings } from './strings';
import type { JourneyPlan, Setting } from './journey';
import { SETTINGS, type LayerSet, type SettingKey } from './layers';
import { BAND_Y, LOW_TRACK_TOP, TRACK_END } from './scenery-draw';

/** A-740: parallax by depth; the fence and near layers move with the track. */
export const PARALLAX = { far: 0.25, mid: 0.6, fence: 1, near: 1 } as const;
type Depth = keyof typeof PARALLAX;
/**
 * Design spec 2.1 at the lowered horizon (FR-300; stage px): far 48 to 140, mid 72 to the lowered track top (ruling
 * "Mid layer band": 108 to 272 at 1080p, its street closing the gaps in the fence), the fence 64 px at 1080p ending there
 * too (ruling OQ-1: 208 to 272), near 619 to 656. Each band is its art's own height, so a tile keeps the width its
 * anchors are laid out on. Only a theme with the lowered horizon draws layers.
 */
export const BANDS: Record<Depth, { top: number; bottom: number }> = {
  far: { top: 48, bottom: 140 },
  mid: { top: 72, bottom: LOW_TRACK_TOP },
  fence: { top: LOW_TRACK_TOP - (64 * 720) / 1080, bottom: LOW_TRACK_TOP },
  near: { top: TRACK_END, bottom: BAND_Y },
};
/**
 * FR-262's order, back to front, of the image layers. The sun, clouds, dusk and fireworks go between `far-sky` and
 * `far-roofs`; the market parts between `mid` and `fence`; the track and runners between `fence` and `near`.
 */
export const ORDER = ['far-sky', 'far', 'far-roofs', 'mid', 'fence', 'near'] as const;
export type LayerName = (typeof ORDER)[number];
const depthOf = (name: LayerName): Depth => (name.startsWith('far') ? 'far' : (name as Depth));

export interface LayerOp {
  /** The setting the camera is in (its header name), and the setting whose file is drawn (S1 standing in, FR-267). */
  setting: SettingKey;
  from: SettingKey;
  name: LayerName;
  bitmap: ImageBitmap;
  /** Screen x of the leftmost tile's left edge, in (-tileW, 0]; tiles repeat to the right. */
  x: number;
  y: number;
  h: number;
  /** The tile's width at this height (the bitmap scaled to the band). */
  tileW: number;
  alpha: number;
  /** Back to front: the index in ORDER. */
  z: number;
}

const mod = (v: number, m: number) => ((v % m) + m) % m;
export const settingKey = (s: Setting): SettingKey => SETTINGS[s] as SettingKey;

/**
 * The layers for a view. `scroll` is the track's world x at the area's left edge (scenery.ts); under reduced motion
 * the journey plan snaps each blend to its 0.5 point, as the code-drawn scenery does (decision 36). Returns `normal`
 * when a setting in view has no layers to draw (no S1 either): the caller draws Normal's scenery for the whole view.
 */
export function planLayers(plan: JourneyPlan, scroll: number, layerSet: (s: SettingKey) => LayerSet | null): { ops: LayerOp[]; normal: boolean } {
  const w = plan.still ? (plan.w < 0.5 ? 0 : 1) : plan.w;
  // RV-fe-1-01: two settings drawn from one set (S1 standing in for both, FR-267) are one drawing at full opacity: faded,
  // both sides would land on the same tile sprites and the scenery would blink out at the change
  const one = plan.from === plan.to || (!!layerSet(settingKey(plan.from)) && layerSet(settingKey(plan.from))?.from === layerSet(settingKey(plan.to))?.from);
  const parts: [Setting, number][] = one ? [[w < 0.5 ? plan.from : plan.to, 1]] : [[plan.from, 1 - w], [plan.to, w]];
  const ops: LayerOp[] = [];
  for (const [s, alpha] of parts) {
    if (alpha <= 0) continue;
    const key = settingKey(s);
    const set = layerSet(key);
    if (!set) return { ops: [], normal: true };
    for (const name of ORDER) {
      const bitmap = set.layers[name];
      if (!bitmap || bitmap.height === 0) continue;
      const d = depthOf(name);
      const { top, bottom } = set.bands?.[d] ?? BANDS[d];
      const h = bottom - top;
      const tileW = (bitmap.width * h) / bitmap.height;
      // ADR-014, A-795: the offset is the scroll taken modulo the tile, so tiling holds at any course length
      ops.push({ setting: key, from: set.from, name, bitmap, x: -mod(scroll * PARALLAX[d], tileW), y: top, h, tileW, alpha, z: ORDER.indexOf(name) });
    }
  }
  ops.sort((a, b) => a.z - b.z);
  return { ops, normal: false };
}

/**
 * FR-267: on the Normal-scenery fallback only the petals, sparkles (as their switch says), the lion dance, the UI
 * animate-in and the finish burst animate; the parts that need the layers' anchors or the far sky stay off.
 */
export function partsFor(theme: Theme, normal: boolean): ThemeParts {
  if (!normal) return theme.parts;
  return { ...theme.parts, crowd: false, lanterns: false, branches: false, awnings: false, sunClouds: false, fireworks: false };
}

/** FR-268, A-744: the header names of a theme that has its own (the Tết market's), else the strings as they are. */
export function withLocNames(strings: ArenaStrings, theme: Theme, lang: 'vi' | 'en'): ArenaStrings {
  const names = theme.locNames?.[lang];
  if (!names) return strings;
  return { ...strings, loc_s1: names[0]!, loc_s2: names[1]!, loc_s3: names[2]!, loc_s4: names[3]!, loc_s5: names[4]! };
}
