// Shared helpers for the facade tests: a fake document for visibilitychange, a fixed clock and views.
import type { CueView } from '../cues';
import { FakeAudioContext, type FakeNode } from './fake-audio';

export function fakeDoc() {
  const listeners: (() => void)[] = [];
  const doc = {
    visibilityState: 'visible' as 'visible' | 'hidden',
    addEventListener: (_t: string, f: () => void) => listeners.push(f),
    removeEventListener: () => {},
  };
  const set = (s: 'visible' | 'hidden') => {
    doc.visibilityState = s;
    for (const f of listeners) f();
  };
  return { doc, set };
}

export const view = (p: Partial<CueView> = {}): CueView => ({ flow: 'Racing', digit: null, finishedCount: 0, remainingMs: 20_000, runners: 8, command: null, ...p });

/** The views of a countdown into the race: Ready, 3, 2, 1, GO. */
export const toGo: CueView[] = [view({ flow: 'Ready' }), view({ flow: 'Countdown', digit: 3 }), view({ flow: 'Countdown', digit: 2 }), view({ flow: 'Countdown', digit: 1 }), view({ flow: 'Racing' })];

/** The gain from a node to the destination at context time t. */
export function gainToOut(ctx: FakeAudioContext, n: FakeNode, t: number): number {
  if (n === ctx.destination) return 1;
  return n.gain.at(t) * Math.max(0, ...n.outputs.map((o) => gainToOut(ctx, o, t)));
}
export const sources = (ctx: FakeAudioContext) => ctx.nodes.filter((n) => n.kind === 'bufferSource');
