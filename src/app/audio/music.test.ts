// WI-20261221-01 AC-FE-07 to AC-FE-09 (FR-147, FR-148, FR-153, A-506, A-509): the picked file is the only sound. On the
// fake sink, over whole flow sequences: one C4 start at GO, no stop or cut until a confirmed stop, Race again or New
// race; the mixer has one bed; mute, the unlock and a hidden tab apply to that one bed. Replaces cues.test.ts,
// mixer.test.ts and visibility.test.ts, whose kept behaviour is here.
import { describe, expect, it } from 'vitest';
import type { Snapshot } from '../../engine';
import { cueActions, cueView, type CueView } from './cues';
import { createAudio } from './index';
import { createMixer } from './mixer';
import { dB, FakeAudioContext } from './test-support/fake-audio';
import { fakeDoc, gainToOut, sources, toGo, view } from './test-support/audio-env';
import { TRACKS } from './tunes';

const TRACK = TRACKS[0]!;
const settle = () => new Promise((r) => setTimeout(r, 0));
let clock = 1000;
/** An audio module on the fake sink with the first track picked; `decoded` settles its fetch and decode first. */
async function setup({ ctx = new FakeAudioContext() as FakeAudioContext | null, decoded = true, muted = false } = {}) {
  const d = fakeDoc();
  let release!: () => void;
  const held = new Promise<void>((r) => (release = r));
  const audio = createAudio(ctx?.asContext ?? null, muted, {
    now: () => clock,
    doc: d.doc,
    publish: false,
    load: async () => {
      if (!decoded) await held;
      return new ArrayBuffer(8);
    },
  });
  audio.setTune(TRACK);
  await settle();
  return { ctx, audio, d, release: async () => (release(), await settle()) };
}
type A = Awaited<ReturnType<typeof setup>>['audio'];
const c4 = (a: A) => a.log.map((e) => [e.action, e.reason]);
const run = (a: A, views: CueView[]) => views.forEach((v) => ((clock += 16), a.update(v)));
const bed = (ctx: FakeAudioContext) => sources(ctx).at(-1)!;

const end = (finishedCount: number, remainingMs = 0): CueView[] => [
  view({ flow: 'Verification', finishedCount, remainingMs }),
  view({ flow: 'Podium', finishedCount, remainingMs }),
  view({ flow: 'Results', finishedCount, remainingMs }),
];
/** The three ways a race reaches the end screens without a host stop. */
const ENDINGS: [string, CueView[]][] = [
  ['every runner stopped', [view({ finishedCount: 2 }), view({ flow: 'FinalStretch', finishedCount: 3, remainingMs: 9000 }), view({ flow: 'Finishing', finishedCount: 8, remainingMs: 4000 }), ...end(8, 4000)]],
  ['the clock reached 0:00', [view({ finishedCount: 1, remainingMs: 1000 }), view({ flow: 'Finishing', finishedCount: 1, remainingMs: 0 }), ...end(1)]],
  ['Skip', [view({ finishedCount: 1 }), view({ flow: 'Verification', finishedCount: 1, command: 'skip' }), ...end(1).slice(1)]],
];
const RACE_AGAIN = view({ flow: 'Ready', command: 'raceAgain', remainingMs: 30_000 });
const NEW_RACE = view({ flow: 'Rules', command: 'newRace', remainingMs: 30_000 });

