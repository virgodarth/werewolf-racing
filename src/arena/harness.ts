// Task 3.a harness (AC-FE-09, A-110, A-114): arena.html?n=&seed=&clock=&lang=[&names=a|b|c][&device=][&cycles=1-50][&freeze=1][&theme=][&force=1][&only=a,b][&off=a,b][&still=1][&phasestep=1][&marks=1][&look=1].
// With cycles, each race is stopped 2 s after it reaches RACING and the next one runs on the same arena (AC-FE-14).
// With freeze=1 the arena receives deep-frozen snapshots, so any write to one throws (AC-FE-06 d, RV-FE-15).
// WI-20261211-01 (AC-FE-03 a): scenery=0 draws no scenery or ambient detail; log=1 records every engine call the arena
// makes (advance with its nowMs, snapshot) and a hash of every snapshot it receives, read by __arenaTest.log().
// Builds a game from the roster, preloads art, mounts the arena, starts the race and records frames.
// Reads only its own query parameters, holds no data entry and sends nothing anywhere.
import roster from '../../docs/discovery/werewolf-chase/role-roster-195.json';
import { createGame, type Game, type GameEvent, type GameState, type Role } from '../engine';
import { arenaHoldFollow, arenaStats, arenaTrace, arenaViewAt, type ArenaHandle } from './arena';
import { arenaStrings, createArena, layers, preloadArt, setArtTheme, type ArenaFlow, type Lang } from './index';
import { setMarks } from './layers';
import { forcedOn, PART_KEYS, themeById, withoutLook, withoutParts } from '../styles/themes';
import { rankOrder } from './draw';
import { perfResult, PerfRecorder, type ArenaPerf } from './perf';
import { fill } from './strings';

declare global {
  interface Window {
    __arenaPerf?: ArenaPerf;
    __arenaTest?: {
      /** log=1: the arena's engine calls and a hash of each snapshot it received (AC-FE-03 a); empty without it. */
      log(): { calls: string[]; hashes: string[] };
      events: string[];
      stats(): unknown;
      trace(): unknown;
      setLang(lang: Lang): void;
      setActive(active: boolean): void;
      destroy(): void;
      /** After destroy: mount a new arena on the same host and game (AC-FE-04 c, a second mount). */
      remount(): void;
      /** Stop the race, deal again with these names and start: the host fixing a wrong list (RV-FE-02). */
      newRace(names: string[]): void;
      /** From WINNER_CELEBRATION: restart and startRace in one task, with no READY frame (RV-FE-08). */
      raceAgain(): void;
      /** TC-05: centre the camera on this course share (0 to 1) for the scenery checks; null returns to the race camera. */
      viewAt(center: number | null): void;
      /** The shell's flow and Verification's still, as screens/arena.ts sets them (AC-FE-07 b). */
      setFlow(flow: ArenaFlow): void;
      /** The registry the arena receives, and the deal (role checks of AC-FE-16). */
      roles(): Role[];
      participants(): { lane: number; name: string; roleId: string }[];
      /** Xem kết quả: skipToResults once places 1 to 3 are decided, as the app's Skip does (AC-FE-12 c). */
      skip(): void;
      /** The race's crossing times, places and state (AC-FE-12 checks): read by the harness, not the arena. */
      race(): { state: string; remainingMs: number; positions: number[]; crossedAtMs: (number | null)[]; places: { place: number; lane: number; method: string }[] };
      showStill(positions: readonly number[] | null): void;
      /** hold=1 only: leaves the start line (startRace). */
      start?: () => void;
      /** phasestep=1 only (WI-20261223-02 A-695): sets the scenery phase in ms; it stays until set again. */
      setPhase?: (ms: number) => void;
      created: { arenas: number };
      cycle: number;
      /** Cycles in which the state reached RACING before the stop (RV-FE-03). */
      racedCycles: number;
      heap: { afterFirst: number | null; afterLast: number | null; byCycle: (number | null)[]; resident: number[] };
    };
    gc?: () => void;
  }
}

