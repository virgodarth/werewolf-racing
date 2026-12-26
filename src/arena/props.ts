// WI-20261224-01 FR-320, FR-321 (design spec "Props"): the stalls, trees, couplets, firecracker strings, pots and the drum
// stage of the setting's anchors.json, repeated with their layer. Each slot names its prop. Pure: no clock, no randomness.
import type { Anchors } from './layers';
import { placed, type Tiling } from './market';

export type PropList = 'stall' | 'decor' | 'nearProp' | 'drum';
export interface Prop {
  list: PropList;
  kind: string;
  /** Its cell in the list's sheet. */
  frame: number;
  /** The centre, and the feet. */
  x: number;
  y: number;
  k: number;
}
/** Each sheet's cells in order, with the picture's box from the feet: left, top, right (stage px). */
const CELLS: Record<PropList, readonly (readonly [kind: string, x0: number, y0: number, x1: number])[]> = {
  stall: [['pair', -66, -62, 66], ['feast', -104, -82, 104], ['garden', -70, -62, 71]],
  decor: [['treeMai', -36, -96, 37], ['treeDao', -36, -96, 36], ['cauDoi', -52, -94, 52], ['phao', -20, -98, 12]],
  // the first is the long cake: any name that is not in the list
  nearProp: [['', -33, -28, 28], ['chung', -18, -34, 17], ['mai', -12, -31, 14], ['dao', -13, -30, 14]],
  drum: [['', -46, -62, 46]],
};
const PAD = { stall: 104, decor: 52, nearProp: 33, drum: 46 } as const;
const MID_PARALLAX = 0.6;
/** The most of one list on a screen; over every list the slots of anchors.json keep to it (props.test.ts). */
export const MAX_PROPS = 14;

/**
 * Every prop in view, back to front. The drum stands once, by the start line, in place of the stall there. Race cut
 * steps: 1 leaves the tall pieces and the near strip, 6 at most; 7 nothing.
 */
export function propsInView(anchors: Anchors, mid: Tiling, near: Tiling, scroll: number, cut: number): Prop[] {
  const out: Prop[] = [];
  if (cut >= 7) return out;
  const at = (list: PropList, t: Tiling, skip?: (x: number) => boolean) => {
    const slots = anchors[list];
    for (const p of placed(slots, t, PAD[list], MAX_PROPS)) {
      const kind = (Array.isArray(slots) && slots[p.k]?.kind) || '';
      if (!skip?.(p.x)) out.push({ list, kind, frame: Math.max(0, CELLS[list].findIndex(([k]) => k === kind)), x: p.x, y: p.y, k: 0 });
    }
  };
  const start = -scroll * MID_PARALLAX; // the first mid tile of the course
  const drum = Array.isArray(anchors.drum) ? anchors.drum[0] : undefined;
  if (cut < 1) at('stall', mid, (x) => !!drum && Math.abs(x - start - drum.x) < 120);
  at('decor', mid);
  if (cut < 1) at('drum', { x: start, tileW: Infinity });
  at('nearProp', near);
  return out;
}

/** The picture's box on the stage, for the trace and the tests. */
export function propBox(p: Prop): { x0: number; y0: number; x1: number; y1: number } {
  const [, x0, y0, x1] = CELLS[p.list][p.frame]!;
  return { x0: p.x + x0, y0: p.y + y0, x1: p.x + x1, y1: p.y };
}