describe('AC-FE-07: play-on and cuts (FR-147, Q-111, A-506)', () => {
  it.each(ENDINGS)('AC-FE-07 (a), (b), (e): one C4 start at GO and nothing more through %s, Verification, Podium and Results', async (_name, views) => {
    const { ctx, audio } = await setup();
    run(audio, [...toGo, ...views]);
    expect(audio.log).toEqual([expect.objectContaining({ cue: 'C4', action: 'start', reason: null, tune: TRACK, offset_ms: 0 })]);
    expect(audio.log[0]!.start_at! - audio.log[0]!.event_at).toBeLessThanOrEqual(100);
    expect(audio.state.bed).toBe('C4');
    expect(bed(ctx!).stoppedAt).toBeNull();
  });

  it.each([
    ['a confirmed stop in Racing', [view({ flow: 'Cancelled', command: 'stop' })]],
    ['a confirmed stop in Finishing', [view({ flow: 'Finishing', finishedCount: 8 }), view({ flow: 'Cancelled', finishedCount: 8, command: 'stop' })]],
    ['Race again from Results', [...ENDINGS[0]![1], RACE_AGAIN]],
    ['New race from Results', [...ENDINGS[2]![1], NEW_RACE]],
    ['Race again from Podium', [...ENDINGS[1]![1].slice(0, -1), RACE_AGAIN]],
  ] as [string, CueView[]][])('AC-FE-07 (c): %s logs one C4 cut that reaches −60 dB within 200 ms', async (_name, views) => {
    const { ctx, audio } = await setup();
    run(audio, [...toGo, ...views]);
    expect(c4(audio)).toEqual([['start', null], ['cut', null]]);
    const cut = audio.log[1]!;
    expect(cut.ramp_end_at! - cut.event_at).toBeLessThanOrEqual(200);
    const src = bed(ctx!);
    expect(dB(gainToOut(ctx!, src, ctx!.currentTime + 0.2))).toBeLessThanOrEqual(-60);
    expect(src.stoppedAt).toBeLessThanOrEqual(ctx!.currentTime + 0.2);
    expect(audio.state.bed).toBeNull();
  });

  it('AC-FE-07 (c): after the stop, Race again from Cancelled cuts nothing more; the next GO starts the music again', async () => {
    const { audio } = await setup();
    run(audio, [...toGo, view({ flow: 'Cancelled', command: 'stop' }), RACE_AGAIN, ...toGo]);
    expect(c4(audio)).toEqual([['start', null], ['cut', null], ['start', null]]);
  });

  it('AC-FE-07 (d): Restart countdown logs nothing, and the countdown after it starts the music at GO', async () => {
    const { audio } = await setup();
    run(audio, [toGo[0]!, toGo[1]!, toGo[2]!, view({ flow: 'Ready', command: 'restartCountdown' })]);
    expect(audio.log).toEqual([]);
    run(audio, toGo.slice(1));
    expect(c4(audio)).toEqual([['start', null]]);
  });

  it('AC-FE-07 (e): cueActions over every flow pair gives only C4 start at GO and C4 cut at the host\'s ends, never stop', () => {
    const flows = ['Rules', 'Assembly', 'Ready', 'Countdown', 'Racing', 'FinalStretch', 'Finishing', 'Verification', 'Podium', 'Results', 'Cancelled'] as const;
    const hints = [null, 'restartCountdown', 'stop', 'skip', 'raceAgain', 'newRace'] as const;
    const seen = new Set<string>();
    for (const p of flows) for (const n of flows) for (const command of hints) for (const a of cueActions(view({ flow: p }), view({ flow: n, command }))) seen.add(`${a.cue} ${a.action}`);
    expect([...seen].sort()).toEqual(['C4 cut', 'C4 start']);
  });

  it('cueView carries counts and the flow only (Q-09)', () => {
    const snap = { finishedCount: 2, remainingMs: 5000, participants: [{}, {}, {}] } as unknown as Snapshot;
    expect(cueView(snap, 'Racing', null, 'skip')).toEqual({ flow: 'Racing', digit: null, finishedCount: 2, remainingMs: 5000, runners: 3, command: 'skip' });
  });
});

describe('AC-FE-08: only the music (FR-148)', () => {
  it('AC-FE-08 (c): the mixer has one bed, a cut and a mute, and no crowd, one-shot or duck', () => {
    const ctx = new FakeAudioContext();
    const made: number[] = [];
    const m = createMixer(ctx.asContext, (c, out, at) => {
      const s = c.createBufferSource();
      s.connect(out);
      s.start(at);
      made.push(at);
      return { duration: Infinity, stop: (t) => s.stop(t), onended: null };
    });
    expect(Object.keys(m).sort()).toEqual(['bed', 'cut', 'play', 'setMuted']);
    expect(ctx.nodes.filter((n) => n.kind === 'gain')).toHaveLength(1); // the master only: no bed, crowd or shot bus
    expect(m.bed).toBeNull();
    m.play(0);
    expect(m.bed).toBe('C4');
    m.play(1); // a second start replaces the first: still one bed
    const [first, second] = sources(ctx);
    expect(first!.stoppedAt).toBeCloseTo(1.05, 6);
    expect(second!.stoppedAt).toBeNull();
    m.cut(0.18, 2);
    expect(m.bed).toBeNull();
    expect(second!.stoppedAt).toBeCloseTo(2.18, 6);
    expect(dB(gainToOut(ctx, second!, 2.18))).toBeLessThanOrEqual(-60);
    expect(made).toEqual([0, 1]);
  });
});