const PRESETS = [30, 60, 90, 120, 180, 300, 600]; // WI-20261223-03 FR-243: the Marathon
const RANGES = 'n: 1 to 200 · seed: 0 to 4294967295 · clock: 30, 60, 90, 120, 180, 300 or 600 · find: 1 to 200 (optional) · lang: vi or en';
/** Q-11: five 40-code-point Vietnamese names for the clipping checks (NFR-14), and V060's role name. */
const LONG_NAMES: Record<number, string> = {
  1: 'Nguyễn Thị Phương Thảo Hoàng Minh Khuê Ý', // 40 code points each
  2: 'Người Tạo Bằng Chứng Ngoại Phạm', // V060's role name
  4: 'Trần Lê Bảo Ngọc Huỳnh Thị Thanh Xuân Mỹ',
  6: 'Phạm Đặng Quốc Khánh Vũ Hoàng Long Thiện',
  9: 'Lương Thị Ngọc Diễm Trịnh Công Sơn Thịnh',
  150: 'Đoàn Nguyễn Hải Đăng Tôn Nữ Thục Quyên Ý',
};
const STOP_AFTER_RACING_MS = 2000; // AC-FE-14 c ruling (RV-FE-03): 2 s after the state reaches RACING

const page = document.getElementById('harness') as HTMLElement;
const host = document.getElementById('arena') as HTMLElement;
const status = (text: string) => {
  page.querySelector('[data-testid=harness-status]')!.textContent = text;
};

function intParam(q: URLSearchParams, key: string, min: number, max: number): number | null {
  const v = q.get(key);
  if (v === null || !/^\d+$/.test(v)) return null;
  const n = Number(v);
  return n >= min && n <= max ? n : null;
}

function deepFreeze<T>(o: T): T {
  if (o && typeof o === 'object' && !Object.isFrozen(o)) {
    Object.freeze(o);
    for (const v of Object.values(o)) deepFreeze(v);
  }
  return o;
}

