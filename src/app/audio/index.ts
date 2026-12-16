// The audio module (FR-71 to FR-76, A-231, A-237, A-315): loaded by dynamic import(); owns the context hand-over,
// the hidden tab, mute and the cue log. It reads views only and sends nothing back (BR-11, INV-1); nothing throws out.
import { cueActions, type CueAction, type CueId, type CueView } from './cues';
import { C13_CUT_S, createMixer, type Mixer } from './mixer';
import { prewarm, renderTrack, synthVoice } from './synth';
import { isFileTrack, type TrackId } from './tunes';

export { loadFile } from './loader';

/** One cue-log entry, the fields of Brief §6 only: cue IDs and times, no participant data (R-016, A-313). */
export interface CueLogEntry {
  seq: number;
  cue: CueId;
  action: 'start' | 'stop' | 'cut' | 'drop';
  event_at: number;
  offset_ms: number;
  start_at: number | null;
  ramp_end_at: number | null;
  reason: 'locked' | 'hidden' | 'catch-up' | null;
  /** The track ID, on C4 start entries only (FR-127, A-412); never a display name. */
  tune?: TrackId;
}

export interface AudioState {
  context_state: 'none' | 'suspended' | 'running';
  muted: boolean;
  bed: CueId | null;
  voices: number;
  output_latency_ms: number | null;
}

export interface Audio {
  update(view: CueView): void;
  attach(ctx: BaseAudioContext): void;
  setMuted(on: boolean): void;
  /** The race music for the next C4 (A-413); idempotent, and a C4 already playing keeps its buffer. */
  setTune(track: TrackId): void;
  readonly log: readonly CueLogEntry[];
  readonly state: AudioState;
}

interface VisibilityDoc {
  visibilityState: string;
  addEventListener(type: 'visibilitychange', f: () => void): void;
}
export interface AudioEnv {
  /** performance.now() in the page (Q-10). */
  now(): number;
  doc: VisibilityDoc | null;
  /** Publish window.__audioLog and window.__audioState read-only (A-313). */
  publish: boolean;
}

const RACE = new Set(['Racing', 'FinalStretch', 'Finishing']);
/** RV-B-04: the engine advances only in the countdown and the race, and never past the clock's end. */
const ADVANCING = new Set(['Countdown', ...RACE]);
const COUNTDOWN_MS = 3000;
/** NFR-27 counts from the event's frame, so the ramps leave room for the sync's own time: C2 80 ms of 100, C15 180 ms of 200. */
const CUT_SECONDS: Partial<Record<CueId, number>> = { C2: 0.08, C15: 0.18 };
const BEDS: ReadonlySet<CueId> = new Set(['C4', 'C5', 'C6', 'C11']);
/** RV-B-03: cues that answer a host press (Skip, a confirmed stop, Final results); never part of a catch-up. */
const HOST_CUES: ReadonlySet<CueId> = new Set(['C10', 'C13', 'C14']);
/**
 * RV-B-01, A-306: a hidden tab runs no frames, and on return the engine catches up at most 300 steps (5 s) per frame,
 * so the catch-up spans ceil(lag / 5 s) views. The view carries no step count (remainingMs follows the wall clock),
 * so the catch-up is held open for that many frames at 100 ms each. RV-B-04: the lag is what the engine had left to
 * run when the tab hid (the countdown plus the clock, at most), 0 outside the countdown and the race, and the
 * catch-up also ends once the flow leaves them.
 * shortcut: assumes frames of at most 100 ms on return and drops any cue in that window; upgrade if the view ever
 * carries the engine's step, and end the catch-up when the step stops jumping.
 */
const catchUpWindowMs = (lagMs: number) => Math.ceil(lagMs / 5000) * 100;
const lagMs = (hiddenMs: number, atHide: CueView | null) => (atHide && ADVANCING.has(atHide.flow) ? Math.min(hiddenMs, atHide.remainingMs + COUNTDOWN_MS) : 0);

