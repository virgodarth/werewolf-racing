// WI-20261227-02: what every theme must keep, whoever adds it. Each rule is a function that names the faults of one entry, so
// the tests can plant a fault in a made-up entry; the list itself must have none. The records of Christmas and New Year have
// their own tests in themes.test.ts.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import backdropSource from '../app/screens/backdrop.ts?raw';
import { LAYER_FILES, type SettingKey } from '../arena/layers';
import { deltaE2000 } from './ciede2000';
import { normalTheme, PART_KEYS, THEMES, themeById, type PartKey, type Theme } from './themes';

const ny = themeById('newyear')!;
const withParts = (t: Theme, parts: Partial<Theme['parts']>): Theme => ({ ...t, parts: { ...t.parts, ...parts } });

/** The fields that hold colours, whatever is written in them. */
const COLOUR_FIELD = /^(?:colors|palettes|ornament|suite|decorColors)\.|^scenes\.\d+\.edge\.|^stands\.\d+\.plaque$/;
/**
 * Every colour under `v` with its path, but those Normal's entry has in the same place: a theme that keeps Normal's scenery
 * (FR-187) keeps its #FFD23F flower.
 */
const colours = (v: unknown, normal: unknown, path = ''): [path: string, colour: string][] =>
  typeof v === 'string'
    ? (COLOUR_FIELD.test(path) || v.startsWith('#')) && v !== normal ? [[path, v]] : []
    : Object.entries(v ?? {}).flatMap(([k, x]) => colours(x, (normal as Record<string, unknown> | null | undefined)?.[k], path ? `${path}.${k}` : k));