async function main(): Promise<void> {
  performance.setResourceTimingBufferSize(4000); // 780 strips: the default buffer of 250 would undercount artBytes
  const q = new URLSearchParams(location.search);
  const names = q.get('names')?.split('|').map((s) => s.trim()).filter(Boolean);
  const n = names ? names.length : intParam(q, 'n', 1, 200);
  const seed = intParam(q, 'seed', 0, 4294967295);
  const clockRaw = intParam(q, 'clock', 30, 600);
  const clock = clockRaw !== null && PRESETS.includes(clockRaw) ? clockRaw : null; // AC-FE-14 a: presets only
  // AC-FE-14 a, A-200: find=<rank> follows the runner holding that rank 2 s after GO for the whole race (test mode).
  const findRank = q.has('find') ? intParam(q, 'find', 1, 200) : 0;
  const cycles = q.has('cycles') ? intParam(q, 'cycles', 1, 50) : 0;
  const langParam = q.get('lang') ?? 'en';
  if (n === null || n < 1 || n > 200 || seed === null || clock === null || cycles === null || findRank === null || (langParam !== 'vi' && langParam !== 'en')) {
    status(`Not started. Allowed: ${RANGES}`);
    return;
  }
  let lang: Lang = langParam;
  const roles = roster.roles as Role[];
  const runners = names ?? Array.from({ length: n }, (_, i) => LONG_NAMES[i] ?? `Người chạy ${String(i + 1).padStart(3, '0')}`);
  const real = createGame(roles);
  const game: Game =
    q.get('freeze') === '1' ? { ...real, snapshot: () => deepFreeze(real.snapshot()) } : real;
  // log=1: what the arena (not the harness) calls, wrapped around the game the arena receives.
  const calls: string[] = [];
  const hashes: string[] = [];
  const arenaGame: Game =
    q.get('log') === '1'
      ? {
          ...game,
          advance(nowMs) {
            calls.push(`advance ${nowMs}`);
            return game.advance(nowMs);
          },
          snapshot() {
            calls.push('snapshot');
            const s = game.snapshot();
            hashes.push(snapshotHash(s));
            return s;
          },
        }
      : game;
  game.confirmSetup({ names: runners, clockSeconds: clock, seed });
  game.revealDone();

  // WI-20261222-01: theme=<id> for tests only (Q-03); Normal when absent, so existing harness specs draw as today
  const picked = themeById(q.get('theme') ?? 'normal');
  // WI-20261223-02 FAQ Q-04: force=1 turns every switch of the theme on, on this test page only; the app never reads it
  const forced = picked && q.get('force') === '1' ? forcedOn(picked) : picked;
  // only=<key,…> keeps just those switches on, off=<key,…> turns those off (the gate pack's per-part captures and the
  // cost runs, AC-FE-12, AC-FE-51); harness only, like force
  const only = q.get('only')?.split(',');
  const offList = q.get('off')?.split(',') ?? [];
  const switched =
    forced && (only || offList.length)
      ? { ...forced, parts: { ...forced.parts, ...Object.fromEntries(PART_KEYS.map((k) => [k, (only ? only.includes(k) : forced.parts[k]) && !offList.includes(k)])) } }
      : forced;
  if (!switched) {
    status(`Not started. Allowed: ${RANGES} · theme: a theme id`);
    return;
  }
  // WI-20261225-03 AC-FE-09: look=1 keeps the theme's stills and road; without it the page draws the look the older specs expect
  const theme = withoutParts(q.get('look') === '1' ? switched : withoutLook(switched), location.search); // A-614: ?parts=-<key>,… as the app reads it
  setMarks(q.get('marks') === '1'); // FE-code-3-05: performance marks for the decode trace, test only
  setArtTheme(theme);
  // WI-20261223-02: the layers load beside the strips; the harness waits for them so its first frames are deterministic
  const layersReady = layers.load(theme);
  const art = await preloadArt(
    roles.map((r) => r.id),
    (a, b) => status(fill(arenaStrings[lang].art_loading, { a, b })),
  );
  await layersReady;

  const log: string[] = [];
  const logEl = page.querySelector('[data-testid=event-log]') as HTMLElement;
  const note = (line: string) => {
    log.push(line);
    logEl.textContent = log.join('\n');
  };
  const describe = (e: GameEvent) => (e.type === 'state' ? `state ${e.state}` : e.type === 'winner' ? `winner lane ${e.lane} ${e.method}` : e.type);

  // Followed through events, so the recorder adds no snapshot() call of its own.
  let state: GameState = 'READY';
  const follow = (events: GameEvent[]) => {
    for (const e of events) if (e.type === 'state') state = e.state;
  };
  let raceSeed = seed;
  let scenePhase = 0;
  let handle: ArenaHandle;
  const created = { arenas: 0 };
  const arenaOptions: Parameters<typeof createArena>[1] = {
    game: arenaGame,
    measure: true,
    scenery: q.get('scenery') !== '0',
    roleLines: q.get('rolelines') !== '0',
    // phasestep=1 (A-695, test only): the scenery phase is the test's, set through __arenaTest.setPhase
    scenePhase: q.get('phasestep') === '1' ? () => scenePhase : undefined,
    // rolesort=longest (AC-FE-17 d, test only): every role line shows the registry's longest name in its language, the
    // dense frame's worst case; the engine deals the real roles, so the race is unchanged
    roles: q.get('rolesort') === 'longest' ? longestNames(roles) : roles,
    strings: arenaStrings[lang],
    lang,
    onEvents: (events) => {
      follow(events);
      note(`onEvents: ${events.map(describe).join(', ')}`);
    },
    onFinishShown: () => {
      note('onFinishShown');
      follow(game.celebrationStarted());
    },
  };
  try {
    created.arenas++;
    handle = createArena(host, arenaOptions);
    handle.setTheme(theme);
    handle.setStill(q.get('still') === '1'); // WI-20261223-02: the still toggle, test only
  } catch (e) {
    status(`Arena error: ${(e as { code?: string }).code ?? String(e)}`);
    return;
  }
  const test = (window.__arenaTest = {
    log: () => ({ calls: [...calls], hashes: [...hashes] }),
    events: log,
    stats: () => arenaStats(handle),
    // ruling (1): each setting's layer state and whether it has decoded; AC-FE-41: resident layer and sheet bytes
    trace: () => ({ ...(arenaTrace(handle) as object), layers: layers.trace().layers, layerBytes: layers.trace().residentBytes, layersFailed: layers.failed() }),
    setLang(next: Lang) {
      lang = next;
      handle.setStrings(arenaStrings[next], next);
    },
    setActive: (on: boolean) => handle.setActive(on),
    viewAt: (center: number | null) => arenaViewAt(handle, center),
    setFlow: (flow: ArenaFlow) => handle.setFlow(flow),
    roles: () => roles,
    participants: () => game.snapshot().participants,
    skip: () => follow(game.skipToResults(performance.now())),
    race: () => {
      const s = game.snapshot();
      return { state: s.state, remainingMs: s.remainingMs, positions: s.positions, crossedAtMs: s.crossedAtMs, places: s.places ?? [] };
    },
    showStill: (positions: readonly number[] | null) => handle.showStill(positions),
    destroy: () => handle.destroy(),
    remount: () => {
      created.arenas++;
      handle = createArena(host, arenaOptions);
      handle.setTheme(theme);
    },
    newRace(list: string[]) {
      follow(game.stopRace(performance.now()));
      raceSeed = (raceSeed + 1) >>> 0;
      follow(game.confirmSetup({ names: list, clockSeconds: clock, seed: raceSeed }));
      follow(game.revealDone());
      follow(game.startRace(performance.now()));
    },
    raceAgain() {
      raceSeed = (raceSeed + 1) >>> 0;
      follow(game.restart(raceSeed));
      follow(game.startRace(performance.now()));
    },
    /** Set only with hold=1. */
    start: undefined as (() => void) | undefined,
    setPhase: q.get('phasestep') === '1' ? (ms: number) => void (scenePhase = ms) : undefined,
    created,
    cycle: 0,
    racedCycles: 0,
    heap: { afterFirst: null as number | null, afterLast: null as number | null, byCycle: [] as (number | null)[], resident: [] as number[] },
  });
  if (cycles > 0) {
    void runCycles(cycles, handle);
    return;
  }

  /** Each race stopped 2 s after it reaches RACING; READY spent inactive, as while WI-03 shows Reveal (AC-FE-14). */
  async function runCycles(count: number, h: ArenaHandle): Promise<void> {
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    for (let c = 1; c <= count; c++) {
      if (c > 1) {
        follow(game.confirmSetup({ names: runners, clockSeconds: clock as number, seed: ((seed as number) + c) >>> 0 }));
        follow(game.revealDone());
        h.setActive(false);
        await wait(300);
        h.setActive(true);
      }
      follow(game.startRace(performance.now()));
      while (state !== 'RACING') await wait(16);
      await wait(STOP_AFTER_RACING_MS);
      if (state === 'RACING') test.racedCycles++;
      follow(game.stopRace(performance.now()));
      await wait(100);
      test.cycle = c;
      status(`Cycle ${c} of ${count}`);
      const heap = await heapAfterGc();
      test.heap.byCycle.push(heap);
      test.heap.resident.push(arenaStats(h)?.residentStrips ?? 0);
      if (c === 1) test.heap.afterFirst = heap;
    }
    test.heap.afterLast = await heapAfterGc();
    status(`Cycles done: ${count}`);
  }

  status(`Racing · ${art.loaded} roles with art · placeholder: ${art.failed.join(', ') || 'none'}`);

  const perf = new PerfRecorder();
  const panel = page.querySelector('[data-testid=perf-panel]') as HTMLElement;
  let last: number | null = null;
  let shownAt = 0;
  let bannersSeen = 0;
  let goAt: number | null = null;
  const tick = (t: number) => {
    if (state === 'RACING' && goAt === null) goAt = t;
    if (findRank && goAt !== null && t - goAt >= 2000 && t - goAt < 1e9) {
      const snap = game.snapshot();
      const lane = rankOrder(snap.top10, snap.positions)[findRank - 1] ?? null; // any rank 1 to 200 (RV-FE-S2-07)
      if (lane !== null) arenaHoldFollow(handle, lane);
      goAt = -1e12; // held once, for the rest of the race
    }
    // A-110: the requestAnimationFrame interval, from the frame timestamp, not from when this callback runs (RV-FE-20).
    const stats = arenaStats(handle);
    // AC-FE-20 a: a lead banner shown since the last tick opens a 500 ms frame window, before this frame is recorded,
    // so the interval that carries the banner's cost is in it whichever rAF callback (arena or harness) runs first.
    // One window per banner, so the published list's length equals leadBanners (RV-FE-S5-02).
    while (stats && stats.leadBanners > bannersSeen) bannersSeen++, perf.banner(t);
    if (state === 'RACING' && last !== null) perf.frame(t - last, t);
    last = t;
    if ((state === 'FINISHED' || state === 'WINNER_CELEBRATION') && !window.__arenaPerf && stats) {
      const mem = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
      const artBytes = performance
        .getEntriesByType('resource')
        .filter((r) => r.name.includes('/art/'))
        .reduce((a, r) => a + (r as PerformanceResourceTiming).encodedBodySize, 0);
      window.__arenaPerf = perfResult(q.get('device') ?? navigator.userAgent, perf, stats, artBytes, mem ? mem.usedJSHeapSize : null);
      panel.textContent = Object.entries(window.__arenaPerf)
        .map(([k, v]) => `${k}: ${typeof v === 'number' ? Math.round(v * 10) / 10 : Array.isArray(v) ? v.length : v}`)
        .join('\n');
      if (art.failed.length) panel.textContent += `\nart failures: ${art.failed.join(', ')}`;
      return; // recording ends at FINISHED
    }
    if (stats && t - shownAt > 500) {
      shownAt = t;
      const s = perf.summary();
      panel.textContent = `frames ${perf.count} · median ${s.medianFps.toFixed(1)} fps · 1% low ${s.low1Fps.toFixed(1)} fps · long ${s.longFrames} · resident strips ${stats.residentStrips} · pop-in ${stats.popInFrames} · peak textures ${(stats.peakTextureBytes / 1e6).toFixed(1)} MB`;
    }
    requestAnimationFrame(tick);
  };
  // hold=1 (test mode): stay on the start line (READY) until the test calls __arenaTest.start() (A-201 start-line find).
  if (q.get('hold') === '1') test.start = () => follow(game.startRace(performance.now()));
  else if (q.get('log') === '1') {
    // log=1 under a paused test clock: start inside a frame, where performance.now() is the clock's, not the moment the
    // art preload happened to resolve; the log records the start so two runs can be compared from it.
    requestAnimationFrame(() => {
      const at = performance.now();
      calls.push(`harness startRace ${at}`);
      follow(game.startRace(at));
    });
  } else follow(game.startRace(performance.now()));
  requestAnimationFrame(tick);
}

void main();

/** Every role renamed to the registry's longest name in each language (by code points); ids, factions, colours kept. */
function longestNames(roles: Role[]): Role[] {
  const longest = (k: 'name_vi' | 'name_en') => roles.map((r) => r[k]).reduce((a, b) => (Array.from(b).length > Array.from(a).length ? b : a));
  const [vi, en] = [longest('name_vi'), longest('name_en')];
  return roles.map((r) => ({ ...r, name_vi: vi, name_en: en }));
}

/** FNV-1a over what the race decides: positions, crossing times, top 10, finishers, winner and places (AC-FE-03 a). */
function snapshotHash(s: ReturnType<Game['snapshot']>): string {
  const text = JSON.stringify([s.state, s.positions, s.crossedAtMs, s.top10, s.finishedCount, s.winner ?? null, s.places ?? null]);
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(16);
}

/** AC-FE-14 c: heap after a forced garbage collection, where Chrome exposes gc() (--js-flags=--expose-gc). */
async function heapAfterGc(): Promise<number | null> {
  window.gc?.();
  await new Promise((r) => setTimeout(r, 50));
  const mem = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
  return mem ? mem.usedJSHeapSize : null;
}
