// WI-20261224-01 FR-310, FR-311 (design spec "Dusk and night"): the dusk and night tints of a theme with a suite, from the
// camera's course position and the race clock, never from race time (BR-16). One night weight drives every layer and the
// track. Pure but for SkyTint's own state: the caller passes the frame's ms.
import type { SceneryColors } from '../styles/scene';
import { hex } from '../styles/scene';
import type { Theme } from '../styles/themes';
import { COLOR, type TrackInk } from './scenery-draw';

/** Full strengths: dusk and night on the far layer, night on what stands before it and on the track. */
export const FULL = { dusk: 0.4, far: 0.65, scene: 0.3, track: 0.4 } as const;
/** NFR-174: no drawn alpha moves faster than 0.10 a second. */
const PER_MS = 0.1 / 1000;
const NIGHT_END = 0.6;
const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const toward = (from: number, to: number, by: number) => (to > from ? Math.min(to, from + by) : Math.max(to, from - by));

/** §4g: where the change to night starts, so that it is full by 60% on every clock. */
export const nightStart = (clockSeconds: number): number => (clockSeconds <= 30 ? 0.28 : 0.4);

export interface Tint {
  /** The far layer's dusk alpha, 0 to 0.4, before night takes it over. */
  dusk: number;
  /** The night weight, 0 to 1. */
  night: number;
}
export const tintTarget = (center: number, clockSeconds: number, night: boolean): Tint => {
  const start = nightStart(clockSeconds);
  return { dusk: FULL.dusk * clamp(center / 0.2), night: night ? clamp((center - start) / (NIGHT_END - start)) : 0 };
};

/** The drawn tint: it follows its target at the allowed rate. `dtMs` Infinity (still scenery) sets it at once. */
export class SkyTint implements Tint {
  dusk = 0;
  night = 0;
  private fresh = true;

  step(dtMs: number, target: Tint): Tint {
    const dt = this.fresh ? Infinity : dtMs;
    this.fresh = false;
    // dusk waits while night moves: both at once would add up to more than the rate
    if (this.night === target.night || dt === Infinity) this.dusk = toward(this.dusk, target.dusk, dt * PER_MS);
    this.night = toward(this.night, target.night, (dt * PER_MS) / FULL.far);
    return this;
  }

  /** While nobody sees the arena: the next step takes its target at once. */
  reset(): void {
    this.fresh = true;
  }
}

/** `colour` under `over` at `alpha`. */
export const mix = (colour: number, over: number, alpha: number): number => {
  const ch = (sh: number) => Math.round(((colour >> sh) & 255) * (1 - alpha) + ((over >> sh) & 255) * alpha) << sh;
  return ch(16) | ch(8) | ch(0);
};
const TRACK_KEYS = ['road', 'roadDark', 'speck', 'laneLine'] as const satisfies readonly (keyof SceneryColors)[];
/** The track's colours at night weight w, with the night rim; null for a theme without a suite. */
export function nightTrack(theme: Theme, w: number): TrackInk | null {
  if (!theme.suite || !theme.ornament) return null;
  const night = hex(theme.suite.night);
  const at = (c: number) => mix(c, night, FULL.track * w);
  const [road, roadDark, speck, laneLine] = TRACK_KEYS.map((k) => at(hex(theme.colors[k]))) as [number, number, number, number];
  return { road, roadDark, speck, laneLine, dash: at(COLOR.white), kerb: at(hex(theme.ornament.outline)), plate: COLOR.plate, white: COLOR.white, muted: hex(theme.suite.nightRim) };
}

/** A tint as the two colours of Phaser's MULTIPLY_ADD mode: texture × mul + add. */
export interface Wash {
  mul: number;
  add: number;
}
/** Dusk at alpha `d`, then night at alpha `n`, laid over a picture. Writes into `out`: it runs each frame. */
export function wash(out: Wash, dusk: number, d: number, night: number, n: number): Wash {
  out.mul = mix(0xffffff, 0, 1 - (1 - d) * (1 - n));
  out.add = mix(mix(0, dusk, d), night, n);
  return out;
}
