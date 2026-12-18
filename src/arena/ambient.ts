// Ambient details (FR-95, A-336, A-362, Q-51): one anchor per 300 strip-layer scenery px, placed by a hash of world
// position. Wall-clock phase sets the animation only; nothing here reads the race, time sources or randomness (BR-15, BR-16).
import { SCENERY_PX } from './scenery';

/** Anchor spacing in stage px of the strip layer: 300 scenery px, 1,200 px at 1080p. */
export const ANCHOR_PX = 300 * SCENERY_PX;
/** The anchor stands at most this far past its cell start, so a 1,280 px view holds at most 2 anchors. */
const JITTER_PX = ANCHOR_PX / 4;
export const WOLF_CYCLE_MS = 8000;
export const WOLF_SHOWN_MS = 2000;
/** RV-UX-Sa-09: the wolf fades in and out over this long, inside its 2 s. */
export const WOLF_FADE_MS = 300;
/** Every detail, the wolf included, runs on the wolf's 8 s cycle (RV-FE-S3-02). */
const CYCLE_MS = WOLF_CYCLE_MS;

const hash = (k: number) => Math.imul(k | 0, 2654435761) >>> 0;
const anchorOf = (k: number) => k * ANCHOR_PX + (hash(k) % 1000) * (JITTER_PX / 1000);

export interface Ambient {
  /** World x of the anchor (strip-layer stage px). */
  anchorX: number;
  /** A hash-chosen variant 0 to 2 (a different pose or figure), by world position only. */
  variant: number;
  /** Animation phase 0 to 1 from wall-clock time; 0 (the still pose) under reduced motion. */
  phase: number;
  /** S4's wolf: 2 s of each 8 s cycle; always, still, under reduced motion. */
  wolfVisible: boolean;
  /** The wolf's opacity: 0 to 1 over the first and last 300 ms of its 2 s; 1, still, under reduced motion. */
  wolfAlpha: number;
}

/** Anchors whose world x lies in [left, left + width]. */
export function anchorsIn(left: number, width: number): number[] {
  const out: number[] = [];
  for (let k = Math.floor(left / ANCHOR_PX) - 1; anchorOf(k) <= left + width; k++) if (anchorOf(k) >= left) out.push(anchorOf(k));
  return out;
}

export function ambientAt(worldX: number, phaseMs: number, reduced: boolean): Ambient {
  const k = Math.floor(worldX / ANCHOR_PX);
  const h = hash(k);
  // Each anchor runs its own offset in the cycle, so details do not move in step.
  const t = reduced ? 0 : (((phaseMs + (h % CYCLE_MS)) % CYCLE_MS) + CYCLE_MS) % CYCLE_MS;
  const wolfVisible = reduced || t < WOLF_SHOWN_MS;
  const wolfAlpha = reduced ? 1 : wolfVisible ? Math.min(1, t / WOLF_FADE_MS, (WOLF_SHOWN_MS - t) / WOLF_FADE_MS) : 0;
  return { anchorX: anchorOf(k), variant: h % 3, phase: t / CYCLE_MS, wolfVisible, wolfAlpha };
}
