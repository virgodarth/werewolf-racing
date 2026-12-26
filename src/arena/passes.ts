// WI-20261224-01 FR-317, NFR-172 (requirements §4d, design spec "Sky passes"): a dragon, paper lanterns or kites cross the
// sky at set times of the race clock, clear of the lion dance and the FinalStretch panel. Pure functions of the race's
// elapsed time and its clock (BR-50); the camera has no say.
export type PassKind = 'dragon' | 'skyLanterns' | 'kites';
const KINDS: readonly PassKind[] = ['dragon', 'skyLanterns', 'kites'];
const W = 1280;
/** Stage px from a pass's left end to its right end; `x` is the left end. */
export const PASS_W: Record<PassKind, number> = { dragon: 290, skyLanterns: 322, kites: 358 };
/** The standing dragon: its body from x 143 to 426. */
const STILL_X = 141;
export const passMs = (clockSeconds: number): number => (clockSeconds <= 30 ? 8000 : 10_000);

/** §4d: every start, in turn. From 18 s every 40 s while it ends before the panel can open; 120 s fits three from 18 s every 20 s. */
export function passStarts(clockSeconds: number): { atMs: number; kind: PassKind }[] {
  const panel = 900 * clockSeconds - 10_000;
  const every = clockSeconds === 120 ? 20_000 : 40_000;
  const out: { atMs: number; kind: PassKind }[] = [];
  if (clockSeconds <= 30) return [{ atMs: 0, kind: 'dragon' }];
  for (let at = 18_000; at + 10_000 <= panel && (clockSeconds !== 120 || out.length < 3); at += every) out.push({ atMs: at, kind: KINDS[out.length % 3]! });
  return out;
}

export interface Pass {
  kind: PassKind;
  x: number;
  /** The dragon's of 8, 120 ms each. */
  frame: number;
}
/** The last clock's starts, kept: they are read each frame. */
let kept: { clock: number; starts: ReturnType<typeof passStarts> } = { clock: 0, starts: [] };
/** The pass on screen, or null; under still the dragon stands until the first runner is home (`home`), then the finale has the sky. */
export function passAt(elapsedMs: number, clockSeconds: number, still: boolean, home = false): Pass | null {
  if (still) return home ? null : { kind: 'dragon', x: STILL_X, frame: 0 };
  const ms = passMs(clockSeconds);
  if (kept.clock !== clockSeconds) kept = { clock: clockSeconds, starts: passStarts(clockSeconds) };
  for (const { atMs, kind } of kept.starts) {
    const into = elapsedMs - atMs;
    if (into >= 0 && into < ms) return { kind, x: -PASS_W[kind] + ((W + PASS_W[kind]) * into) / ms, frame: Math.floor(into / 120) % 8 };
  }
  return null;
}

/** The pictures of a pass: the dragon by its top left corner, a lantern or a kite by its centre. */
export function passItems(p: Pass, elapsedMs: number): { x: number; y: number; k: number; frame: number }[] {
  if (p.kind === 'dragon') return [{ x: p.x, y: 50, k: 0, frame: p.frame }];
  if (p.kind === 'kites') return [0, 1, 2, 3].map((i) => ({ x: p.x + 32 + i * 98, y: i % 2 ? 71 : 66, k: 0, frame: i }));
  // 12 lanterns about 26 px apart in two sizes, each bobbing 2 px over 3 s
  return Array.from({ length: 12 }, (_, i) => ({ x: p.x + 18 + i * 26, y: 68 + ((i * 17) % 28) + 2 * Math.sin((2 * Math.PI * elapsedMs) / 3000 + i * 2), k: 0, frame: (i * 5) % 12 < 5 ? 0 : 1 }));
}