const ownColours = (t: Theme) => colours(t, normalTheme());
/** AC-FE-02, R-019; a colour that is not #RRGGBB cannot be measured, so it fails too. */
const yellowFaults = (t: Theme): string[] => ownColours(t).filter(([, c]) => !/^#[0-9a-f]{6}$/i.test(c) || deltaE2000(c, '#FFD23F') < 10).map(([path, c]) => `${path} ${c}`);

describe('colours of every theme (AC-FE-02)', () => {
  const others = THEMES.filter((t) => t !== normalTheme());

  it('AC-FE-02: no colour of its own within CIEDE2000 10 of #FFD23F, for every theme but Normal', () => {
    expect(others.length).toBe(THEMES.length - 1);
    for (const t of others) {
      expect(ownColours(t).length, `${t.id}: colours read`).toBeGreaterThan(0);
      expect(yellowFaults(t), t.id).toEqual([]);
    }
  });

  it('AC-FE-02: planted faults: a yellow track, a yellow scene edge, plaque and sky, a colour in another form', () => {
    expect(yellowFaults({ ...ny, colors: { ...ny.colors, road: '#FFD23F' } })).toEqual(['colors.road #FFD23F']);
    expect(yellowFaults({ ...ny, scenes: [{ ...ny.scenes[0]!, edge: ['#FBCB3A', '#2F172C'] }] })).toEqual(['scenes.0.edge.0 #FBCB3A']);
    expect(yellowFaults({ ...ny, stands: [{ id: 'x', plaque: '#FFD23F' }] })).toEqual(['stands.0.plaque #FFD23F']);
    const [s1, ...rest] = ny.palettes;
    expect(yellowFaults({ ...ny, palettes: [{ ...s1, sky: ['#FFD23F', s1.sky[1], s1.sky[2]] }, ...rest] as unknown as Theme['palettes'] })).toEqual(['palettes.0.sky.0 #FFD23F']);
    for (const c of ['#FD3', 'rgb(255, 210, 63)', 'gold', 'FFD23F', ' #FFD23F', '']) {
      expect(yellowFaults({ ...ny, colors: { ...ny.colors, road: c } }), c).toEqual([`colors.road ${c}`]);
      expect(yellowFaults({ ...ny, stands: [{ id: 'x', plaque: c }] }), c).toEqual([`stands.0.plaque ${c}`]);
    }
    for (const [field, t] of Object.entries({
      ornament: { ...ny, ornament: { ...ny.ornament!, gold: 'gold' } },
      suite: { ...ny, suite: { ...ny.suite!, night: 'gold' } },
      decorColors: { ...themeById('christmas')!, decorColors: { ...themeById('christmas')!.decorColors!, lights: ['gold'] } },
      palettes: { ...ny, palettes: [{ ...s1, fence: 'gold' }, ...rest] as unknown as Theme['palettes'] },
      scenes: { ...ny, scenes: [{ ...ny.scenes[0]!, edge: ['gold', '#2F172C'] as const }] },
    } satisfies Record<string, Theme>)) expect(yellowFaults(t), field).toEqual([expect.stringMatching(new RegExp(`^${field}\\..* gold$`))]);
  });
});

/** Drawn with the suite's colours (AC-FE-03). */
const NEEDS_SUITE = ['screenBackground', 'screenFireworks', 'finale', 'tetProps', 'petalsMore', 'skyTint'] as const satisfies readonly PartKey[];
/** The scenes backdrop.ts has places for (Q-02). */
const MOVING = ['street', 'porch', 'river'];
/** Drawn with `decorColors` alone (scenery-draw.ts); the screens' décor is drawn with those or with the suite (dress.ts). */
const NEEDS_DECOR_COLOURS = ['sleigh', 'eveSky', 'props'] as const satisfies readonly PartKey[];
const SCREEN_DECOR = ['setupDecor', 'podiumDecor', 'resultsDecor'] as const satisfies readonly PartKey[];
/** The list or text a switch shows. */
const NEEDS_DATA = [['victoryStand', 'stands'], ['screenBackground', 'scenes'], ['screenFireworks', 'scenes'], ['greeting', 'greeting'], ['wording', 'wording']] as const satisfies readonly (readonly [PartKey, keyof Theme])[];
const LANDSCAPE = Object.keys(ny.decor) as (keyof Theme['decor'])[];
const needFaults = (t: Theme, all: readonly Theme[]): string[] => [
  ...NEEDS_SUITE.filter((k) => t.parts[k] && !t.suite).map((k) => `${k}: no suite`),
  ...PART_KEYS.filter((k) => t.parts[k] && !t.ornament).map((k) => `${k}: no ornament`),
  ...[...LANDSCAPE.filter((k) => t.decor[k]), ...NEEDS_DECOR_COLOURS.filter((k) => t.parts[k])].filter(() => !t.decorColors).map((k) => `${k}: no decorColors`),
  ...SCREEN_DECOR.filter((k) => t.parts[k] && !t.decorColors && !t.suite).map((k) => `${k}: no decorColors or suite`),
  ...NEEDS_DATA.filter(([k, field]) => t.parts[k] && !(Array.isArray(t[field]) ? t[field].length : t[field])).map(([k, field]) => `${k}: no ${field}`),
  // sky-show.ts draws the suite's pieces with the ornament's gold
  ...(t.suite && !t.ornament ? ['suite: no ornament'] : []),
  ...(t.parts.sceneMotion ? t.scenes.filter((x) => !MOVING.includes(x.id)).map((x) => `sceneMotion: ${x.id} cannot move`) : []),
  ...(['en', 'vi'] as const).flatMap((l) => all.filter((o) => o.id !== t.id && t.sceneryNotice && o.sceneryNotice?.[l] === t.sceneryNotice[l]).map((o) => `sceneryNotice.${l}: ${o.id}'s words`)),
];

describe('what a switch or scene needs (AC-FE-03)', () => {
  it('AC-FE-03: no theme has a switch or scene on that lacks what it needs', () => {
    expect(THEMES.length).toBeGreaterThanOrEqual(3);
    for (const t of THEMES) expect(needFaults(t, THEMES), t.id).toEqual([]);
  });

  it('AC-FE-03 (Q-02): the scenes that can move are those with places in backdrop.ts', () => {
    const places = [...backdropSource.matchAll(/^const (?:HUNG|AFLOAT|PETALS)\b.*= \{\n([\s\S]*?)^\};/gm)];
    expect(places).toHaveLength(3);
    const ids = places.flatMap((m) => [...m[1]!.matchAll(/^ {2}(\w+):/gm)].map((x) => x[1]!));
    expect([...new Set(ids)].sort()).toEqual([...MOVING].sort());
  });

  const plain: Theme = { ...withParts(ny, Object.fromEntries(Object.keys(ny.parts).map((k) => [k, false]))), id: 'made-up', suite: null, ornament: null, sceneryNotice: null };
  it('AC-FE-03: the made-up entry with nothing on has no fault', () => {
    expect(needFaults(plain, THEMES)).toEqual([]);
  });
  it.each(NEEDS_SUITE)('AC-FE-03: planted fault: %s without a suite', (k) => {
    expect(needFaults(withParts(plain, { [k]: true }), THEMES)).toEqual([`${k}: no suite`]);
  });
  it.each(PART_KEYS)('AC-FE-03: planted fault: %s without ornaments', (k) => {
    expect(needFaults(withParts(plain, { [k]: true }), THEMES)).toEqual([`${k}: no ornament`]);
  });
  it.each([...LANDSCAPE, ...NEEDS_DECOR_COLOURS])('AC-FE-03: planted fault: %s without decorColors', (k) => {
    const t: Theme = k in plain.decor ? { ...plain, decor: { ...plain.decor, [k]: true } } : withParts(plain, { [k]: true });
    expect(needFaults(t, THEMES)).toEqual([`${k}: no decorColors`]);
    expect(needFaults({ ...t, decorColors: themeById('christmas')!.decorColors }, THEMES)).toEqual([]);
  });
  it.each(SCREEN_DECOR)('AC-FE-03: planted fault: %s with neither decorColors nor a suite', (k) => {
    expect(needFaults(withParts(plain, { [k]: true }), THEMES)).toEqual([`${k}: no decorColors or suite`]);
    expect(needFaults(withParts({ ...plain, suite: ny.suite, ornament: ny.ornament }, { [k]: true }), THEMES)).toEqual([]);
  });
  it.each(NEEDS_DATA)('AC-FE-03: planted fault: %s with empty %s', (k, field) => {
    const t = withParts({ ...plain, suite: ny.suite, ornament: ny.ornament }, { [k]: true });
    expect(needFaults(t, THEMES)).toEqual([]);
    expect(needFaults({ ...t, [field]: Array.isArray(t[field]) ? [] : null }, THEMES)).toEqual([`${k}: no ${field}`]);
  });
  it('AC-FE-03: planted faults: a suite without ornaments, a scene that cannot move, a notice in the words of another theme', () => {
    expect(needFaults({ ...plain, suite: ny.suite }, THEMES)).toEqual(['suite: no ornament']);
    const beach = { ...ny.scenes[0]!, id: 'beach' };
    expect(needFaults({ ...withParts(plain, { sceneMotion: true }), scenes: [ny.scenes[0]!, beach] }, THEMES)).toEqual(['sceneMotion: beach cannot move']);
    expect(needFaults({ ...plain, sceneryNotice: { en: ny.sceneryNotice!.en, vi: 'x' } }, THEMES)).toEqual(["sceneryNotice.en: newyear's words"]);
    expect(needFaults({ ...plain, sceneryNotice: { en: 'x', vi: ny.sceneryNotice!.vi } }, THEMES)).toEqual(["sceneryNotice.vi: newyear's words"]);
  });
});

/** A theme's folder: whether it holds a file, and a file's text. */
interface Folder {
  has(file: string): boolean;
  text(file: string): string;
}
const text = (p: string) => new TextDecoder().decode(readFileSync(p));
/** By the names on disk: this Mac finds `Porch.webp` when asked for `porch.webp`, the web server does not. */
const filesIn = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isFile() ? [d.name] : filesIn(`${dir}/${d.name}`).map((f) => `${d.name}/${f}`)));
const placed = (t: Theme): Folder => {
  const files = new Set(filesIn(`public/${t.folder}`));
  return { has: (f) => files.has(f), text: (f) => text(`public/${t.folder}/${f}`) };
};

