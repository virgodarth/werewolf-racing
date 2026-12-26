import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import gateRecord from '../../docs/delivery/WI-20261222-01/landscape-gate.md?raw';
import suiteGate from '../../docs/delivery/WI-20261223-01/suite-gate.md?raw';
import backgroundGate from '../../docs/delivery/WI-20261223-02/background-gate.md?raw';
import tetGate from '../../docs/delivery/WI-20261224-01/suite-gate.md?raw';
import { COLOR } from '../arena/scenery-draw';
import { SCENE, hex } from './scene';
import { deltaE2000 } from './ciede2000';
import { forcedOn, PART_KEYS, pickDefault, SEASONS, SUITE_KEYS, suiteOn, THEMES, themeById, withoutParts, type Theme, type Wording } from './themes';
import themesSource from './themes.ts?raw';

const FIELDS = ['id', 'label', 'folder', 'windows', 'palettes', 'colors', 'decor', 'decorColors', 'tagRim', 'parts', 'greeting', 'wording', 'cutStep', 'locNames', 'ornament', 'sceneryNotice', 'suiteCut', 'screenCut', 'scenes', 'stands', 'suite'];
const NINE = ['treeDark', 'tree', 'flower', 'fence', 'field', 'road', 'roadDark', 'speck', 'laneLine'] as const;

describe('theme list (WI-20261222-01)', () => {
  it('AC-FE-01 a: every theme with every FR-172/FR-186 field (WI-20261223-02: windows replace isDefault)', () => {
    expect(THEMES.map((t) => t.id)).toEqual(['normal', 'christmas', 'newyear']);
    for (const t of THEMES) {
      expect(Object.keys(t).sort()).toEqual([...FIELDS].sort());
      expect(t.palettes).toHaveLength(5);
      expect(Object.keys(t.colors).sort()).toEqual([...NINE].sort());
      expect(Object.keys(t.decor).sort()).toEqual(['arch', 'lights', 'snow', 'snowCaps', 'stars', 'trees']);
      expect(t.label.en && t.label.vi).toBeTruthy();
    }
    expect(themeById('normal')?.folder).toBe('art/sprites');
    expect(themeById('christmas')?.folder).toBe('art/themes/christmas');
    expect(themeById('nope')).toBeUndefined();
    expect(themeById('normal')?.label).toEqual({ en: 'Normal', vi: 'Thường' });
    expect(themeById('christmas')?.label).toEqual({ en: 'Christmas', vi: 'Giáng Sinh' });
  });

  it("AC-FE-04 a: Normal's palettes deep-equal SCENE.s1 to s5, its nine colours equal COLOR; no decoration, no rim", () => {
    const n = themeById('normal')!;
    expect(n.palettes).toEqual([SCENE.s1, SCENE.s2, SCENE.s3, SCENE.s4, SCENE.s5]);
    for (const k of NINE) expect(hex(n.colors[k]), k).toBe(COLOR[k]);
    // RV-fe-1-04: the merge base's literals, so a changed SCENERY_COLORS value fails here, not only in the e2e hash
    expect(Object.fromEntries(NINE.map((k) => [k, hex(n.colors[k])]))).toEqual({ treeDark: 0x3f7f56, tree: 0x4f9a68, flower: 0xffd23f, fence: 0x8a5a3a, field: 0x6dbe8b, road: 0xc98b5a, roadDark: 0xb87c4d, speck: 0x9c6a42, laneLine: 0xe8c39a });
    expect(Object.values(n.decor).some(Boolean)).toBe(false);
    expect(n.decorColors).toBeNull();
    expect(n.tagRim).toBe(false);
  });
});

/** Every colour a theme entry holds of its own: its track colours and its ornament colours. */
const ownColours = (t: Theme): string[] =>
  JSON.stringify([t.colors.road, t.colors.roadDark, t.colors.speck, t.colors.laneLine, t.ornament, t.suite])
    .match(/#[0-9A-Fa-f]{6}/g)!
    .filter((c, i, a) => a.indexOf(c) === i);

const days = (from: string, to: string): { y: number; m: number; d: number; iso: string }[] => {
  const out = [];
  for (let t = Date.UTC(+from.slice(0, 4), +from.slice(5, 7) - 1, +from.slice(8)); ; t += 86_400_000) {
    const d = new Date(t);
    const iso = d.toISOString().slice(0, 10);
    out.push({ y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), iso });
    if (iso === to) return out;
  }
};
const at = (iso: string) => pickDefault({ y: +iso.slice(0, 4), m: +iso.slice(5, 7), d: +iso.slice(8) });