const defaultEnv = (): AudioEnv => ({
  now: () => performance.now(),
  doc: typeof document === 'undefined' ? null : document,
  publish: typeof window !== 'undefined',
});

export function createAudio(initial: BaseAudioContext | null, muted: boolean, env: AudioEnv = defaultEnv()): Audio {
  let ctx: BaseAudioContext | null = null;
  let mixer: Mixer | null = null;
  let prev: CueView | null = null;
  let hidden = env.doc?.visibilityState === 'hidden';
  /** From visible through the catch-up window; the first view after visible always counts (A-306). */
  let catchUp = false;
  let catchUpFirst = false;
  let hiddenAt = hidden ? env.now() : 0; // RV-B-04: a page loaded in a background tab is hidden from the start
  /** The last view before the tab hid: what the engine still had to run (RV-B-04). */
  let atHide: CueView | null = null;
  let catchUpUntil = 0;
  /** The race's beds have ended (C9, C10, C13, a cut or every runner stopped); cleared at GO. */
  let ended = true;
  /** C5 started in this race, so C4 never comes back (FR-76). */
  let stretch = false;
  const log: CueLogEntry[] = [];
  let tune: TrackId = 'race-beat';

  const entry = (cue: CueId, action: CueLogEntry['action'], eventAt: number, offset: number, extra: Partial<CueLogEntry> = {}) =>
    log.push({ seq: log.length + 1, cue, action, event_at: eventAt, offset_ms: offset, start_at: null, ramp_end_at: null, reason: null, ...extra, ...(cue === 'C4' && action === 'start' ? { tune } : {}) });

  const attach = (c: BaseAudioContext) => {
    if (ctx) return;
    ctx = c;
    try {
      prewarm(c.sampleRate);
      if (!isFileTrack(tune)) renderTrack(tune, c.sampleRate); // a pick made before the unlock (Q-02)
      mixer = createMixer(c, (x, cue, out, at, note) => synthVoice(x, cue, out, at, note, isFileTrack(tune) ? 'race-beat' : tune)); // C4 reads the track when it starts
      if (muted) mixer.setMuted(true, c.currentTime);
    } catch (e) {
      mixer = null; // A-315: a failing context leaves the instance silent
      console.error('audio: context unusable, staying silent', e);
    }
  };

  const track = (a: CueAction) => {
    if (a.cue === 'C3') [ended, stretch] = [false, false];
    if (a.cue === 'C5' && a.action === 'start') stretch = true;
    if ((a.action === 'start' && (a.cue === 'C9' || a.cue === 'C10' || a.cue === 'C13')) || a.action === 'cut' || (a.action === 'stop' && a.cue !== 'C11')) ended = true;
  };

  /** A-306: after a hidden spell, run exactly the beds the current flow state has, nothing more. */
  const reconcile = (view: CueView, eventAt: number) => {
    if (!mixer || !ctx) return;
    const at = ctx.currentTime;
    const play = (cue: CueId) => {
      mixer!.play(cue, at);
      entry(cue, 'start', eventAt, 0, { start_at: env.now() });
    };
    const stop = (cue: CueId) => mixer!.stop(cue, at) && entry(cue, 'stop', eventAt, 0, { start_at: env.now() });
    const racing = RACE.has(view.flow) && !ended;
    const music: CueId | null = view.flow === 'Verification' && mixer.bed === 'C11' ? 'C11' : racing ? (view.flow === 'Racing' && !stretch ? 'C4' : 'C5') : null;
    if (mixer.bed !== music) {
      if (mixer.bed) stop(mixer.bed);
      if (music) play(music);
    }
    if (racing && !mixer.crowd) play('C6');
    if (!racing && mixer.crowd) stop('C6');
  };

  const run = (a: CueAction, eventAt: number) => {
    if (!mixer || !ctx) return a.action !== 'stop' && entry(a.cue, 'drop', eventAt, a.offsetMs, { reason: 'locked' });
    const at = ctx.currentTime + a.offsetMs / 1000;
    if (a.action === 'stop') return mixer.stop(a.cue, at) && entry(a.cue, 'stop', eventAt, 0, { start_at: env.now() });
    if (a.action === 'cut') {
      const s = CUT_SECONDS[a.cue] ?? 0.18;
      mixer.cut(s, at);
      const t = env.now();
      return entry(a.cue, 'cut', eventAt, 0, { start_at: t, ramp_end_at: t + s * 1000 });
    }
    mixer.play(a.cue, at, a.note);
    const t = env.now();
    entry(a.cue, 'start', eventAt, a.offsetMs, { start_at: t + a.offsetMs, ramp_end_at: a.cue === 'C13' ? t + C13_CUT_S * 1000 : null });
  };

  const update = (view: CueView) => {
    const eventAt = env.now();
    const actions = prev ? cueActions(prev, view) : [];
    prev = view;
    for (const a of actions) track(a);
    if (hidden) {
      for (const a of actions) if (a.action !== 'stop') entry(a.cue, 'drop', eventAt, a.offsetMs, { reason: 'hidden' });
      return;
    }
    if (catchUp && !catchUpFirst && (eventAt > catchUpUntil || !ADVANCING.has(view.flow))) catchUp = false;
    if (catchUp) {
      catchUpFirst = false;
      for (const a of actions) {
        if (a.action === 'cut' || (a.action === 'start' && HOST_CUES.has(a.cue))) run(a, eventAt);
        else if (a.action === 'start' && !BEDS.has(a.cue)) entry(a.cue, 'drop', eventAt, a.offsetMs, { reason: 'catch-up' });
      }
      reconcile(view, eventAt);
      return;
    }
    for (const a of actions) run(a, eventAt);
  };

  const state = (): AudioState => {
    const s = ctx?.state;
    return {
      context_state: s === 'running' ? 'running' : s === 'suspended' ? 'suspended' : 'none',
      muted,
      bed: mixer?.bed ?? null,
      voices: mixer && ctx ? mixer.voices(ctx.currentTime) : 0,
      output_latency_ms: ctx && 'outputLatency' in ctx ? (ctx as AudioContext).outputLatency * 1000 : null,
    };
  };

  env.doc?.addEventListener('visibilitychange', () => {
    const live = ctx as AudioContext | null;
    if (env.doc!.visibilityState === 'hidden') {
      hidden = true;
      hiddenAt = env.now();
      atHide = prev;
      void live?.suspend?.().catch(() => {});
    } else if (hidden) {
      hidden = false;
      catchUp = catchUpFirst = true;
      catchUpUntil = env.now() + catchUpWindowMs(lagMs(env.now() - hiddenAt, atHide));
      void live?.resume?.().catch(() => {});
    }
  });

  if (initial) attach(initial);
  if (env.publish) {
    Object.defineProperty(window, '__audioLog', { get: () => log.map((e) => ({ ...e })), configurable: true });
    Object.defineProperty(window, '__audioState', { get: state, configurable: true });
  }

  return {
    update(view) {
      try {
        update(view);
      } catch (e) {
        console.error('audio: update failed', e); // A-315: never into the shell
      }
    },
    attach,
    setMuted(on) {
      muted = on;
      try {
        if (mixer && ctx) mixer.setMuted(on, ctx.currentTime);
      } catch (e) {
        console.error('audio: mute failed', e);
      }
    },
    setTune(track) {
      if (track === tune) return;
      tune = track;
      try {
        if (ctx && !isFileTrack(track)) renderTrack(track, ctx.sampleRate); // rendered at the pick, never on the GO frame (FR-123, Q-09)
      } catch (e) {
        console.error('audio: track render failed', e); // A-315
      }
    },
    log,
    get state() {
      return state();
    },
  };
}
