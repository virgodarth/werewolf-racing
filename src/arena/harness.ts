// Task 3.a harness (AC-FE-09, A-110, A-114): arena.html?n=&seed=&clock=&lang=[&names=a|b|c][&device=][&filter=linear]
// [&cycles=1-50][&cam=A|B|C|D]: with cycles, each race is stopped 2 s after it starts and the next one runs on the same arena (AC-FE-14).
// Builds a game from the roster, preloads art, mounts the arena, starts the race and records frames.
// Reads only its own query parameters, holds no data entry and sends nothing anywhere.
import roster from '../../docs/discovery/werewolf-chase/role-roster-195.json';
import { createGame, type GameEvent, type GameState, type Role } from '../engine';
import { arenaStats, arenaTrace, setGateCamera, setGateFilter, type ArenaHandle } from './arena';
import { CAMERA_OPTIONS } from './camera';
import { arenaStrings, createArena, preloadArt, type Lang } from './index';
import { PerfRecorder, type ArenaPerf } from './perf';
import { fill } from './strings';

declare global {
  interface Window {
    __arenaPerf?: ArenaPerf;
    __arenaTest?: {
      log: string[];
      stats(): unknown;
      trace(): unknown;
      setLang(lang: Lang): void;
      setActive(active: boolean): void;
      destroy(): void;
      created: { arenas: number };
      cycle: number;
      heap: { afterFirst: number | null; afterLast: number | null; byCycle: (number | null)[]; resident: number[] };
    };
    gc?: () => void;
  }
}

const RANGES = 'n: 1 to 200 · seed: 0 to 4294967295 · clock: 22 to 900 · lang: vi or en';
/** Q-11: five 40-code-point Vietnamese names for the clipping checks (NFR-14), and V060's role name. */
const LONG_NAMES: Record<number, string> = {
  1: 'Nguyễn Thị Phương Thảo Hoàng Minh Khuê Ý', // 40 code points each
  2: 'Người Tạo Bằng Chứng Ngoại Phạm', // V060's role name
  4: 'Trần Lê Bảo Ngọc Huỳnh Thị Thanh Xuân Mỹ',
  6: 'Phạm Đặng Quốc Khánh Vũ Hoàng Long Thiện',
  9: 'Lương Thị Ngọc Diễm Trịnh Công Sơn Thịnh',
  150: 'Đoàn Nguyễn Hải Đăng Tôn Nữ Thục Quyên Ý',
};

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