/** themes.ts: `art/themes/<id>` for all but Normal. Two entries with one id would share its records. */
const placeFaults = (all: readonly Theme[]): string[] => [
  ...all.filter((t) => t !== normalTheme() && t.folder !== `art/themes/${t.id}`).map((t) => `${t.id}: folder ${t.folder}`),
  ...all.filter((t, i) => all.findIndex((o) => o.id === t.id) !== i).map((t) => `${t.id}: listed twice`),
];
/** Drawn over painted scenery only (arena.ts, partsFor); each other setting falls back to s1 (FR-267). */
const NEEDS_S1 = ['crowd', 'lanterns', 'branches', 'awnings', 'sunClouds', 'fireworks', 'skyTint', 'nightRace', 'fireworksAll', 'skyPass', 'tetProps'] as const satisfies readonly PartKey[];
const paintedFaults = (t: Theme, folder: Folder): string[] => {
  const s1 = folder.has('bg/index.json') && (JSON.parse(folder.text('bg/index.json')) as string[]).includes('s1');
  return s1 ? [] : NEEDS_S1.filter((k) => t.parts[k]).map((k) => `${k}: no painted s1`);
};

/** Every file the game asks for under a theme (AC-FE-04), with those its own lists name. Normal's folder has no lists. */
function askedFiles(t: Theme, folder: Folder): string[] {
  const list = (f: string): string[] => (folder.has(f) ? (JSON.parse(folder.text(f)) as string[]) : []);
  const sheets = (f: string): string[] => (folder.has(f) ? Object.values(JSON.parse(folder.text(f)) as Record<string, string[]>).flat() : []);
  const decor = t.suite && !t.decorColors && (t.parts.setupDecor || t.parts.podiumDecor || t.parts.resultsDecor);
  return [
    ...(t === normalTheme() ? [] : ['index.json', ...list('index.json').flatMap((id) => ['idle', 'run', 'victory', 'defeat'].map((a) => `${id}/${a}.webp`))]),
    ...(t.ornament
      ? [
          ...['bg/index.json', 'anim/parts.json', 'celebrate.json'],
          ...list('bg/index.json').flatMap((s) => ['anchors.json', ...(LAYER_FILES[s as SettingKey] ?? []).map((l) => `${l}.webp`)].map((f) => `bg/${s}/${f}`)),
          ...sheets('anim/parts.json').map((f) => `anim/${f}`),
          ...list('celebrate.json').map((id) => `${id}/celebrate.webp`),
        ]
      : []),
    ...(t.ornament && t.suite ? ['stalls', 'decor', 'near', 'drum'].map((f) => `props/${f}.webp`) : []),
    ...(t.parts.screenBackground ? ['bg/screens/parts.webp', 'bg/screens/stalls.webp', ...t.scenes.flatMap((x) => [`bg/screens/${x.id}-wide.webp`, `bg/screens/${x.id}-tall.webp`])] : []),
    ...(decor ? ['ui/setup.webp', 'ui/screens.webp', 'bg/screens/stalls.webp'] : []),
    ...(t.parts.victoryStand ? t.stands.map((x) => `stands/${x.id}.webp`) : []),
  ].filter((f, i, a) => a.indexOf(f) === i);
}
const missing = (t: Theme, folder: Folder) => askedFiles(t, folder).filter((f) => !folder.has(f));

