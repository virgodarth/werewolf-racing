// Source guards for src/app (this WI: AC-FE-27 b, c, d, AC-FE-25 e; the WI-03 ids each guard first came from in brackets), read as text.
import { describe, expect, it } from 'vitest';
import { FILES } from './audio/tunes';

const SOURCES = import.meta.glob<string>('/src/**/*.ts', { query: '?raw', import: 'default', eager: true });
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
    for (const f of ['index.ts', 'cues.ts', 'mixer.ts', 'synth.ts']) expect(audio).toContain(`/src/app/audio/${f}`);
    expect(hits(audio, /Math\.random|crypto|Date\.now|advance\(|restart\(|stopRace\(|skipToResults\(/)).toEqual([]);
    const engineImports = audio.flatMap((p) => [...(SOURCES[p] as string).matchAll(/from '([^']*engine[^']*)'/g)].map((m) => m[1]));
    expect(engineImports.every((m) => /^(\.\.\/)+engine(\/index)?$/.test(m!))).toBe(true);
    expect(hits(audio, /^import (?!type)[^;]*engine/m)).toEqual([]); // A-369: engine types only, no engine runtime in the audio chunk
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

// WI-20261216-01 AC-FE-09 c (R-024): the music loader's one request, and every file under public/music approved by name.
describe('music file seams', () => {
  it('the loader fetches only the track\'s fixed path, with no other input', () => {
    const loader = SOURCES['/src/app/audio/loader.ts'] as string;
    const calls = [...loader.matchAll(/fetch\(([^)]*)\)/g)].map((m) => m[1]);
    expect(calls).toEqual(['FILES[track].file']);
  });

  it('every file under public/music/ is a file track in tunes.ts with Virgo\'s approval and the date', () => {
    // Listed by path only (`?url`); an empty folder or none (the mp3 is not committed without Virgo's go) lists nothing.
    const files = Object.keys(import.meta.glob('/public/music/*', { query: '?url', import: 'default', eager: true })).map((p) => p.replace('/public/music/', ''));
    for (const f of files) {
      const entry = Object.values(FILES).find((x) => x.file === `music/${f}`);
      expect(entry, `public/music/${f} is listed`).toBeDefined();
      expect(entry!.approval, f).toMatch(/^approved by Virgo, \d{4}-\d{2}-\d{2}$/);
    }
    for (const x of Object.values(FILES)) expect(x.file).toMatch(/^music\/[\w-]+\.(mp3|ogg|m4a|wav)$/);
  });
});

// WI-20261211-01 AC-FE-19 a (A-444): the top-bar toggles are placed by the race screen only.
describe('top-bar toggles seam', () => {
  it('ctx.placeToggles is called only by screens/arena.ts', () => {
    const callers = Object.keys(SOURCES).filter((p) => shipped(p) && /\bplaceToggles\(/.test(SOURCES[p] as string) && !p.endsWith('/context.ts'));
    expect(callers).toEqual(['/src/app/screens/arena.ts']); // context.ts only declares it (RV-FE-S4-02: no other skip)
  });
});
