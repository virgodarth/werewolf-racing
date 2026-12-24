import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import gateRecord from '../../docs/delivery/WI-20261222-01/landscape-gate.md?raw';
import suiteGate from '../../docs/delivery/WI-20261223-01/suite-gate.md?raw';
import { COLOR } from '../arena/scenery-draw';
import { SCENE, hex } from './scene';
import { defaultTheme, THEMES, themeById, withoutParts, type Wording } from './themes';

const FIELDS = ['id', 'label', 'folder', 'isDefault', 'palettes', 'colors', 'decor', 'decorColors', 'tagRim', 'parts', 'greeting', 'wording'];
const NINE = ['treeDark', 'tree', 'flower', 'fence', 'field', 'road', 'roadDark', 'speck', 'laneLine'] as const;

describe('theme list (WI-20261222-01)', () => {
  it('AC-FE-01 a: normal and christmas with every FR-172/FR-186 field; exactly one default, christmas (Q-125)', () => {
    expect(THEMES.map((t) => t.id)).toEqual(['normal', 'christmas']);
    for (const t of THEMES) {
      expect(Object.keys(t).sort()).toEqual([...FIELDS].sort());
      expect(t.palettes).toHaveLength(5);
      expect(Object.keys(t.colors).sort()).toEqual([...NINE].sort());
      expect(Object.keys(t.decor).sort()).toEqual(['arch', 'lights', 'snow', 'snowCaps', 'stars', 'trees']);
      expect(t.label.en && t.label.vi).toBeTruthy();
    }
    expect(THEMES.filter((t) => t.isDefault).map((t) => t.id)).toEqual(['christmas']);
    expect(defaultTheme().id).toBe('christmas');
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

const PARTS = ['sleigh', 'eveSky', 'greeting', 'props', 'setupDecor', 'podiumDecor', 'resultsDecor', 'wording'];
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
  it('AC-FE-02 b: Normal has every part off and no greeting or wording', () => {
    expect(Object.values(normal.parts).some(Boolean)).toBe(false);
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
    expect(rows.map((r) => r[1]).sort()).toEqual(Object.keys(xmas.parts).sort());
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