describe("a theme's folder holds every file the game asks for (AC-FE-04)", () => {
  it('AC-FE-04: nothing is missing for any theme in the list', () => {
    for (const t of THEMES) {
      const folder = placed(t);
      expect(askedFiles(t, folder).length, `${t.id}: files asked for`).toBeGreaterThan(0);
      expect(missing(t, folder), t.id).toEqual([]);
      expect(paintedFaults(t, folder), t.id).toEqual([]);
    }
  });

  it("AC-FE-04: every theme has its own folder and its own id; planted faults: New Year's folder left in a copy, a second newyear", () => {
    expect(placeFaults(THEMES)).toEqual([]);
    expect(placeFaults([...THEMES, { ...ny, id: 'mid' }])).toEqual(['mid: folder art/themes/newyear']);
    expect(placeFaults([...THEMES, { ...ny, id: 'mid', folder: 'art/sprites' }])).toEqual(['mid: folder art/sprites']);
    expect(placeFaults([...THEMES, { ...ny }])).toEqual(['newyear: listed twice']);
  });

  /** A made-up folder that holds what its lists name and all the entry asks for, less `gone`. */
  const LISTS: Record<string, string> = { 'index.json': '["V001"]', 'celebrate.json': '["V001"]', 'bg/index.json': '["s1"]', 'anim/parts.json': '{"sun":["sun.webp"]}' };
  const folder = (gone?: string): Folder => ({ has: (f) => f !== gone, text: (f) => LISTS[f]! });
  const ALWAYS = ['index.json', ...['idle', 'run', 'victory', 'defeat'].map((a) => `V001/${a}.webp`)];
  const ORNAMENT = ['bg/index.json', 'anim/parts.json', 'celebrate.json', ...['anchors.json', 'far-sky.webp', 'far-roofs.webp', 'mid.webp', 'fence.webp', 'near.webp'].map((f) => `bg/s1/${f}`), 'anim/sun.webp', 'V001/celebrate.webp'];
  const PROPS = ['props/stalls.webp', 'props/decor.webp', 'props/near.webp', 'props/drum.webp'];
  const SCREENS = ['bg/screens/parts.webp', 'bg/screens/stalls.webp', ...['street', 'porch', 'river'].flatMap((x) => [`bg/screens/${x}-wide.webp`, `bg/screens/${x}-tall.webp`])];
  const DECOR = ['ui/setup.webp', 'ui/screens.webp', 'bg/screens/stalls.webp'];
  const STANDS = ['stands/lacquer.webp', 'stands/banhchung.webp', 'stands/dinh.webp'];
  const off = withParts({ ...ny, id: 'made-up', folder: 'art/themes/made-up', ornament: null, suite: null }, { screenBackground: false, setupDecor: false, podiumDecor: false, resultsDecor: false, victoryStand: false });

  it.each(NEEDS_S1)('AC-FE-04: planted fault: %s while bg/index.json lists no s1, or is not there', (k) => {
    const t = withParts(ny, { ...Object.fromEntries(Object.keys(ny.parts).map((x) => [x, false])), [k]: true });
    expect(paintedFaults(t, folder())).toEqual([]);
    expect(paintedFaults(t, { ...folder(), text: () => '["s2"]' })).toEqual([`${k}: no painted s1`]);
    expect(paintedFaults(t, folder('bg/index.json'))).toEqual([`${k}: no painted s1`]);
  });
  it('AC-FE-04: the smallest theme is legal: an index.json with no role, no picture and every switch off', () => {
    const t = { ...withParts(ny, Object.fromEntries(Object.keys(ny.parts).map((k) => [k, false]))), id: 'small', folder: 'art/themes/small', ornament: null, suite: null, sceneryNotice: null, greeting: null, wording: null, scenes: [], stands: [] };
    const small: Folder = { has: (f) => f === 'index.json', text: () => '[]' };
    expect([...missing(t, small), ...paintedFaults(t, small), ...needFaults(t, THEMES), ...placeFaults([...THEMES, t])]).toEqual([]);
  });

  it.each<[string, Theme, string[]]>([
    ['always', off, ALWAYS],
    ['ornament', { ...off, ornament: ny.ornament }, [...ALWAYS, ...ORNAMENT]],
    ['ornament and suite', { ...off, ornament: ny.ornament, suite: ny.suite }, [...ALWAYS, ...ORNAMENT, ...PROPS]],
    ['screenBackground', withParts(off, { screenBackground: true }), [...ALWAYS, ...SCREENS]],
    ['drawn décor', withParts({ ...off, suite: ny.suite }, { resultsDecor: true }), [...ALWAYS, ...DECOR]],
    ['victoryStand', withParts(off, { victoryStand: true }), [...ALWAYS, ...STANDS]],
  ])('AC-FE-04: with %s exactly these files are asked for, and each one planted missing fails and is named', (_what, t, files) => {
    expect(askedFiles(t, folder()).sort()).toEqual([...files].sort());
    expect(missing(t, folder())).toEqual([]);
    for (const f of files) expect(missing(t, folder(f)), f).toEqual([f]);
  });
});