async function main(): Promise<void> {
  performance.setResourceTimingBufferSize(4000); // 780 strips: the default buffer of 250 would undercount artBytes
  const q = new URLSearchParams(location.search);
  const names = q.get('names')?.split('|').map((s) => s.trim()).filter(Boolean);
  const n = names ? names.length : intParam(q, 'n', 1, 200);
  const seed = intParam(q, 'seed', 0, 4294967295);
  const clock = intParam(q, 'clock', 22, 900);
  const cycles = q.has('cycles') ? intParam(q, 'cycles', 1, 50) : 0;
  const langParam = q.get('lang') ?? 'en';
  if (n === null || n < 1 || n > 200 || seed === null || clock === null || cycles === null || (langParam !== 'vi' && langParam !== 'en')) {
    status(`Not started. Allowed: ${RANGES}`);
    return;
  }
  let lang: Lang = langParam;
  if (q.get('filter') === 'linear') setGateFilter('linear'); // Task 3.a filtering comparison (A-107)
  const cam = q.get('cam');
  if (cam === 'A' || cam === 'B' || cam === 'C' || cam === 'D') setGateCamera(CAMERA_OPTIONS[cam]); // T-FE-14, FE1-02
  const roles = roster.roles as Role[];
  const runners = names ?? Array.from({ length: n }, (_, i) => LONG_NAMES[i] ?? `Người chạy ${String(i + 1).padStart(3, '0')}`);
  const game = createGame(roles);
  game.confirmSetup({ names: runners, clockSeconds: clock, seed });
  game.revealDone();

  const art = await preloadArt(
    roles.map((r) => r.id),
    (a, b) => status(fill(arenaStrings[lang].art_loading, { a, b })),
  );

  const log: string[] = [];
  const logEl = page.querySelector('[data-testid=event-log]') as HTMLElement;
  const note = (line: string) => {
    log.push(line);
    logEl.textContent = log.join('\n');
  };
  const describe = (e: GameEvent) => (e.type === 'state' ? `state ${e.state}` : e.type === 'winner' ? `winner lane ${e.lane} ${e.method}` : e.type);

  // Followed through onEvents, so the recorder adds no snapshot() call of its own.
  let state: GameState = 'START_COUNTDOWN';
  let handle: ArenaHandle;
  const created = { arenas: 0 };
  try {
    created.arenas++;
    handle = createArena(host, {
      game,
      roles,
      strings: arenaStrings[lang],
      lang,
      onEvents: (events) => {
        for (const e of events) if (e.type === 'state') state = e.state;
        note(`onEvents: ${events.map(describe).join(', ')}`);
      },
      onFinishShown: () => {
        note('onFinishShown');
        game.celebrationStarted();
      },
    });
  } catch (e) {
    status(`Arena error: ${(e as { code?: string }).code ?? String(e)}`);
    return;
  }
  window.__arenaTest = {
    log,
    stats: () => arenaStats(handle),
    trace: () => arenaTrace(handle),
    setLang(next) {
      lang = next;
      handle.setStrings(arenaStrings[next], next);
    },
    setActive: (on) => handle.setActive(on),
    destroy: () => handle.destroy(),
    created,
    cycle: 0,
    heap: { afterFirst: null, afterLast: null, byCycle: [], resident: [] },
  };
  if (cycles > 0) {
    void runCycles(cycles, handle);
    return;
  }
  /** Each race stopped 2 s after its start; READY spent inactive, as while WI-03 shows Reveal (AC-FE-14). */
  async function runCycles(count: number, h: ArenaHandle): Promise<void> {
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const test = window.__arenaTest!;
    for (let c = 1; c <= count; c++) {
      if (c > 1) {
        game.confirmSetup({ names: runners, clockSeconds: clock as number, seed: ((seed as number) + c) >>> 0 });
        game.revealDone();
        h.setActive(false);
        await wait(300);
        h.setActive(true);
      }
      game.startRace(performance.now());
      await wait(2000);
      game.stopRace(performance.now());
      await wait(100);
      test.cycle = c;
      status(`Cycle ${c} of ${count}`);
      const heap = await heapAfterGc();
      test.heap.byCycle.push(heap);
      test.heap.resident.push((arenaStats(h)?.residentStrips ?? 0));
      if (c === 1) test.heap.afterFirst = heap;
    }
    test.heap.afterLast = await heapAfterGc();
    status(`Cycles done: ${count}`);
  }

  status(`Racing · ${art.loaded} roles with art · placeholder: ${art.failed.join(', ') || 'none'}`);

  const perf = new PerfRecorder();
  const panel = page.querySelector('[data-testid=perf-panel]') as HTMLElement;
  let last = performance.now();
  let shownAt = 0;
  const tick = () => {
    const now = performance.now();
    const st = state;
    if (st === 'RACING') perf.frame(now - last);
    last = now;
    const stats = arenaStats(handle);
    if ((st === 'FINISHED' || st === 'WINNER_CELEBRATION') && !window.__arenaPerf && stats) {
      const mem = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
      const artBytes = performance
        .getEntriesByType('resource')
        .filter((r) => r.name.includes('/art/'))
        .reduce((a, r) => a + (r as PerformanceResourceTiming).encodedBodySize, 0);
      window.__arenaPerf = {
        device: q.get('device') ?? navigator.userAgent,
        ...perf.summary(),
        uploadLongFrames: stats.uploadLongFrames,
        peakTextureBytes: stats.peakTextureBytes,
        artBytes,
        popInFrames: stats.popInFrames,
        finishPlaceholderFrames: stats.finishPlaceholderFrames,
        heapBytes: mem ? mem.usedJSHeapSize : null,
      };
      panel.textContent = Object.entries(window.__arenaPerf)
        .map(([k, v]) => `${k}: ${typeof v === 'number' ? Math.round(v * 10) / 10 : v}`)
        .join('\n');
      if (art.failed.length) panel.textContent += `\nart failures: ${art.failed.join(', ')}`;
      return; // recording ends at FINISHED
    }
    if (stats && now - shownAt > 500) {
      shownAt = now;
      const s = perf.summary();
      panel.textContent = `frames ${perf.count} · median ${s.medianFps.toFixed(1)} fps · 1% low ${s.low1Fps.toFixed(1)} fps · long ${s.longFrames} · resident strips ${stats.residentStrips} · pop-in ${stats.popInFrames} · peak textures ${(stats.peakTextureBytes / 1e6).toFixed(1)} MB`;
    }
    requestAnimationFrame(tick);
  };
  game.startRace(performance.now());
  requestAnimationFrame(tick);
}

void main();

/** AC-FE-14 c: heap after a forced garbage collection, where Chrome exposes gc() (--js-flags=--expose-gc). */
async function heapAfterGc(): Promise<number | null> {
  window.gc?.();
  await new Promise((r) => setTimeout(r, 50));
  const mem = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;
  return mem ? mem.usedJSHeapSize : null;
}