describe('date default (WI-20261223-02 AC-FE-03, FR-211, FR-212 changed)', () => {
  it('AC-FE-03: Christmas on 1 to 26 Dec, New Year on 27 Dec 2026 to 20 Feb 2027, Normal otherwise, every day 2026-11-25 to 2027-03-05', () => {
    for (const day of days('2026-11-25', '2027-03-05')) {
      const want = day.iso >= '2026-12-01' && day.iso <= '2026-12-26' ? 'christmas' : day.iso >= '2026-12-27' && day.iso <= '2027-02-20' ? 'newyear' : 'normal';
      expect(pickDefault(day).id, day.iso).toBe(want);
    }
  });

  it('AC-FE-03: SEASONS keeps only tetEnd; a season with no row ends on 01-01 (2027-28: New Year on 2027-12-27 and 2028-01-01, Normal on 2028-01-02)', () => {
    expect(SEASONS).toEqual([{ tetEnd: '2027-02-20' }]);
    expect(['2027-12-26', '2027-12-27', '2028-01-01', '2028-01-02'].map((d) => at(d).id)).toEqual(['christmas', 'newyear', 'newyear', 'normal']);
  });

  it('AC-FE-03: pickDefault returns a theme only and is pure; themes.ts reads no clock and holds no season row', () => {
    expect(at('2027-01-10')).toBe(themeById('newyear'));
    expect(at('2026-06-01')).toBe(themeById('normal'));
    expect(themesSource).not.toMatch(/isDefault|defaultTheme|\bDate\b|performance\.now|zodiac/);
  });
});