/** Their approvals are in earlier records, which themes.test.ts checks. */
const BEFORE = ['normal', 'christmas', 'newyear'];
/**
 * AC-FE-05, R-007: every part, landscape part and stand that is on has one row in the theme's parts-gate.md (A-01: `| Part |
 * Switch | Status | Quote |`, a stand as `<theme>/<stand>`), approved in words that handoff.md holds between double quotes.
 */
function gateFaults(t: Theme, record: string | null, handoff: string): string[] {
  if (BEFORE.includes(t.id)) return [];
  if (record === null) return [`art/themes/${t.id}/parts-gate.md: missing`];
  const rows = record.split('\n').filter((l) => l.startsWith('|')).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
  const on = [...Object.entries({ ...t.parts, ...t.decor }).filter(([, v]) => v).map(([k]) => k), ...(t.parts.victoryStand ? t.stands.map((x) => `${t.id}/${x.id}`) : [])];
  return on.flatMap((key) => {
    const own = rows.filter((r) => r[1] === key);
    const [, , status, quote] = own[0] ?? [];
    if (own.length !== 1 || status !== 'approved') return [`${key}: no approved row`];
    return quote && handoff.includes(`"${quote}"`) ? [] : [`${key}: words not in handoff.md`];
  });
}
declare const process: { env: Record<string, string | undefined> };
/** handoff.md where Virgo's gates are recorded, found as themes.test.ts finds it: HANDOFF, else the main checkout's, else this one's. */
function handoffText(): string {
  const rel = 'docs/discovery/werewolf-chase/handoff.md';
  let main: string | undefined;
  try {
    main = /^gitdir:\s*(.+?)\/\.git\/worktrees\//m.exec(text('.git'))?.[1];
  } catch {
    // the main checkout: .git is a directory
  }
  return text(process.env.HANDOFF ?? (main && existsSync(`${main}/${rel}`) ? `${main}/${rel}` : rel));
}

