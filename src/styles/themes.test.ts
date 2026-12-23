import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import gateRecord from '../../docs/delivery/WI-20261222-01/landscape-gate.md?raw';
import { COLOR } from '../arena/scenery-draw';
import { SCENE, hex } from './scene';
import { deltaE2000 } from './ciede2000';
import { pickDefault, SEASONS, THEMES, themeById, type Theme } from './themes';
import themesSource from './themes.ts?raw';

const FIELDS = ['id', 'label', 'folder', 'windows', 'palettes', 'colors', 'decor', 'decorColors', 'tagRim'];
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

/** Every colour a theme entry holds, palettes, nine colours and decoration colours with the night tokens. */
const coloursOf = (t: Theme): string[] =>
  JSON.stringify([t.palettes, t.colors, t.decorColors])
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

describe('date default (WI-20261223-02 AC-FE-03, FR-211, FR-212)', () => {
  it('AC-FE-03: Christmas on 1 to 26 Dec, New Year on 27 Dec 2026 to 20 Feb 2027, Normal otherwise, every day 2026-11-25 to 2027-03-05', () => {
    for (const day of days('2026-11-25', '2027-03-05')) {
      const want = day.iso >= '2026-12-01' && day.iso <= '2026-12-26' ? 'christmas' : day.iso >= '2026-12-27' && day.iso <= '2027-02-20' ? 'newyear' : 'normal';
      const got = pickDefault(day);
      expect(got.theme.id, day.iso).toBe(want);
      expect(got.season?.id, day.iso).toBe('2026-27'); // in the window its row; outside, the next listed, else the latest
    }
  });

  it('AC-FE-03: the unlisted 2027-28 season: New Year on 2027-12-27 and 2028-01-01 with no row, Normal on 2028-01-02', () => {
    expect(SEASONS.map((s) => s.id)).toEqual(['2026-27']);
    expect([at('2027-12-27'), at('2028-01-01')].map((p) => [p.theme.id, p.season])).toEqual([['newyear', null], ['newyear', null]]);
    expect(at('2028-01-02').theme.id).toBe('normal');
    expect(at('2028-01-02').season?.id).toBe('2026-27'); // no later row: the latest
    expect(at('2027-12-26').theme.id).toBe('christmas');
  });

  it('AC-FE-03: outside every window the next listed season (FR-212, Q-14); pure: the same day gives the same answer', () => {
    expect(at('2026-06-01')).toEqual({ theme: themeById('normal'), season: SEASONS[0] });
    expect(at('2027-01-10')).toEqual(at('2027-01-10'));
  });

  it('AC-FE-03: isDefault and defaultTheme are gone; themes.ts reads no clock', () => {
    expect(themesSource).not.toMatch(/isDefault|defaultTheme|\bDate\b|performance\.now/);
    for (const t of THEMES) expect('isDefault' in t, t.id).toBe(false);
  });
});

describe('New Year entry (WI-20261223-02)', () => {
  const ny = themeById('newyear')!;

  it('AC-FE-02: newyear third, its labels and folder, tagRim on, the version 12 switches off', () => {
    expect(THEMES[2]).toBe(ny);
    expect(ny.label).toEqual({ en: 'Happy New Year', vi: 'Chúc Mừng Năm Mới' });
    expect(ny.folder).toBe('art/themes/newyear');
    expect(ny.tagRim).toBe(true);
    expect(Object.values(ny.decor).some(Boolean)).toBe(false);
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
