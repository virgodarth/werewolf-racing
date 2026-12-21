// The audio module (FR-147 to FR-153, A-231, A-315): loaded by dynamic import(); owns the context hand-over, the
// hidden tab, mute, the picked file and the cue log. The only sound is the picked file as C4, from GO until a cut.
// It reads views only and sends nothing back (BR-11, INV-1); nothing throws out.
import { cueActions, type CueAction, type CueId, type CueView } from './cues';
import { fileVoice, prepareFile } from './file-voice';
import { createMixer, type Mixer } from './mixer';
import { loadFile } from './loader';
import { FILES, isFileTrack, type FileTrackId, type TrackId } from './tunes';

export { loadFile };

/** One cue-log entry, the fields of Brief §6 only: cue IDs and times, no participant data (R-016, A-313). */
export interface CueLogEntry {
  seq: number;
  cue: CueId;
  /** Never `stop`: the music ends only by a cut (FR-147, Q-06); kept in the type for the log's shape. */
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
  bed: 'C4' | null;
  output_latency_ms: number | null;
}

export interface Audio {
  update(view: CueView): void;
  attach(ctx: BaseAudioContext): void;
  setMuted(on: boolean): void;
  /** The race music (A-413); idempotent, and a C4 already playing keeps its buffer. */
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

/** NFR-27: a cut reaches −60 dB within 200 ms of the event's frame; 180 ms leaves room for the sync's own time. */
const CUT_SECONDS = 0.18;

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

  const entry = (action: CueLogEntry['action'], eventAt: number, extra: Partial<CueLogEntry> = {}) =>
    log.push({ seq: log.length + 1, cue: 'C4', action, event_at: eventAt, offset_ms: 0, start_at: null, ramp_end_at: null, reason: null, ...extra, ...(action === 'start' ? { tune: tune! } : {}) });

  /** Plays the decoded file from its start; the caller has checked mixer, ctx and ready(). */
  const play = (eventAt: number, reason: CueLogEntry['reason']) => {
    mixer!.play(ctx!.currentTime);
    entry('start', eventAt, { start_at: env.now(), reason });
  };

  /** FR-150, A-509: after GO, once decoded (`late`) or back from a hidden tab (`catch-up`); never a stop. */
  const startAfterGo = (reason: 'late' | 'catch-up') => {
    if (wants && !hidden && mixer && ctx && ready() && !mixer.bed) play(env.now(), reason);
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
      if (buffer) startAfterGo('late'); // Q-112: start when ready, if GO has passed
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

  const attach = (c: BaseAudioContext) => {
    if (ctx) return;
    ctx = c;
    try {
      mixer = createMixer(c, (x, out, at) => fileVoice(x, file!.buffer!, FILES[file!.track]!, out, at));
      if (muted) mixer.setMuted(true, c.currentTime);
    } catch (e) {
      mixer = null; // A-315: a failing context leaves the instance silent
      console.error('audio: context unusable, staying silent', e);
    }
    gotContext(c);
  };

  const run = (a: CueAction, eventAt: number) => {
    if (a.action === 'cut') {
      wants = false; // A-506: a confirmed stop, Race again or New race
      if (!mixer?.bed || !ctx) return;
      mixer.cut(CUT_SECONDS, ctx.currentTime);
      return entry('cut', eventAt, { start_at: env.now(), ramp_end_at: env.now() + CUT_SECONDS * 1000 });
    }
    [wants, decodedAtGo] = [true, ready()];
    if (hidden) return entry('drop', eventAt, { reason: 'hidden' }); // A-509: starts on the tab's return
    if (!mixer || !ctx) return entry('drop', eventAt, { reason: 'locked' });
    if (!decodedAtGo) return entry('drop', eventAt, { reason: 'not-ready' }); // FR-150
    play(eventAt, null);
  };

  const update = (view: CueView) => {
    const eventAt = env.now();
    const actions = prev ? cueActions(prev, view) : [];
    prev = view;
    for (const a of actions) run(a, eventAt);
  };

  const state = (): AudioState => {
    const s = ctx?.state;
    return {
      context_state: s === 'running' ? 'running' : s === 'suspended' ? 'suspended' : 'none',
      muted,
      bed: mixer?.bed ?? null,
      output_latency_ms: ctx && 'outputLatency' in ctx ? (ctx as AudioContext).outputLatency * 1000 : null,
    };
  };

  env.doc?.addEventListener('visibilitychange', () => {
    const live = ctx as AudioContext | null;
    if (env.doc!.visibilityState === 'hidden') {
      hidden = true;
      void live?.suspend?.().catch(() => {});
    } else if (hidden) {
      hidden = false;
      void live?.resume?.().catch(() => {});
      try {
        startAfterGo(decodedAtGo ? 'catch-up' : 'late'); // FR-153: only while FR-147 says it plays; nothing is stopped
      } catch (e) {
        console.error('audio: resume failed', e); // A-315
      }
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
