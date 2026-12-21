// The audio module (FR-71 to FR-76, A-231, A-237, A-315): loaded by dynamic import(); owns the context hand-over,
// the hidden tab, mute and the cue log. It reads views only and sends nothing back (BR-11, INV-1); nothing throws out.
import { cueActions, type CueAction, type CueId, type CueView } from './cues';
import { C13_CUT_S, createMixer, type Mixer } from './mixer';
import { loadFile } from './loader';
import { fileVoice, prepareFile, prewarm, synthVoice } from './synth';
import { FILES, isFileTrack, type FileTrackId, type TrackId } from './tunes';

export { loadFile };

/** One cue-log entry, the fields of Brief §6 only: cue IDs and times, no participant data (R-016, A-313). */
export interface CueLogEntry {
  seq: number;
  cue: CueId;
  action: 'start' | 'stop' | 'cut' | 'drop';
  event_at: number;
  offset_ms: number;
  start_at: number | null;
  ramp_end_at: number | null;
  /** `not-ready`: GO came before the file was decoded; `late`: it started once decoded (FR-150, Q-06). */
  reason: 'locked' | 'hidden' | 'catch-up' | 'not-ready' | 'late' | null;
  /** The picked file track's ID, on C4 start entries only (FR-127 as restated); never a display name. */
  tune?: TrackId;
}

/** A file track's readiness (AC-FE-10 b). `fetched`: the bytes are in, the decode waits for the unlock (A-508). */
export type TrackStatus = 'loading' | 'fetched' | 'ready' | 'failed';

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
  /** `loading`, `fetched`, `ready` or `failed` (also when not picked). */
  trackStatus(track: TrackId): TrackStatus;
  /** Called on each status change of a file track; errors are logged (A-315). */
  onTrackStatus: ((track: FileTrackId, status: TrackStatus) => void) | null;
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
  /** The file loader; loader.ts's when absent (tests inject one). */
  load?: (track: FileTrackId) => Promise<ArrayBuffer>;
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
  /** The picked track; unset until the shell's first setTune, which fetches the default (FR-149). */
  let tune: TrackId | null = null;
  /** The one file track held (A-454): its fetch and decode, then its prepared buffer while it stays picked. */
  let file: { track: FileTrackId; status: TrackStatus; buffer: AudioBuffer | null } | null = null;
  /** FR-147: the music should be playing, from GO until a cut. */
  let wants = false;
  /** A-509: the file was decoded at GO, so a start on the tab's return is a catch-up, not late. */
  let decodedAtGo = false;
  let gotContext!: (c: BaseAudioContext) => void;
  const context = new Promise<BaseAudioContext>((r) => (gotContext = r)); // Q-11: the decode waits for the unlock
  const load = env.load ?? loadFile;

  /** The picked file is decoded and held. Options are locked from GO, so the pick is the race's track (Q-02). */
  const ready = () => tune !== null && file?.track === tune && file.buffer !== null;

  const entry = (cue: CueId, action: CueLogEntry['action'], eventAt: number, offset: number, extra: Partial<CueLogEntry> = {}) =>
    log.push({ seq: log.length + 1, cue, action, event_at: eventAt, offset_ms: offset, start_at: null, ramp_end_at: null, reason: null, ...extra, ...(cue === 'C4' && action === 'start' ? { tune: tune! } : {}) });

  /** FR-150: a C4 start after GO, once the file is decoded (`late`) or the tab is back (`catch-up`). */
  const startLate = (reason: 'late' | 'catch-up') => {
    if (!mixer || !ctx || !ready() || mixer.bed === 'C4') return;
    mixer.play('C4', ctx.currentTime);
    const t = env.now();
    entry('C4', 'start', t, 0, { start_at: t, reason });
  };

  const notify = (t: FileTrackId, s: TrackStatus) => {
    try {
      api.onTrackStatus?.(t, s);
    } catch (e) {
      console.error('audio: track status listener failed', e);
    }
  };

  /** AC-FE-10 a, d, e: one fetch per pick, reused while it runs; a result for a track no longer picked is dropped. */
  const fetchFile = (t: FileTrackId) => {
    if (file?.track === t && file.status !== 'failed') return;
    const me = { track: t, status: 'loading' as TrackStatus, buffer: null as AudioBuffer | null };
    file = me;
    notify(t, 'loading');
    const settle = (buffer: AudioBuffer | null, e?: unknown) => {
      if (file !== me) return;
      if (tune !== t || (!buffer && e === undefined)) return void (file = null); // not picked any more: dropped
      if (!buffer) console.error('audio: music file unavailable', e);
      [me.status, me.buffer] = buffer ? ['ready', buffer] : ['failed', null];
      notify(t, me.status);
      if (buffer && wants && !hidden) startLate('late'); // Q-112: start when ready; a hidden tab waits for its return
    };
    load(t)
      .then(async (bytes) => {
        if (!ctx && file === me) notify(t, (me.status = 'fetched')); // A-508: the download ended; decoding waits for the tap
        const c = await context;
        // RV-fe-2-03: picked away during the download: no decode (about 49 MB) for a result that would be dropped
        if (file !== me || tune !== t) return null;
        return prepareFile(await c.decodeAudioData(bytes), FILES[t]!);
      })
      .then((b) => settle(b), (e: unknown) => settle(null, e));
  };

  /** C4 plays the decoded file, only ever started when ready(); every other cue as WI-05 built it (until T-FE-05). */
  const voice = (x: BaseAudioContext, cue: CueId, out: AudioNode, at: number, note?: number) =>
    cue === 'C4' ? fileVoice(x, file!.buffer!, FILES[file!.track]!, out, at) : synthVoice(x, cue, out, at, note);

  const attach = (c: BaseAudioContext) => {
    if (ctx) return;
    ctx = c;
    try {
      prewarm(c.sampleRate);
      mixer = createMixer(c, voice);
      if (muted) mixer.setMuted(true, c.currentTime);
    } catch (e) {
      mixer = null; // A-315: a failing context leaves the instance silent
      console.error('audio: context unusable, staying silent', e);
    }
    gotContext(c);
  };

  const track = (a: CueAction) => {
    if (a.cue === 'C3') [ended, stretch] = [false, false];
    if (a.cue === 'C4' && a.action === 'start') [wants, decodedAtGo] = [true, ready()];
    if (a.action === 'cut' || a.cue === 'C13') wants = false; // A-506: a confirmed stop, Race again or New race
    if (a.cue === 'C5' && a.action === 'start') stretch = true;
    if ((a.action === 'start' && (a.cue === 'C9' || a.cue === 'C10' || a.cue === 'C13')) || a.action === 'cut' || (a.action === 'stop' && a.cue !== 'C11')) ended = true;
  };

  /** A-306: after a hidden spell, run exactly the beds the current flow state has, nothing more. */
  const reconcile = (view: CueView, eventAt: number) => {
    if (!mixer || !ctx) return;
    const at = ctx.currentTime;
    const play = (cue: CueId) => {
      if (cue === 'C4') return startLate(decodedAtGo ? 'catch-up' : 'late'); // A-509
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
    if (a.cue === 'C4' && a.action === 'start' && !ready()) return entry('C4', 'drop', eventAt, 0, { reason: 'not-ready' }); // FR-150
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

  const api: Audio = {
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
        if (isFileTrack(track)) fetchFile(track); // FR-149: the default at load, any other once picked
      } catch (e) {
        console.error('audio: track change failed', e); // A-315
      }
    },
    trackStatus: (track) => (file?.track === track ? file.status : 'failed'),
    onTrackStatus: null,
    log,
    get state() {
      return state();
    },
  };
  return api;
}