describe('approval of the parts of a new theme (AC-FE-05)', () => {
  it('AC-FE-05: every theme but the first three has its parts-gate.md, and nothing on without approval', () => {
    for (const id of BEFORE) expect(themeById(id), id).toBeDefined();
    const handoff = handoffText();
    expect(handoff.length).toBeGreaterThan(1000);
    for (const t of THEMES) {
      const file = `art/themes/${t.id}/parts-gate.md`;
      expect(gateFaults(t, existsSync(file) ? text(file) : null, handoff), t.id).toEqual([]);
    }
  });

  const off = Object.fromEntries(Object.keys(ny.parts).map((k) => [k, false]));
  const made: Theme = { ...withParts(ny, { ...off, lanterns: true, victoryStand: true }), id: 'made-up', decor: { ...ny.decor, snow: true }, stands: [{ id: 'boat', plaque: '#3A0F1C' }] };
  const row = (key: string, status = 'approved', quote = 'All good') => `| A name | ${key} | ${status} | ${quote} |`;
  const KEYS = ['lanterns', 'victoryStand', 'snow', 'made-up/boat'];
  const record = (rows: string[]) => ['| Part | Switch | Status | Quote |', '|---|---|---|---|', ...rows].join('\n');
  const said = '### Made-up theme gate (Virgo)\n\n"All good"\n';
  const all = KEYS.map((k) => row(k));

  it('AC-FE-05: made-up records: all approved passes; no file fails, and so does each part or stand left out, not approved, pending, listed twice or without his words', () => {
    expect(gateFaults(made, record(all), said)).toEqual([]);
    expect(gateFaults(made, null, said)).toEqual(['art/themes/made-up/parts-gate.md: missing']);
    for (const [i, k] of KEYS.entries()) {
      const instead = (...rows: string[]) => gateFaults(made, record([...all.slice(0, i), ...rows, ...all.slice(i + 1)]), said);
      expect(instead(), k).toEqual([`${k}: no approved row`]);
      expect(instead(row(k, 'not approved', '')), k).toEqual([`${k}: no approved row`]);
      expect(instead(row(k, 'pending', '')), k).toEqual([`${k}: no approved row`]);
      expect(instead(row(k), row(k, 'not approved', '')), k).toEqual([`${k}: no approved row`]);
      expect(instead(row(k, 'approved', '')), k).toEqual([`${k}: words not in handoff.md`]);
      expect(instead(row(k, 'approved', 'All fine')), k).toEqual([`${k}: words not in handoff.md`]);
    }
  });

  it('AC-FE-05: a part that is off needs no row', () => {
    expect(gateFaults(withParts({ ...made, decor: ny.decor }, { lanterns: false, victoryStand: false }), record([]), said)).toEqual([]);
  });
});