describe('AC-FE-09: toggle, unlock, hidden tab (FR-153, A-509)', () => {
  it('AC-FE-09 (a): mute ramps the master to −60 dB within 100 ms while C4 plays, and back; the bed keeps running', async () => {
    const { ctx, audio } = await setup();
    run(audio, toGo);
    const src = bed(ctx!);
    ctx!.currentTime = 2;
    audio.setMuted(true);
    expect(dB(gainToOut(ctx!, src, 2.1))).toBeLessThanOrEqual(-60);
    expect(src.stoppedAt).toBeNull();
    ctx!.currentTime = 2.5;
    audio.setMuted(false);
    expect(dB(gainToOut(ctx!, src, 2.6))).toBeGreaterThan(-1.5);
    expect(audio.state.muted).toBe(false);
    expect(c4(audio)).toEqual([['start', null]]);
  });

  it('AC-FE-09 (a): a late start under mute is silent until unmute', async () => {
    const { ctx, audio, release } = await setup({ decoded: false, muted: true });
    run(audio, toGo);
    await release();
    expect(c4(audio)).toEqual([['drop', 'not-ready'], ['start', 'late']]);
    const src = bed(ctx!);
    expect(dB(gainToOut(ctx!, src, 0.2))).toBeLessThanOrEqual(-60);
    ctx!.currentTime = 1;
    audio.setMuted(false);
    expect(dB(gainToOut(ctx!, src, 1.1))).toBeGreaterThan(-1.5);
  });

  it('AC-FE-09 (b): nothing plays before the unlock: GO is a locked drop; the unlock then starts the music late', async () => {
    const { audio } = await setup({ ctx: null });
    run(audio, toGo);
    expect(c4(audio)).toEqual([['drop', 'locked']]);
    const ctx = new FakeAudioContext();
    audio.attach(ctx.asContext);
    expect(sources(ctx)).toEqual([]); // nothing until the file is decoded
    await settle();
    expect(c4(audio)).toEqual([['drop', 'locked'], ['start', 'late']]);
  });

  it('AC-FE-09 (c): a hidden tab suspends the context; on return it resumes, and the playing music is neither stopped nor restarted', async () => {
    const { ctx, audio, d } = await setup();
    run(audio, toGo);
    const src = bed(ctx!);
    d.set('hidden');
    expect(ctx!.calls).toEqual(['suspend']);
    run(audio, [view({ flow: 'Finishing', finishedCount: 8 }), ...end(8)]);
    d.set('visible');
    run(audio, [view({ flow: 'Results', finishedCount: 8 })]);
    expect(ctx!.calls).toEqual(['suspend', 'resume']);
    expect(src.stoppedAt).toBeNull();
    expect(sources(ctx!)).toHaveLength(1);
    expect(c4(audio)).toEqual([['start', null]]);
  });

  it('AC-FE-09 (c): GO while hidden is dropped and starts the music on return with reason catch-up', async () => {
    const { audio, d } = await setup();
    run(audio, toGo.slice(0, 4));
    d.set('hidden');
    run(audio, [toGo[4]!, view({ flow: 'FinalStretch' })]);
    expect(audio.state.bed).toBeNull();
    d.set('visible');
    expect(c4(audio)).toEqual([['drop', 'hidden'], ['start', 'catch-up']]);
    expect(audio.log.at(-1)!.tune).toBe(TRACK);
  });

  it('AC-FE-09 (c): on return after the music was cut, nothing starts', async () => {
    const { audio, d } = await setup();
    run(audio, [...toGo, ...ENDINGS[0]![1]]);
    d.set('hidden');
    d.set('visible');
    run(audio, [RACE_AGAIN]);
    d.set('hidden');
    d.set('visible');
    expect(c4(audio)).toEqual([['start', null], ['cut', null]]);
  });

  it('AC-FE-09 (c): a hidden spell before GO changes nothing: the countdown into GO starts the music on time', async () => {
    const { audio, d } = await setup();
    run(audio, [view({ flow: 'Results', finishedCount: 8 })]);
    d.set('hidden');
    clock += 300_000;
    d.set('visible');
    run(audio, [RACE_AGAIN, ...toGo.slice(1)]);
    expect(c4(audio)).toEqual([['start', null]]);
  });
});
