// Source guards for src/app (this WI: AC-FE-27 b, c, d, AC-FE-25 e; the WI-03 ids each guard first came from in brackets), read as text.
import { describe, expect, it } from 'vitest';
import { FILES, isFileTrack, TRACKS } from './audio/tunes';
import { THEMES } from '../styles/themes';

const SOURCES = import.meta.glob<string>('/src/**/*.ts', { query: '?raw', import: 'default', eager: true });
/** WI-20261223-01 AC-FE-02 (e): every .ts, .json and .css file under src/, as text. */
const TEXT = import.meta.glob<string>('/src/**/*.{ts,json,css}', { query: '?raw', import: 'default', eager: true });
const shipped = (p: string) => !p.endsWith('.test.ts') && !p.includes('/test-support/');
const APP = Object.keys(SOURCES).filter((p) => p.startsWith('/src/app/') && shipped(p));
const hits = (files: string[], re: RegExp) => files.filter((p) => re.test(SOURCES[p] as string));

describe('src/app seams', () => {
  it('finds the app sources', () => {
    for (const f of ['shell.ts', 'registry.ts', 'setup-parse.ts', 'seed.ts', 'strings.ts', 'countdown.ts', 'flow.ts', 'options.ts', 'results-text.ts', 'toggles.ts']) {
      expect(APP).toContain(`/src/app/${f}`);
    }
  });

  it('R-001 [WI-03 AC-FE-01 d]: nothing reads a role ability (BR-01)', () => {
    expect(hits(APP, /ability/i)).toEqual([]);
  });

  it('AC-FE-27 b [WI-03 AC-FE-10 d]: no Date.now', () => {
    expect(hits(APP, /Date\.now/)).toEqual([]);
  });

  it('AC-FE-27 b, R-016 [WI-03 AC-FE-13]: no HTML parsing sink, and nothing written to the address, storage or a request', () => {
    expect(hits(APP, /innerHTML|outerHTML|insertAdjacentHTML|document\.write|DOMParser|createContextualFragment/)).toEqual([]);
    expect(hits(APP, /localStorage|sessionStorage|indexedDB|document\.cookie|pushState|replaceState|location\.(assign|replace|href\s*=)|sendBeacon|XMLHttpRequest|WebSocket/)).toEqual([]);
    // The requests are the roster fetch and, since WI-20261216-01 (R-024, AC-FE-09 c), the music loader; both send nothing.
    expect(hits(APP, /fetch\(/).sort()).toEqual(['/src/app/audio/loader.ts', '/src/app/registry.ts']);
  });

  it('AC-FE-27 c [WI-03 AC-FE-11 a]: createArena( is called at exactly one site outside src/arena', () => {
    const outside = Object.keys(SOURCES).filter((p) => shipped(p) && !p.startsWith('/src/arena/'));
    const sites = outside.flatMap((p) => [...(SOURCES[p] as string).matchAll(/createArena\(/g)].map(() => p));
    expect(sites).toEqual(['/src/app/shell.ts']);
  });

  it('AC-FE-25 e, FR-38 [WI-03 AC-FE-09 g]: no string in either language calls a role official; only the negated form appears', () => {
    for (const p of ['/src/app/strings.ts', '/src/arena/strings.ts']) {
      const src = SOURCES[p] as string;
      expect(src.replace(/unofficial/gi, '')).not.toMatch(/official/i);
      expect(src.replace(/không chính thức/gi, '')).not.toMatch(/chính thức/i);
    }
  });

  it('AC-FE-27 d, A-208: the version 4 Winner screen is gone and nothing imports it', () => {
    expect(Object.keys(SOURCES).filter((p) => /^\/src\/app\/(screens\/winner|winner-text)(\.test)?\.ts$/.test(p))).toEqual([]);
    expect(hits(Object.keys(SOURCES).filter((p) => !p.startsWith('/src/engine/')), /from '\.{1,2}\/(screens\/)?winner(-text)?'/)).toEqual([]);
  });

  it('AC-FE-27 a: one screen module per flow screen', () => {
    for (const f of ['rules', 'setup', 'reveal', 'arena', 'verification', 'podium', 'results', 'cancelled']) expect(APP).toContain(`/src/app/screens/${f}.ts`);
  });

  it('AC-FE-07 b, R-003, R-004, BR-11: the audio module draws no randomness or time of its own, sends no engine command and imports only src/engine/index.ts', () => {
    const audio = APP.filter((p) => p.startsWith('/src/app/audio/'));
    for (const f of ['index.ts', 'cues.ts', 'mixer.ts', 'file-voice.ts']) expect(audio).toContain(`/src/app/audio/${f}`);
    expect(hits(audio, /Math\.random|crypto|Date\.now|advance\(|restart\(|stopRace\(|skipToResults\(/)).toEqual([]);
    const engineImports = audio.flatMap((p) => [...(SOURCES[p] as string).matchAll(/from '([^']*engine[^']*)'/g)].map((m) => m[1]));
    expect(engineImports.every((m) => /^(\.\.\/)+engine(\/index)?$/.test(m!))).toBe(true);
    expect(hits(audio, /^import (?!type)[^;]*engine/m)).toEqual([]); // A-369: engine types only, no engine runtime in the audio chunk
  });

  it('WI-20261221-01 AC-FE-08 (a), (b) (NFR-67 source part, FR-148): no synthesised cue ID and no oscillator in the audio module; synth.ts is gone', () => {
    const audio = Object.keys(SOURCES).filter((p) => p.startsWith('/src/app/audio/') && !p.endsWith('.test.ts') && !p.includes('/test-support/'));
    expect(audio).toContain('/src/app/audio/index.ts');
    expect(audio).not.toContain('/src/app/audio/synth.ts');
    expect(hits(audio, /\bC([1-35-9]|1[0-5])\b/)).toEqual([]);
    expect(hits(audio, /\bcreateOscillator\b/)).toEqual([]);
    expect(SOURCES['/src/app/audio/file-voice.ts']).toMatch(/export function prepareFile\b/);
    expect(SOURCES['/src/app/audio/file-voice.ts']).toMatch(/export const fileVoice\b/);
    expect(/\bC([1-35-9]|1[0-5])\b/.test("cue === 'C13'")).toBe(true); // the guard catches a planted ID
    expect(/\bC([1-35-9]|1[0-5])\b/.test("cue === 'C4'")).toBe(false);
  });

  it('AC-FE-06 c: the shell loads the audio module by dynamic import() only', () => {
    const shell = SOURCES['/src/app/shell.ts'] as string;
    expect(shell).toMatch(/import\('\.\/audio'\)/);
    expect(shell).not.toMatch(/^import (?!type)[^;]*from '\.\/audio(\/index)?';/m);
  });

  it('the guards catch a planted violation', () => {
    expect(/innerHTML/.test('el.innerHTML = name')).toBe(true);
  });
});

// WI-20261216-01 AC-FE-06 b, c (BR-20, NFR-53): the race-music track never reaches the engine, the seed or the game.
// WI-20261222-01 AC-FE-11 b (BR-29, NFR-82): the theme never reaches the engine or the deal.
describe('theme seams', () => {
  it('AC-FE-11 b: nothing in src/engine imports themes.ts or the options; no confirmSetup argument carries a theme', () => {
    const engine = Object.keys(SOURCES).filter((p) => p.startsWith('/src/engine/'));
    expect(engine.length).toBeGreaterThan(0);
    expect(hits(engine, /from '[^']*(themes|options)[^']*'/)).toEqual([]);
    const calls = Object.keys(SOURCES)
      .filter(shipped)
      .flatMap((p) => [...(SOURCES[p] as string).matchAll(/confirmSetup\(([^)]*)\)/g)].map((m) => `${p}: ${m[1]}`));
    expect(calls.length).toBeGreaterThan(0);
    expect(calls.filter((c) => /theme/i.test(c))).toEqual([]);
  });

  it('WI-20261223-01 AC-FE-12 b (BR-31): nothing in src/engine imports themes.ts, decor.ts or dress.ts', () => {
    const engine = Object.keys(SOURCES).filter((p) => p.startsWith('/src/engine/'));
    expect(engine.length).toBeGreaterThan(0);
    expect(hits(engine, /from '[^']*(themes|decor|dress)[^']*'/)).toEqual([]);
    expect(/from '[^']*(themes|decor|dress)[^']*'/.test("import { sleighAt } from '../arena/decor';")).toBe(true);
  });

  it('WI-20261223-02 AC-FE-16 (BR-40, BR-50): nothing in src/engine imports the New Year modules; market.ts sees only clockSeconds, remainingMs and finishedCount of the snapshot', () => {
    const engine = Object.keys(SOURCES).filter((p) => p.startsWith('/src/engine/'));
    const NEW = /from '[^']*(themes|options|layers|layer-draw|market)[^']*'/;
    expect(hits(engine, NEW)).toEqual([]);
    expect(NEW.test("import { lionAt } from '../arena/market';")).toBe(true);
    const market = SOURCES['/src/arena/market.ts'] as string;
    expect(market).not.toMatch(/from '[^']*engine[^']*'|\bsnap\b|Snapshot/);
    // arena.ts hands it one object, built at one site from those three fields (elapsedOf reads the state to know RACING)
    const arena = SOURCES['/src/arena/arena.ts'] as string;
    const race = /drawSceneryAndLayers\(view, reduced, look, [^{]*\{([\s\S]*?)\n\s*\}\);/.exec(arena)![1]!;
    expect([...race.matchAll(/^\s*(\w+): (.*),$/gm)].map((m) => [m[1], m[2]])).toEqual([
      ['elapsedMs', 'elapsedOf(snap)'],
      ['clockSeconds', 'snap.clockSeconds ?? 0'],
      ['sinceFirstFinish', 'burstClock.at(now, snap.finishedCount, raceNo)'],
    ]);
    expect(SOURCES['/src/arena/scenery-draw.ts']).toMatch(/elapsedOf = \(snap: \{ state: string; clockSeconds: number \| null; remainingMs: number \}\)/);
  });

  it('R-026, WI-20261223-01 AC-FE-02 (e) (RV-fe-1-01, RV-fe-4-01): no shipped file in src/ outside themes.ts names a theme, comments included', () => {
    // every tracked text file the AC's git grep reads: .ts, .json and .css (RV-cr-2-01: a fixture key slipped past a .ts-only glob)
    const words = THEMES.filter((t) => t.id !== 'normal').flatMap((t) => [t.id, t.label.en, t.label.vi]);
    const NAMES = new RegExp([...words, 'xmas', 'new ?year', 'tết', '(?<![a-z])tet(?![a-z])', 'năm mới', "['\"]normal['\"]"].join('|'), 'i');
    /** Neutral uses of 'normal': the harness page's default theme id, a setting that draws the shipped scenery, a fixture's key. */
    const ALLOWED: Record<string, string[]> = {
      '/src/arena/harness.ts': ["themeById(q.get('theme') ?? 'normal')"],
      '/src/arena/layers.ts': ["type SettingState = 'approved' | 'fallback' | 'normal';", "s1.bytes ? 'fallback' : 'normal';"],
      '/src/arena/standin.ts': ['virgo-tet-market-plate.webp'], // a real file's name
      '/src/arena/track-scenery.fixture.json': ['"normal": {'], // a test fixture's key
    };
    const rest = (p: string, t: string) => (ALLOWED[p] ?? []).reduce((x, a) => x.replace(a, ''), t.normalize('NFC'));
    const named = Object.entries(TEXT).filter(([p, t]) => shipped(p) && p !== '/src/styles/themes.ts' && NAMES.test(rest(p, t))).map(([p]) => p);
    expect(Object.keys(TEXT).filter((p) => p.endsWith('.json')).length).toBeGreaterThan(0);
    expect(Object.keys(TEXT).length).toBeGreaterThan(20);
    expect(named).toEqual([]);
    for (const x of ['// A generic Father Christmas', '// New Year only', 'cảnh Tết', 'xmas.night', 'the Tet market', "id === 'normal'"]) expect(NAMES.test(x), x).toBe(true);
  });

  it('WI-20261223-01 AC-FE-03, AC-FE-16 (NFR-88, RV-cr-1-01): decor.ts and dress.ts name no random or time source, comments included', () => {
    const files = ['/src/arena/decor.ts', '/src/app/screens/dress.ts'];
    for (const f of files) expect(Object.keys(SOURCES)).toContain(f);
    expect(hits(files, /Math\.random|performance\.now|new Date|Date\.now/)).toEqual([]);
  });

  it('the theme guard catches a planted reference', () => {
    expect(/theme/i.test("game.confirmSetup({ names, clockSeconds, theme: options.get().theme })")).toBe(true);
    expect(/from '[^']*(themes|options)[^']*'/.test("import { THEMES } from '../styles/themes';")).toBe(true);
  });
});

describe('race-music track seams', () => {
  it('(b) no TRACKS, TrackId, setTune or .tune in the engine or seed.ts', () => {
    const files = Object.keys(SOURCES).filter((p) => shipped(p) && (p.startsWith('/src/engine/') || p === '/src/app/seed.ts'));
    expect(files).toContain('/src/app/seed.ts');
    expect(files.length).toBeGreaterThan(3);
    expect(hits(files, /\bTRACKS\b|\bTrackId\b|\bsetTune\b|\.tune\b/)).toEqual([]);
  });

  it('(c) createGame and drawSeed call sites take no argument derived from the options track', () => {
    const calls = Object.keys(SOURCES)
      .filter((p) => shipped(p) && !p.startsWith('/src/engine/'))
      .flatMap((p) => [...(SOURCES[p] as string).matchAll(/\b(createGame|drawSeed)\(([^)]*)\)/g)].map((m) => `${p}: ${m[0]}`));
    expect(calls.length).toBeGreaterThan(0);
    expect(calls.filter((c) => /tune|options|picked/.test(c))).toEqual([]);
  });

  it('A-413: startApp hands the track to the audio module before each update, never to the game', () => {
    const shell = SOURCES['/src/app/shell.ts'] as string;
    // v2: the track is read in one place, `picked`, and only reaches setTune, isFileTrack and the status listener
    expect(shell.match(/\.tune\b/g)).toEqual(['.tune']);
    expect(shell).toContain('const picked = () => options.get().tune;');
    expect(shell.match(/audio\?\.setTune\(/g)).toHaveLength(1); // only inside tellAudio, which guards a file track with no audio
    const at = shell.indexOf('tellAudio(); // A-413');
    expect(at).toBeGreaterThan(0);
    expect(shell.indexOf('audio?.update(cueView(', at)).toBeGreaterThan(at);
    const uses = [...shell.matchAll(/^.*\bpicked\(\).*$/gm)].map((m) => m[0].trim());
    for (const u of uses) expect(u, u).toMatch(/setTune\(picked\(\)\)|isFileTrack\(picked\(\)\)|t === picked\(\)/);
  });

  it('the track guard catches a planted reference', () => {
    expect(/\bsetTune\b|\.tune\b/.test('createGame(roles, options.get().tune)')).toBe(true);
  });
});

// WI-20261216-01 AC-FE-09 c, WI-20261220-01 AC-FE-07 b (R-024 as amended, Q-108): the music loader's one request, and
// every .mp3 under public/music/ a track. No approval note: the amended clause (2) no longer asks for one.
describe('music file seams', () => {
  it('the loader fetches only the track\'s fixed path, with no other input', () => {
    const loader = SOURCES['/src/app/audio/loader.ts'] as string;
    const calls = [...loader.matchAll(/fetch\(([^)]*)\)/g)].map((m) => m[1]);
    expect(calls).toEqual(['FILES[track].file']);
  });

  it('every .mp3 under public/music/ is a track, matched by ID (a non-ASCII name ships under its ASCII name)', () => {
    const files = Object.keys(import.meta.glob('/public/music/*', { query: '?url', import: 'default' })).map((p) => p.replace('/public/music/', ''));
    const mp3 = files.filter((f) => /\.mp3$/i.test(f));
    expect(TRACKS.filter(isFileTrack)).toHaveLength(mp3.length); // RV-fe-1-03: no file pinned, so the kill switch stays green
    for (const f of mp3) expect(TRACKS, `public/music/${f} is listed`).toContain(f.normalize('NFC').replace(/\.mp3$/i, ''));
  });

  it('every FILES.file is music/ and one encoded name ending .mp3 in any case', () => {
    for (const x of Object.values(FILES)) {
      expect(x.file).toMatch(/^music\/[^/?#]+$/);
      expect(decodeURIComponent(x.file.slice('music/'.length))).toMatch(/\.mp3$/i);
    }
  });
});

// WI-20261211-01 AC-FE-19 a (A-444): the top-bar toggles are placed by the race screen only.
describe('top-bar toggles seam', () => {
  it('ctx.placeToggles is called only by screens/arena.ts', () => {
    const callers = Object.keys(SOURCES).filter((p) => shipped(p) && /\bplaceToggles\(/.test(SOURCES[p] as string) && !p.endsWith('/context.ts'));
    expect(callers).toEqual(['/src/app/screens/arena.ts']); // context.ts only declares it (RV-FE-S4-02: no other skip)
  });
});
