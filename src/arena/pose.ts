// WI-20261225-03 FR-354: a still moved about its feet by code alone (design spec "The movement"). Pure: the same state
// and phase always give the same pose. One cycle is phase 0 to 1 and lasts as long as today's 8 frames (ANIM_MS x FRAMES).
import type { Anim } from './assets';

export interface Pose {
  /** Height off the road, as a share of the figure's height. */
  lift: number;
  /** Degrees about the feet; forward (to the right) is positive. */
  lean: number;
  /** Taller and shorter by this share of the height. */
  stretch: number;
  squash: number;
}
export const REST: Pose = { lift: 0, lean: 0, stretch: 0, squash: 0 };

/** The share of a run cycle spent on the ground, squashed. */
const CONTACT = 0.2;
const hop = (u: number) => 4 * u * (1 - u);
const bump = (u: number) => Math.sin(Math.PI * u);

export function pose(anim: Anim, phase: number, reduced: boolean): Pose {
  if (reduced) return REST;
  switch (anim) {
    case 'run': {
      if (phase < CONTACT) return { ...REST, lean: 5, squash: 0.06 * bump(phase / CONTACT) };
      const u = (phase - CONTACT) / (1 - CONTACT);
      return { lift: 0.09 * hop(u), lean: 5, stretch: 0.04 * bump(u), squash: 0 };
    }
    case 'idle':
      return { ...REST, stretch: 0.01 * (1 - Math.cos(2 * Math.PI * phase)) };
    case 'victory': // two jumps a cycle: the first tilts left, the second right
      return { ...REST, lift: 0.16 * hop((phase * 2) % 1), lean: -4 * Math.sin(2 * Math.PI * phase) };
    case 'defeat': {
      const k = phase * phase * (3 - 2 * phase);
      return { ...REST, lean: 0 - 6 * k, squash: 0.08 * k };
    }
  }
}