/** WI-20261223-02 AC-FE-20: background-gate.md's settings rows (s1 to s5), cut step rows ("Cut step N") and part rows (one per switch). */
const gateRows = (record: string) => {
  const all = record.split('\n').filter((l) => /^\| (?!Setting|Part|Cut step \||---)/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
  const settings = all.filter((r) => /^s[1-5]$/.test(r[0]!));
  const cuts = all.filter((r) => /^Cut step \d+$/.test(r[0]!));
  return { all, settings, cuts, parts: all.filter((r) => !settings.includes(r) && !cuts.includes(r)) };
};
const { all: nyRows, settings: nySettings, cuts: nyCuts, parts: nyParts } = gateRows(backgroundGate);
/** FR-283: the switch each cut step acts on, steps 1 to 11 (market.ts marketFrame and fireworks, arena.ts, screens/arena.ts). */
const CUT_PART = ['sparkles', 'branches', 'awnings', 'sunClouds', 'petals', 'petals', 'crowd', 'lionDance', 'lanterns', 'fireworks', 'uiIn'] as const satisfies readonly (keyof Theme['parts'])[];
/**
 * AC-FE-20, Q-193: the applied cut steps with nothing to rest on. A step on a switched-off part needs no row. Any other needs
 * exactly one row naming its switch: approved, with Virgo's words from the handoff.md section whose heading names that
 * step; or, for steps 4 and 5, a `report` row naming a frame-rate or cost report in perf/.
 */
const unbackedCuts = (record: string, parts: Theme['parts'], cutStep: number, handoff: string): number[] =>
  CUT_PART.flatMap((part, i) => {
    const step = i + 1;
    if (step > cutStep || !parts[part]) return [];
    const rows = gateRows(record).cuts.filter((r) => r[0] === `Cut step ${step}`);
    const [, key, status, basis = ''] = rows[0] ?? [];
    if (rows.length !== 1 || key !== part) return [step];
    const report = (step === 4 || step === 5) && status === 'report' && /^perf\/(frame-rate-[\w.-]+|animation-cost)\.md$/.test(basis);
    const said = handoff.split(/^### /m).filter((x) => new RegExp(`^WI-20261223-02 background gate.*\\bcut step ${step}\\b`).test(x)).join('\n');
    return report || (status === 'approved' && basis !== '' && said.includes(`"${basis}"`)) ? [] : [step];
  });

describe('New Year entry (WI-20261223-02 v2)', () => {
  const ny = themeById('newyear')!;
  const V13 = { sleigh: false, eveSky: false, greeting: true, props: false };

  it('AC-FE-02: newyear third, its labels and folder, the Tết track colours, tagRim on, every version 12 switch off, version 13 ones off except greeting', () => {
    expect(THEMES[2]).toBe(ny);
    expect(ny.label).toEqual({ en: 'Happy New Year', vi: 'Chúc Mừng Năm Mới' });
    expect(ny.folder).toBe('art/themes/newyear');
    expect(ny.colors).toMatchObject({ road: '#C8704F', roadDark: '#C06A4A', speck: '#B5603F', laneLine: '#FFF2D5' });
    expect(ny.tagRim).toBe(true);
    expect(Object.values(ny.decor).some(Boolean)).toBe(false);
  });

  it('AC-FE-02, AC-FE-20: the 11 switches and cutStep equal background-gate.md: a switch is on only when its row is approved', () => {
    expect([...PART_KEYS]).toEqual(['crowd', 'lanterns', 'petals', 'sparkles', 'branches', 'awnings', 'sunClouds', 'lionDance', 'uiIn', 'finishBurst', 'fireworks']);
    expect(Object.fromEntries(Object.entries(ny.parts).filter(([k]) => !(SUITE_KEYS as readonly string[]).includes(k)))).toEqual({ ...V13, ...Object.fromEntries(nyParts.map((r) => [r[1], r[2] === 'approved'])) });
    expect(ny.cutStep).toBe(Number(/^Cut step applied: (\d+)$/m.exec(backgroundGate)![1]));
    for (const t of THEMES) expect(Number.isInteger(t.cutStep) && t.cutStep >= 0 && t.cutStep <= 11, `${t.id}: step 12 is not built (RV-fe-1-07)`).toBe(true);
  });

  it('AC-FE-02: the location names of A-744 and the UI ornament colours; none under Normal and Christmas', () => {
    expect(ny.locNames).toEqual({ en: ['Tết market', 'Flower market', 'Riverside', 'Village fields', 'Lantern street'], vi: ['Chợ Tết', 'Chợ hoa', 'Bến sông', 'Làng quê', 'Phố đèn lồng'] });
    expect(ny.ornament).toEqual({ gold: '#F4A93A', goldDark: '#E8902A', peach: '#FFADBD', red: '#E63946', ivory: '#FFF2D5', outline: '#603B32', chip: '#8E1F2A', burst: ['#EBA94A', '#C8323A', '#4FCB95', '#E6E9F5'], dusk: '#A02058' });
    for (const id of ['normal', 'christmas']) {
      const t = themeById(id)!;
      expect(PART_KEYS.some((k) => t.parts[k]), id).toBe(false);
      expect([t.cutStep, t.locNames, t.ornament], id).toEqual([0, null, null]);
    }
  });

  it('R-026 (RV-fe-4-01): the scenery notice is the entry\'s own words, and exactly the themes with ornaments have one', () => {
    expect(ny.sceneryNotice).toEqual({
      en: 'Some New Year scenery could not load: a simpler scene shows instead.',
      vi: 'Không tải được một phần cảnh Tết: cảnh đơn giản hơn sẽ hiện thay.',
    });
    for (const t of THEMES) expect(t.sceneryNotice !== null, t.id).toBe(t.ornament !== null);
  });

  it('AC-FE-02: forcedOn (harness ?force=1) turns every New Year switch on and leaves Normal and Christmas as they are', () => {
    expect(PART_KEYS.every((k) => forcedOn(ny).parts[k])).toBe(true);
    expect(forcedOn(ny).parts.sleigh).toBe(false); // version 13's switches as the entry has them
    expect(ny.parts.sparkles).toBe(false); // the entry itself is untouched
    for (const id of ['normal', 'christmas']) expect(forcedOn(themeById(id)!)).toBe(themeById(id));
  });

  it('AC-FE-02: no New Year colour of its own within CIEDE2000 10 of #FFD23F', () => {
    expect(ownColours(ny).filter((c) => deltaE2000(c, '#FFD23F') < 10)).toEqual([]);
    expect(deltaE2000('#F4A93A', '#FFD23F')).toBeCloseTo(13.4, 0);
  });
});

const PARTS = ['sleigh', 'eveSky', 'greeting', 'props', 'setupDecor', 'podiumDecor', 'resultsDecor', 'wording', ...PART_KEYS, ...SUITE_KEYS.slice(0, 12)];
/** The version 12 decoration colours (WI-20261222-01); every other decorColors value is new in WI-20261223-01. */
const V12 = ['snow', 'star', 'tree', 'trunk', 'lights', 'garland', 'bow'];
const WORDS = ['new_race', 'deal', 'podium', 'race_again', 'setup_title'];

describe('parts as data (WI-20261223-01 AC-FE-02)', () => {
  const xmas = themeById('christmas')!;
  const normal = themeById('normal')!;
  it('AC-FE-02 a: every theme has the 8 part switches, a greeting { en, vi } or null and wording or null', () => {
    for (const t of THEMES) {
      expect(Object.keys(t.parts).sort()).toEqual([...PARTS].sort());
      if (t.greeting) expect(Object.keys(t.greeting).sort()).toEqual(['en', 'vi']);
      if (t.wording) for (const l of ['en', 'vi'] as const) expect(Object.keys(t.wording[l]).sort()).toEqual([...WORDS].sort());
    }
    // a missing key in either language is a type error (checked by pnpm typecheck)
    // @ts-expect-error deal missing in vi
    const bad: Wording = { en: { setup_title: '', deal: '', podium: '', race_again: '', new_race: '' }, vi: { setup_title: '', podium: '', race_again: '', new_race: '' } };
    expect(bad).toBeTruthy();
  });
  it('AC-FE-02 b: Normal has every part off but its victory stand (WI-20261224-01), and no greeting or wording', () => {
    expect(Object.entries(normal.parts).filter(([, on]) => on).map(([k]) => k)).toEqual(['victoryStand']);
    expect(normal.greeting).toBeNull();
    expect(normal.wording).toBeNull();
  });
  it('AC-FE-02 c: Christmas rewords exactly the 5 keys with the design spec words, and greets in EN and VI (Q-133)', () => {
    expect(xmas.wording).toEqual({
      en: { setup_title: 'Christmas race setup', deal: 'Deal the Christmas roles', podium: 'Christmas podium', race_again: 'Race again for Christmas', new_race: 'New Christmas race' },
      vi: { setup_title: 'Thiết lập cuộc đua Giáng Sinh', deal: 'Chia vai Giáng Sinh', podium: 'Bục trao giải Giáng Sinh', race_again: 'Đua lại mừng Giáng Sinh', new_race: 'Cuộc đua Giáng Sinh mới' },
    });
    expect(xmas.greeting).toEqual({ en: 'Merry Christmas', vi: 'Giáng Sinh an lành' });
  });
  it('AC-FE-02 (A-614): ?parts=-key switches listed parts off on a copy; it never switches one on', () => {
    const t = withoutParts(xmas, '?seed=7&parts=-sleigh,-props,greeting,-nope');
    expect(t.parts).toEqual({ ...xmas.parts, sleigh: false, props: false });
    expect(t).not.toBe(xmas);
    expect(xmas.parts.sleigh).toBe(true);
    expect(withoutParts(xmas, '?seed=7')).toBe(xmas);
    expect(withoutParts(normal, '?parts=sleigh,+greeting').parts).toEqual(normal.parts);
    // RV-fe-1-06: inherited names are not parts
    for (const q of ['?parts=-toString', '?parts=-__proto__', '?parts=-constructor,-hasOwnProperty']) {
      const t = withoutParts(xmas, q);
      expect(t, q).toBe(xmas);
      expect(Object.keys(t.parts).sort(), q).toEqual(Object.keys(xmas.parts).sort());
    }
  });
  it('AC-FE-02 d: no new colour is the signal yellow #FFD23F (R-019)', () => {
    const fresh = Object.entries(xmas.decorColors!).filter(([k]) => !V12.includes(k)).flatMap(([, v]) => (Array.isArray(v) ? v : [v]) as string[]);
    expect(fresh.length).toBeGreaterThanOrEqual(20);
    for (const c of fresh) expect(hex(c)).not.toBe(0xffd23f);
  });
});

declare const process: { env: Record<string, string | undefined> };
const text = (p: string) => new TextDecoder().decode(readFileSync(p));
/**
 * handoff.md as Virgo's gates are recorded: HANDOFF=<path> if given, else the main checkout's copy (found through a
 * worktree's .git file, as A-562 reads the forge ledger), else this checkout's.
 */
function handoffPath(): string {
  const rel = 'docs/discovery/werewolf-chase/handoff.md';
  if (process.env.HANDOFF) return process.env.HANDOFF;
  let dotGit = '';
  try {
    dotGit = text('.git'); // a worktree: "gitdir: <main>/.git/worktrees/<name>"
  } catch {
    return rel; // the main checkout: .git is a directory
  }
  const main = /^gitdir:\s*(.+?)\/\.git\/worktrees\//m.exec(dotGit)?.[1];
  return main && existsSync(`${main}/${rel}`) ? `${main}/${rel}` : rel;
}

describe('landscape gate record (AC-FE-26, FR-187)', () => {
  const rows = gateRecord
    .split('\n')
    .filter((l) => /^\| (?!Part|---)/.test(l))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
  const xmas = themeById('christmas')!;
  const normal = themeById('normal')!;

  it('AC-FE-26: the record lists the 4 parts, each approved with a quote or not approved', () => {
    expect(rows.map((r) => r[0])).toEqual(['Snowy settings', 'Night sky with stars', 'Trees, lights and the dressed finish arch', 'Falling snow']);
    for (const [, , status, quote] of rows) expect(status === 'approved' ? quote!.length > 0 : status === 'not approved').toBe(true);
  });

  it("AC-FE-26: an approved part's quote is verbatim in handoff.md; a part not approved has its switches off and Normal's values", () => {
    const handoff = text(handoffPath());
    for (const [part, switches, status, quote] of rows) {
      const keys = switches!.split(',').map((k) => k.trim()) as (keyof typeof xmas.decor)[];
      if (status === 'approved') {
        expect(handoff, `${part}: "${quote}" in ${handoffPath()}`).toContain(`"${quote}"`);
        continue;
      }
      for (const k of keys) expect(xmas.decor[k], `${part}: ${k} off`).toBe(false);
      if (keys.includes('stars')) xmas.palettes.forEach((p, i) => expect(p.sky).toEqual(normal.palettes[i]!.sky));
      if (keys.includes('snowCaps')) {
        expect(xmas.colors).toEqual(normal.colors);
        xmas.palettes.forEach((p, i) => expect({ ...p, sky: null }).toEqual({ ...normal.palettes[i]!, sky: null }));
      }
    }
  });

  it('AC-FE-26: the guard catches a planted miss', () => {
    expect('… "Approve all 4 parts (Recommended)" …').toContain('"Approve all 4 parts (Recommended)"');
    expect('… "Approve 3 parts" …').not.toContain('"Approve all 4 parts (Recommended)"');
  });
});

describe('suite gate record (WI-20261223-01 AC-FE-22, FR-205)', () => {
  const rows = suiteGate
    .split('\n')
    .filter((l) => /^\| (?!Part|---)/.test(l))
    .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
  const xmas = themeById('christmas')!;
  const closed = /^Status: closed$/m.test(suiteGate);

  it('AC-FE-22: the record lists the 8 parts once each, approved with a quote, not approved, or pending', () => {
    expect(rows.map((r) => r[1]).sort()).toEqual(PARTS.slice(0, 8).sort()); // the 8; later items' switches have their own records
    for (const [part, , status, quote] of rows) expect(status === 'approved' ? quote!.length > 0 : ['not approved', 'pending'].includes(status!), part).toBe(true);
  });

  it("AC-FE-22: an approved part's quote is verbatim in handoff.md; a part not approved has its switch off", () => {
    const handoff = text(handoffPath());
    for (const [part, key, status, quote] of rows) {
      if (status === 'approved') expect(handoff, `${part}: "${quote}" in ${handoffPath()}`).toContain(`"${quote}"`);
      if (status === 'not approved') expect(xmas.parts[key as keyof typeof xmas.parts], `${part} off`).toBe(false);
    }
  });

  it.runIf(closed)('AC-FE-22: once the gate is closed (T-FE-16) no row is pending', () => {
    expect(rows.filter((r) => r[2] === 'pending').map((r) => r[0])).toEqual([]);
  });
});

describe('background gate record (WI-20261223-02 AC-FE-20, FR-266, FR-267, FR-283, FR-285)', () => {
  const ny = themeById('newyear')!;
  /** Virgo's words in handoff.md's own sections for this gate, so a like quote about something else never counts. */
  const gateWords = () => text(handoffPath()).split(/^### /m).filter((s) => s.startsWith('WI-20261223-02 background gate')).join('\n');

  it('AC-FE-20: the record lists s1 to s5 with their layers and painted text, and the 11 switches, each with a known status', () => {
    expect(nySettings.map((r) => r[0])).toEqual(['s1', 's2', 's3', 's4', 's5']);
    expect(nyParts.map((r) => r[1])).toEqual([...PART_KEYS]);
    for (const [setting, layers, painted, status, quote] of nySettings) {
      expect(['approved', 'not approved'], setting).toContain(status);
      if (status === 'approved') expect([layers, painted, quote].every((c) => c!.length > 0), setting).toBe(true);
    }
    for (const [part, , status, quote] of nyParts) expect(status === 'approved' ? quote!.length > 0 : ['off', 'not approved'].includes(status!), part).toBe(true);
  });

  it("AC-FE-20: every approved row's quote is verbatim in handoff.md's background gate sections", () => {
    const words = gateWords();
    expect(words.length).toBeGreaterThan(100);
    for (const r of [...nySettings, ...nyParts]) {
      const [status, quote] = r.slice(-2);
      if (status === 'approved') expect(words, `${r[0]}: "${quote}" in ${handoffPath()}`).toContain(`"${quote}"`);
    }
    expect(words).not.toContain('"Approve all 4 parts (Recommended)"'); // the guard catches a quote from another gate
  });

  it("AC-FE-20: the corrected street's quote is verbatim in handoff.md's own section for it, which names the commit", () => {
    const [, commit, quote] = /^\*\*Corrected street:\*\* commit ([0-9a-f]{7,}), "([^"]+)"/m.exec(backgroundGate)!;
    const section = text(handoffPath()).split(/^### /m).find((s) => s.startsWith('WI-20261223-02, corrected market street'))!;
    expect(section).toContain(`"${quote}"`);
    expect(section).toContain(commit);
  });

  it('AC-FE-20: no unapproved switch is on; every applied cut step on a switched-on part has its report (4 and 5) or its approval', () => {
    for (const [, key, status] of nyParts) if (status !== 'approved') expect(ny.parts[key as (typeof PART_KEYS)[number]], key).toBe(false);
    expect(unbackedCuts(backgroundGate, ny.parts, ny.cutStep, text(handoffPath()))).toEqual([]);
    for (const r of nyCuts) if (r.at(-2) === 'report') expect(existsSync(`docs/delivery/WI-20261223-02/${r.at(-1)}`), `${r[0]}: ${r.at(-1)}`).toBe(true);
  });

  it('AC-FE-20 (OB-DC-1-01): cut steps on a made-up record: 0; 4 with a report; 6 without an approval fails, with one passes; their rows are no switches', () => {
    const record = (...cuts: string[]) => ['| Part | Switch | Status | Quote |', '|---|---|---|---|', '| Falling petals | petals | approved | Yes |', '| Cut step | Switch | Status | Quote or report |', '|---|---|---|---|', ...cuts].join('\n');
    const four = '| Cut step 4 | sunClouds | report | perf/frame-rate-m1.md |';
    const five = '| Cut step 5 | petals | report | perf/frame-rate-m1.md |';
    const six = '| Cut step 6 | petals | approved | Petals off |';
    const parts = { ...ny.parts, sparkles: false, branches: false, awnings: false, sunClouds: true, petals: true };
    const handoff = '### WI-20261223-02 background gate, motion\n\n"Approve all (Recommended)"\n\n### WI-20261223-02 background gate, cut step 6 (Virgo)\n\n"Petals off"\n';
    const unbacked = (step: number, rows: string[], on = parts) => unbackedCuts(record(...rows), on, step, handoff);
    expect(gateRows(record(four, five, six)).parts.map((r) => r[1])).toEqual(['petals']);
    expect(unbacked(0, [])).toEqual([]);
    expect(unbacked(4, [four])).toEqual([]); // steps 1 to 3 act on parts that are off
    expect(unbacked(4, [])).toEqual([4]);
    expect(unbacked(4, [four], { ...parts, sparkles: true })).toEqual([1]);
    expect(unbacked(6, [four, five])).toEqual([6]);
    expect(unbacked(6, [four, five, '| Cut step 6 | petals | report | perf/frame-rate-m1.md |'])).toEqual([6]); // a report is not enough
    expect(unbacked(6, [four, five, '| Cut step 6 | petals | approved | |'])).toEqual([6]); // nor an approval without his words
    expect(unbacked(6, [four, five, six])).toEqual([]);
  });

  it.each([
    ['his words about something else', ['| Cut step 6 | petals | approved | Approve all (Recommended) |'], [6]],
    ['a row that names another switch', ['| Cut step 6 | crowd | approved | Petals off |'], [6]],
    ['two rows for one step', ['| Cut step 6 | petals | approved | Petals off |', '| Cut step 6 | petals | not approved | |'], [6]],
    ['a report about something else', ['| Cut step 4 | sunClouds | report | perf/tag-rule.md |', '| Cut step 6 | petals | approved | Petals off |'], [4]],
  ])('AC-FE-20 (RV-fe-5-01): a careless cut step record fails: %s', (_what, rows, want) => {
    const has = (step: number) => rows.some((r) => r.startsWith(`| Cut step ${step} `));
    const base = ['| Cut step 4 | sunClouds | report | perf/frame-rate-m1.md |', '| Cut step 5 | petals | report | perf/animation-cost.md |'].filter((_, i) => !has(i + 4));
    const handoff = '### WI-20261223-02 background gate, motion\n\n"Approve all (Recommended)"\n\n### WI-20261223-02 background gate, cut step 6 (Virgo)\n\n"Petals off"\n';
    const parts = { ...ny.parts, sparkles: false, branches: false, awnings: false, sunClouds: true, petals: true };
    expect(unbackedCuts([...base, ...rows].join('\n'), parts, 6, handoff)).toEqual(want);
  });

  it("AC-FE-20: the theme's bg/index.json lists only approved settings", () => {
    // the art branches hold the file; on this branch alone there is none, and nothing is listed
    const index = `public/${ny.folder}/bg/index.json`;
    const listed = existsSync(index) ? (JSON.parse(text(index)) as string[]) : [];
    const approved = nySettings.filter((r) => r[3] === 'approved').map((r) => r[0]);
    expect(listed.filter((s) => !approved.includes(s))).toEqual([]);
  });
});

/** WI-20261224-01: suite-gate.md's rows and cut steps, and what the entries have on without the record allowing it. */
const RACE_GATED = [3, 6, 7];
const tetRows = (record: string) => record.split('\n').filter((l) => /^\| (?!Part|Stand|---)/.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
function notAllowed(record: string, themes: readonly Theme[], handoff: string): string[] {
  const closed = /^Status: closed$/m.test(record);
  const sections = handoff.split(/^### /m).filter((x) => x.startsWith('WI-20261224-01 suite gate'));
  const words = sections.join('\n');
  const ny = themes.find((t) => t.suite)!;
  const bad: string[] = [];
  const on = (key: string) => (key.includes('/') ? themes.some((t) => t.parts.victoryStand && t.stands.some((x) => key === `${t.id}/${x.id}`)) : ny.parts[key as keyof Theme['parts']]);
  for (const [, key, status, quote] of tetRows(record)) {
    const approved = status === 'approved' && !!quote && words.includes(`"${quote}"`);
    if (status === 'approved' && !approved) bad.push(`${key}: quote`);
    if (on(key!) && !approved && (closed || status !== 'pending')) bad.push(key!);
  }
  const cut = (kind: string) => Number(new RegExp(`^${kind} cut step applied: (\\d+)$`, 'm').exec(record)?.[1]);
  if (cut('Race') !== ny.suiteCut) bad.push('suiteCut');
  if (cut('Screen') !== ny.screenCut) bad.push('screenCut');
  const asked = (kind: string, step: number) => sections.some((x) => new RegExp(`\\b${kind} cut step ${step}\\b`).test(x.split('\n')[0]!));
  for (const step of RACE_GATED) if (step <= ny.suiteCut && !asked('race', step)) bad.push(`race cut ${step}`);
  if (ny.screenCut >= 2 && !asked('screen', 2)) bad.push('screen cut 2');
  return bad;
}

describe('fireworks and Tết suite (WI-20261224-01 AC-FE-02, AC-FE-20)', () => {
  const ny = themeById('newyear')!;
  const xmas = themeById('christmas')!;
  const normal = themeById('normal')!;

  it('AC-FE-02 (FR-346): 16 switches; of the 12 new ones Normal and Christmas have only victoryStand', () => {
    expect(SUITE_KEYS).toHaveLength(16);
    expect(new Set(SUITE_KEYS).size).toBe(16);
    for (const t of [normal, xmas]) {
      expect(SUITE_KEYS.slice(0, 12).filter((k) => t.parts[k]), t.id).toEqual(['victoryStand']);
      expect([t.suite, t.scenes, t.suiteCut, t.screenCut], t.id).toEqual([null, [], 0, 0]);
    }
    expect(ny.suiteCut).toBeLessThanOrEqual(7);
    expect(ny.screenCut).toBeLessThanOrEqual(2);
    for (const k of SUITE_KEYS) expect(withoutParts(ny, `?parts=-${k}`).parts[k], k).toBe(false);
  });

  it('AC-FE-02 (FR-346): fireworksAll and nightRace act only with skyTint, glassPanels and sceneMotion only with screenBackground', () => {
    const all = { ...ny, parts: { ...ny.parts, ...Object.fromEntries(SUITE_KEYS.map((k) => [k, true])) } };
    expect(SUITE_KEYS.filter((k) => !suiteOn(all, k))).toEqual([]);
    expect(SUITE_KEYS.filter((k) => !suiteOn(withoutParts(all, '?parts=-skyTint'), k))).toEqual(['skyTint', 'nightRace', 'fireworksAll']);
    expect(SUITE_KEYS.filter((k) => !suiteOn(withoutParts(all, '?parts=-screenBackground'), k))).toEqual(['screenBackground', 'glassPanels', 'sceneMotion']);
  });

  it('AC-FE-02 (FR-412, FR-413): scenes and stands as data, each with its picture in place', () => {
    expect(ny.scenes.map((x) => x.id)).toEqual(['street', 'porch', 'river']);
    for (const x of ny.scenes) for (const shape of ['wide', 'tall']) expect(existsSync(`public/${ny.folder}/bg/screens/${x.id}-${shape}.webp`), `${x.id}-${shape}`).toBe(true);
    for (const t of THEMES) for (const x of t.stands) expect(existsSync(`public/${t.folder}/stands/${x.id}.webp`), `${t.id}/${x.id}`).toBe(true);
    // FR-315: at most 6 on the podium, radius to 40; 3 on Results, radius to 28; each starts inside the 2.4 s loop
    const lists = ny.scenes.flatMap((x) => [x.podium, ...ny.stands.map((st) => st.bursts?.[x.id] ?? x.podium)]);
    for (const l of lists) expect(l.length <= 6 && l.every((b) => b.r <= 40 && b.at >= 0 && b.at < 2.4)).toBe(true);
    for (const x of ny.scenes) expect(x.results.length <= 3 && x.results.every((b) => b.r <= 28)).toBe(true);
    for (const st of ny.stands) for (const id of Object.keys(st.bursts ?? {})) expect(ny.scenes.some((x) => x.id === id), id).toBe(true);
  });

  it('AC-FE-02 (FR-334): the five Tết labels in both languages', () => {
    expect(ny.wording).toEqual({
      en: { setup_title: 'Tết race setup', deal: 'Deal the Tết roles', podium: 'Tết podium', race_again: 'Race again for Tết', new_race: 'New Tết race' },
      vi: { setup_title: 'Thiết lập cuộc đua ngày Tết', deal: 'Chia vai ngày Tết', podium: 'Bục trao giải ngày Tết', race_again: 'Đua lại mừng Xuân', new_race: 'Cuộc đua mừng Xuân mới' },
    });
  });

  it('AC-FE-20: suite-gate.md lists the 16 switches and every stand once, and allows all that is on', () => {
    const rows = tetRows(tetGate);
    expect(rows.slice(0, 16).map((x) => x[1]).sort()).toEqual([...SUITE_KEYS].sort());
    const stands = rows.slice(16).map((x) => x[1]!);
    expect(stands).toEqual(['newyear/lacquer', 'newyear/banhchung', 'newyear/dinh', 'christmas/porch', 'normal/plain']);
    for (const t of THEMES) for (const x of t.stands) expect(stands).toContain(`${t.id}/${x.id}`);
    for (const [part, , status] of rows) expect(['approved', 'not approved', 'pending'], part).toContain(status);
    expect(notAllowed(tetGate, THEMES, text(handoffPath()))).toEqual([]);
  });

  it('AC-FE-20: a closed record allows only what quotes his words from this gate; a stand is refused in its own theme only', () => {
    const quoted = tetGate.replace(/\| (?:pending|approved) \| [^|\n]*\|/g, '| approved | All good |').replace(/^Status: .*$/m, 'Status: closed');
    const said = '### WI-20261224-01 suite gate (Virgo)\n\n"All good"\n';
    const T = [normal, xmas, { ...ny, parts: { ...ny.parts, ...Object.fromEntries(SUITE_KEYS.map((k) => [k, true])) }, suiteCut: 0, screenCut: 0 }];
    const all = [...SUITE_KEYS, ...T.flatMap((t) => t.stands.map((x) => `${t.id}/${x.id}`))];
    expect(notAllowed(quoted, T, said)).toEqual([]);
    expect(notAllowed(quoted.replaceAll('| approved | All good |', '| pending | |'), T, said).sort()).toEqual(all.sort());
    expect(notAllowed(quoted, T, said.replace('WI-20261224-01', 'WI-20261223-02'))).toContain('finale: quote');
    expect(notAllowed(quoted.replace('newyear/dinh | approved | All good', 'newyear/dinh | not approved | '), T, said)).toEqual(['newyear/dinh']);
    const cut = [normal, xmas, { ...T[2]!, suiteCut: 3 }];
    expect(notAllowed(quoted.replace('Race cut step applied: 0', 'Race cut step applied: 3'), cut, said)).toEqual(['race cut 3']);
    expect(notAllowed(quoted.replace('Race cut step applied: 0', 'Race cut step applied: 3'), cut, `${said}### WI-20261224-01 suite gate, race cut step 3\n`)).toEqual([]);
    expect(notAllowed(quoted, cut, said)).toContain('suiteCut');
  });
});
