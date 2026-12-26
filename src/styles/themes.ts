// The theme list (WI-20261222-01 FR-172, FR-186, NFR-80): every theme the setup picker offers, as data. A theme that
// reuses the existing decorations needs only a new entry here and its art folder; a new decoration kind needs new code.
// The only file in src/ (tests aside) that names a theme other than Normal (AC-FE-01 c; WI-20261223-02 AC-FE-02).
import { SCENE, SCENERY_COLORS, type SceneryColors, type SettingPalette } from './scene';

/** The landscape parts a theme may switch on (FR-186); each falls back to Normal alone (FR-187, AC-FE-15). */
export interface DecorSwitches {
  snowCaps: boolean;
  stars: boolean;
  trees: boolean;
  lights: boolean;
  arch: boolean;
  snow: boolean;
}

/** The decorations' own colours: caps and flakes, stars, trees, string lights and the arch's garland, wreath and bow. */
export interface DecorColors {
  snow: string;
  star: string;
  tree: string;
  trunk: string;
  lights: readonly string[];
  garland: string;
  bow: string;
  /** WI-20261223-01 (design spec Tokens): the moon and its craters, the bright star, lit windows. */
  moon: string;
  moonShade: string;
  brightStar: string;
  window: string;
  /** The sleigh group: body, runners and bells (brass), Santa's suit, trim, face and sack, the reindeer. */
  sleigh: string;
  brass: string;
  santa: string;
  trim: string;
  face: string;
  sack: string;
  reindeer: string;
  antler: string;
  harness: string;
  /** Track banners: the green board (and greeting chip plate), its gold edge and posts. */
  banner: string;
  bannerEdge: string;
  post: string;
  /** Props: snowman nose and eyes, present boxes, candy-cane and ornament colours. */
  carrot: string;
  coal: string;
  presents: readonly string[];
  cane: string;
  ornament: string;
}

/**
 * WI-20261223-02 FR-270 to FR-279, FR-285: the Tết market's animation switches (design spec "Animations"). False in
 * Normal and Christmas; joined to version 13's `parts` (T-FE-12).
 */
export interface ThemeParts {
  crowd: boolean;
  lanterns: boolean;
  petals: boolean;
  sparkles: boolean;
  branches: boolean;
  awnings: boolean;
  sunClouds: boolean;
  lionDance: boolean;
  uiIn: boolean;
  finishBurst: boolean;
  fireworks: boolean;
}
export const PART_KEYS = ['crowd', 'lanterns', 'petals', 'sparkles', 'branches', 'awnings', 'sunClouds', 'lionDance', 'uiIn', 'finishBurst', 'fireworks'] as const satisfies readonly (keyof ThemeParts)[];

/** WI-20261223-02 design spec "Tokens": the UI ornaments, petals, lì xì, fireworks and dusk colours. */
export interface Ornament {
  gold: string;
  goldDark: string;
  peach: string;
  red: string;
  ivory: string;
  outline: string;
  /** FR-224: the greeting chips' plate and the track banners' board (design token ny.chip). */
  chip: string;
  /** Gold, crimson, jade, silver (A-763). */
  burst: readonly [string, string, string, string];
  /** The tint over the last setting's far sky, 35% to 8% (A-764): rose, so the sunlit clouds stay warm. */
  dusk: string;
}

/** WI-20261223-01 FR-204: the 8 parts, each switched on or off alone in the theme entry. */
export interface PartSwitches {
  sleigh: boolean;
  eveSky: boolean;
  greeting: boolean;
  props: boolean;
  setupDecor: boolean;
  podiumDecor: boolean;
  resultsDecor: boolean;
  wording: boolean;
}

/**
 * WI-20261224-01 FR-346: the new switches; with `setupDecor`, `podiumDecor`, `resultsDecor` and `wording` above they are
 * the 16 of that item (SUITE_KEYS). Read them through `suiteOn`, which knows which switch needs which.
 */
export interface SuiteParts {
  skyTint: boolean;
  nightRace: boolean;
  fireworksAll: boolean;
  finale: boolean;
  screenFireworks: boolean;
  skyPass: boolean;
  tetProps: boolean;
  petalsMore: boolean;
  screenBackground: boolean;
  /** The only one that Normal and Christmas have on. */
  victoryStand: boolean;
  glassPanels: boolean;
  sceneMotion: boolean;
}
export type PartKey = keyof (PartSwitches & ThemeParts & SuiteParts);
const NEW_KEYS = ['skyTint', 'nightRace', 'fireworksAll', 'finale', 'screenFireworks', 'skyPass', 'tetProps', 'petalsMore', 'screenBackground', 'victoryStand', 'glassPanels', 'sceneMotion'] as const satisfies readonly (keyof SuiteParts)[];
export const SUITE_KEYS = [...NEW_KEYS, 'setupDecor', 'podiumDecor', 'resultsDecor', 'wording'] as const satisfies readonly PartKey[];

/** One looping firework of a screen, stage px; `at`: its start in the 2.4 s loop, in seconds. Its colours go by its index. */
export interface ScreenBurst {
  x: number;
  y: number;
  r: number;
  at: number;
}
/** WI-20261224-01 FR-412: one picture behind Rules, Podium, Results and Cancelled: `<folder>/bg/screens/<id>-wide.webp` and `-tall.webp`. */
export interface ScreenScene {
  id: string;
  /** Fills the screen beyond the picture, above and below its middle. */
  edge: readonly [top: string, bottom: string];
  podium: readonly ScreenBurst[];
  results: readonly ScreenBurst[];
}
/** WI-20261224-01 FR-413: one victory stand: `<folder>/stands/<id>.webp`. */
export interface VictoryStand {
  id: string;
  /** The plaque behind the text of second and third. */
  plaque: string;
  /** The podium's fireworks with this stand, by scene id, where its roof or beam hides some of the scene's own. */
  bursts?: Readonly<Record<string, readonly ScreenBurst[]>>;
}
/** WI-20261224-01 design spec "Tokens": what code draws in the race and on the screens; each CIEDE2000 10 or more from #FFD23F. */
export interface SuiteColors {
  night: string;
  /** The rim of tags, chips, marker posts and the ring while Night race is on. */
  nightRim: string;
  /** Colour 1 and 2 of a burst, by its index mod 3. */
  bursts: readonly (readonly [string, string])[];
  burstCore: string;
  lanternGlow: string;
  /** Light, base, shade and centre. */
  mai: readonly [string, string, string, string];
  dao: readonly [string, string, string, string];
  /** Cakes: leaf, light, dark, string and outline. */
  cake: readonly [string, string, string, string, string];
  /** Lì xì and cloth: red, light and dark; their gold is the ornament's. */
  cloth: readonly [string, string, string];
}

/** FR-201, Q-132: exactly these keys may be reworded by a theme; a missing key in either language fails typecheck. */
export type WordKey = 'setup_title' | 'deal' | 'podium' | 'race_again' | 'new_race';
export type Wording = Record<'en' | 'vi', Record<WordKey, string>>;

export interface Theme {
  id: string;
  label: { en: string; vi: string };
  /** Under the site base: `art/sprites` for Normal (FR-172), `art/themes/<id>` otherwise. */
  folder: string;
  /**
   * WI-20261223-02 FR-211, A-705 (replaces the single default flag): the calendar windows in which this theme is the default, as
   * MM-DD bounds, both inclusive; `to: 'tet'` ends on a season row's `tetEnd` (Rằm tháng Giêng), or on 01-01 when no
   * row covers that season (FR-212).
   */
  windows: readonly { from: string; to: string }[];
  /** S1 to S5. */
  palettes: readonly [SettingPalette, SettingPalette, SettingPalette, SettingPalette, SettingPalette];
  colors: SceneryColors;
  decor: DecorSwitches;
  /** Null when the theme has no decoration (Normal). */
  decorColors: DecorColors | null;
  /** FR-188: a 1 px #C9C3EE rim on tags, chips and mark plates. */
  tagRim: boolean;
  /** WI-20261223-01 FR-204 (8 parts, every one off for Normal) and WI-20261223-02's animation switches (all false outside New Year). */
  parts: PartSwitches & ThemeParts & SuiteParts;
  /** Q-133: shown in the interface language; null when the theme has none. */
  greeting: { en: string; vi: string } | null;
  wording: Wording | null;
  /**
   * FR-283, A-805: the cut step applied, 0 to 11; steps 6 to 11 only with Virgo's quoted approval (AC-FE-20). Step 12 (far
   * and mid scrolled as one) is not built, so an entry must not name it.
   */
  cutStep: number;
  /** FR-268, A-744: the five settings' header names; null keeps the shipped names. */
  locNames: { en: readonly string[]; vi: readonly string[] } | null;
  /** A-796: set by the shell as CSS variables; null under a theme with no ornaments (Normal, Christmas). */
  ornament: Ornament | null;
  /** FR-284, R-026: Setup's line when some of the theme's image scenery fails to load; null for a theme with none. */
  sceneryNotice: { en: string; vi: string } | null;
  /**
   * WI-20261224-01 §4a: the race cut step applied, 0 to 7, each with those before it: 1 props to 6 per 1,920 px, 2 petals
   * back to 120, 3 sky passes off, 4 race fireworks to 1 burst, 5 finale to 4 bursts, 6 race fireworks off, 7 props off.
   */
  suiteCut: number;
  /** §4a: the cut step of the four background screens, 0 to 2: 1 moving parts halved, 2 off. */
  screenCut: number;
  /** FR-412: one is picked at random for each race; empty: plain dark blue. */
  scenes: readonly ScreenScene[];
  /** FR-413: one is picked at random for each race; empty: today's blocks. */
  stands: readonly VictoryStand[];
  /** Null for a theme without the race and screen suite. */
  suite: SuiteColors | null;
}

export const NORMAL_FOLDER = 'art/sprites';
const V13_OFF: PartSwitches = { sleigh: false, eveSky: false, greeting: false, props: false, setupDecor: false, podiumDecor: false, resultsDecor: false, wording: false };
const OFF: DecorSwitches = { snowCaps: false, stars: false, trees: false, lights: false, arch: false, snow: false };
const PARTS_OFF = { ...V13_OFF, ...(Object.fromEntries([...PART_KEYS, ...NEW_KEYS].map((k) => [k, false])) as unknown as ThemeParts & SuiteParts) };
const NONE = { parts: PARTS_OFF, greeting: null, wording: null, cutStep: 0, locNames: null, ornament: null, sceneryNotice: null, suiteCut: 0, screenCut: 0, scenes: [], stands: [], suite: null } as const;
const NORMAL: Theme = {
  id: 'normal',
  label: { en: 'Normal', vi: 'Thường' },
  folder: NORMAL_FOLDER,
  windows: [],
  palettes: [SCENE.s1, SCENE.s2, SCENE.s3, SCENE.s4, SCENE.s5],
  colors: SCENERY_COLORS,
  decor: OFF,
  decorColors: null,
  tagRim: false,
  ...NONE,
  parts: { ...NONE.parts, victoryStand: true },
  stands: [{ id: 'plain', plaque: '#1A1346' }],
};

/** Snowy settings under a night sky (FR-182, FR-183; every sky band at luminance ≤ 0.05, A-567); no #FFD23F (R-019). */
const CHRISTMAS: Theme = {
  id: 'christmas',
  label: { en: 'Christmas', vi: 'Giáng Sinh' },
  folder: 'art/themes/christmas',
  windows: [{ from: '12-01', to: '12-26' }],
  palettes: [
    { sky: ['#0A0F2C', '#101838', '#172045'], far: ['#4A5578', '#38425F'], ground: ['#DCE4F0', '#DCE4F0'], props: ['#B9A58C', '#6E2E2E', '#A83A34', '#EDE8E0', '#5E3A38', '#1E4A32', '#4A3222'], fence: '#5E3E2C' },
    { sky: ['#0B1230', '#111A3C', '#18234A'], far: ['#566488', '#424F70'], ground: ['#E2E9F3', '#D2DCEA'], props: ['#B4C0D4', '#2E4E6E', '#5A3A26', '#4A3A2A', '#1E4A32'], fence: '#5E4A30' },
    { sky: ['#0A1232', '#0F1A40', '#16234E'], far: ['#5C6A8A', '#465473'], ground: ['#D6E0EE', '#E4EAF4'], props: ['#2A4A70', '#8FB8D6', '#1E4A32', '#4A3222'], fence: '#5A3A2A' },
    { sky: ['#0C1428', '#121C34', '#182440'], far: ['#4E6070', '#3C4C5C'], ground: ['#D8E2EC', '#C8D6E2'], props: ['#1E3A1A', '#24502C'], fence: '#4E5A30' },
    { sky: ['#160C2C', '#1E1238', '#281A44'], far: ['#5A3A50', '#48304A'], ground: ['#D8D0DC', '#D8D0DC'], props: ['#3A261C', '#D94A3A', '#F29A3A'], fence: '#5A3A2A' },
  ],
  colors: { treeDark: '#1E4A32', tree: '#24563A', flower: '#E8404A', fence: '#5E3E2C', field: '#E6ECF4', road: '#AEB8C8', roadDark: '#9EA9BB', speck: '#8693A8', laneLine: '#E4EAF2' },
  decor: { snowCaps: true, stars: true, trees: true, lights: true, arch: true, snow: true },
  decorColors: { snow: '#F4F8FF', star: '#F4F1E0', tree: '#1E5A36', trunk: '#4A3222', lights: ['#FF4A4A', '#4AD06A', '#4AA8FF', '#FFFFFF'], garland: '#1E5A36', bow: '#D93A3A',
    moon: '#F4EFD8', moonShade: '#D9D2B4', brightStar: '#FFF6D6', window: '#F2A54A',
    sleigh: '#B3262B', brass: '#C9A24A', santa: '#C42B2B', trim: '#F4F8FF', face: '#E8B89A', sack: '#5A3A26', reindeer: '#8A5A3C', antler: '#D8C3A0', harness: '#3A1E14',
    banner: '#1E5A36', bannerEdge: '#E8B04A', post: '#5E3A26',
    carrot: '#A8521A', coal: '#2A2233', presents: ['#C0392B', '#2E7D4F', '#3A5BA0'], cane: '#C42B2B', ornament: '#6FC0FF' },
  tagRim: true,
  ...NONE,
  // Kill switches (FR-204, ADR-012): the suite gate is closed and all 8 parts are approved (suite-gate.md); set one to
  // false, with its suite-gate.md row, to ship that part off
  parts: { ...NONE.parts, sleigh: true, eveSky: true, greeting: true, props: true, setupDecor: true, podiumDecor: true, resultsDecor: true, wording: true, victoryStand: true },
  stands: [{ id: 'porch', plaque: '#1C1548' }],
  greeting: { en: 'Merry Christmas', vi: 'Giáng Sinh an lành' },
  // Q-132 as polished by the design spec's wording table (A-585: word for word)
  wording: {
    en: { setup_title: 'Christmas race setup', deal: 'Deal the Christmas roles', podium: 'Christmas podium', race_again: 'Race again for Christmas', new_race: 'New Christmas race' },
    vi: { setup_title: 'Thiết lập cuộc đua Giáng Sinh', deal: 'Chia vai Giáng Sinh', podium: 'Bục trao giải Giáng Sinh', race_again: 'Đua lại mừng Giáng Sinh', new_race: 'Cuộc đua Giáng Sinh mới' },
  },
};

const at = (starts: readonly number[], places: readonly (readonly [x: number, y: number, r: number])[]): readonly ScreenBurst[] => places.map(([x, y, r], i) => ({ x, y, r, at: starts[i]! }));
/** WI-20261224-01 design spec "Fireworks": the podium's six and the results' three (also the places on plain dark blue: the first scene's). */
const SIX = [0, 1.2, 0.4, 1.6, 0.8, 2];
const RESULTS = at([0, 0.8, 1.6], [[440, 34, 28], [640, 34, 28], [840, 34, 28]]);
const ROOFED = at([0, 1.2], [[362, 62, 30], [918, 62, 30]]);
const SCENES: readonly ScreenScene[] = [
  { id: 'street', edge: ['#4A2566', '#2F172C'], results: RESULTS, podium: at(SIX, [[338, 104, 34], [420, 46, 34], [545, 62, 40], [735, 62, 40], [860, 46, 34], [942, 104, 34]]) },
  { id: 'porch', edge: ['#2E1720', '#3A1A26'], results: [], podium: at(SIX, [[150, 112, 38], [330, 106, 34], [545, 104, 24], [735, 104, 24], [948, 106, 34], [1130, 112, 38]]) },
  { id: 'river', edge: ['#0B1030', '#0A102A'], results: RESULTS, podium: at(SIX, [[150, 112, 38], [330, 100, 34], [545, 62, 40], [735, 62, 40], [948, 104, 34], [1130, 112, 38]]) },
];

/**
 * WI-20261223-02 FR-210, FR-280, FR-268, FR-282 (design spec revision 2, Chợ Tết): the scenery comes from image layers
 * (layers.ts); where a setting has none it falls back to Normal's scenery with this track (FR-267), so the palettes and
 * the other scenery colours are Normal's. Track `#C8704F` / `#C06A4A` (A-741), every colour ΔE ≥ 10 from #FFD23F.
 * The switches and `cutStep` equal `background-gate.md` (AC-FE-02): before any gate, seven on, sparkles, branches and
 * awnings off (Q-180), fireworks on (FR-285).
 */
const NEW_YEAR: Theme = {
  id: 'newyear',
  label: { en: 'Happy New Year', vi: 'Chúc Mừng Năm Mới' },
  folder: 'art/themes/newyear',
  windows: [{ from: '12-27', to: 'tet' }],
  palettes: [SCENE.s1, SCENE.s2, SCENE.s3, SCENE.s4, SCENE.s5],
  colors: { ...SCENERY_COLORS, road: '#C8704F', roadDark: '#C06A4A', speck: '#B5603F', laneLine: '#FFF2D5' },
  decor: OFF,
  decorColors: null,
  tagRim: true,
  // WI-20261224-01: the last 16 are that item's kill switches; set one to false, with its suite-gate.md row, to ship that part off
  parts: { ...V13_OFF, greeting: true, crowd: true, lanterns: true, petals: true, sparkles: false, branches: false, awnings: false, sunClouds: true, lionDance: true, uiIn: true, finishBurst: true, fireworks: true,
    skyTint: true, nightRace: true, fireworksAll: true, finale: true, screenFireworks: true, skyPass: true, tetProps: true, petalsMore: true, screenBackground: true, victoryStand: true, glassPanels: true, sceneMotion: true,
    setupDecor: true, podiumDecor: true, resultsDecor: true, wording: true },
  greeting: { en: 'Happy New Year', vi: 'Chúc Mừng Năm Mới' },
  // WI-20261224-01 FR-334, design spec "Every label"
  wording: {
    en: { setup_title: 'Tết race setup', deal: 'Deal the Tết roles', podium: 'Tết podium', race_again: 'Race again for Tết', new_race: 'New Tết race' },
    vi: { setup_title: 'Thiết lập cuộc đua ngày Tết', deal: 'Chia vai ngày Tết', podium: 'Bục trao giải ngày Tết', race_again: 'Đua lại mừng Xuân', new_race: 'Cuộc đua mừng Xuân mới' },
  },
  cutStep: 0,
  locNames: {
    en: ['Tết market', 'Flower market', 'Riverside', 'Village fields', 'Lantern street'],
    vi: ['Chợ Tết', 'Chợ hoa', 'Bến sông', 'Làng quê', 'Phố đèn lồng'],
  },
  ornament: {
    gold: '#F4A93A', goldDark: '#E8902A', peach: '#FFADBD', red: '#E63946', ivory: '#FFF2D5', outline: '#603B32', chip: '#8E1F2A',
    burst: ['#EBA94A', '#C8323A', '#4FCB95', '#E6E9F5'],
    dusk: '#A02058',
  },
  sceneryNotice: {
    en: 'Some New Year scenery could not load: a simpler scene shows instead.',
    vi: 'Không tải được một phần cảnh Tết: cảnh đơn giản hơn sẽ hiện thay.',
  },
  suiteCut: 0,
  screenCut: 0,
  scenes: SCENES,
  stands: [
    { id: 'lacquer', plaque: '#3A0F1C', bursts: { porch: at([0, 1.2, 0.6, 1.8], [[150, 112, 38], [330, 106, 34], [948, 106, 34], [1130, 112, 38]]) } },
    { id: 'banhchung', plaque: '#5A1220' },
    { id: 'dinh', plaque: '#3A1420', bursts: { street: ROOFED, porch: ROOFED, river: ROOFED } },
  ],
  suite: {
    night: '#0E1A3A', nightRim: '#DDD9F6',
    bursts: [['#F4A93A', '#FFADBD'], ['#FFADBD', '#F4A93A'], ['#F6E3A8', '#F27A9A']], burstCore: '#FFF6DC',
    lanternGlow: '#FFB04A',
    // the design's mai base #F9B944 is CIEDE2000 8.6 from the signal yellow; this is the drawings' own
    mai: ['#FFF0B8', '#F9B240', '#E8902A', '#A83228'], dao: ['#FFE0E8', '#FFADBD', '#F27A9A', '#C22F5A'],
    cake: ['#3E8A46', '#6DB45A', '#27592F', '#F0E4B8', '#17301A'], cloth: ['#C8323A', '#E8564F', '#8E1F2A'],
  },
};

export const THEMES: readonly Theme[] = [NORMAL, CHRISTMAS, NEW_YEAR];

/** WI-20261224-01 FR-346: whether a part of the suite is on, with the switch it needs. */
export const suiteOn = (t: Theme, key: (typeof SUITE_KEYS)[number]): boolean =>
  t.parts[key] &&
  (key === 'nightRace' || key === 'fireworksAll' ? t.parts.skyTint : key === 'glassPanels' || key === 'sceneMotion' ? t.parts.screenBackground : true);

export const themeById = (id: string): Theme | undefined => THEMES.find((t) => t.id === id);
export const normalTheme = (): Theme => NORMAL;

/**
 * WI-20261223-02 FR-212 (changed): the last day of each listed New Year window, Rằm tháng Giêng (A-620); one per season.
 * A season with no row ends its window on 01-01. 2027-28 needs a new row (Flag cleanup).
 */
export const SEASONS: readonly { tetEnd: string }[] = [{ tetEnd: '2027-02-20' }];

/** WI-20261223-02 FAQ Q-04: every animation switch on (version 13's as the entry has them), for the harness page's `?force=1` only; a theme with no ornaments is returned as is. */
export const forcedOn = (t: Theme): Theme => (t.ornament ? { ...t, parts: { ...t.parts, ...Object.fromEntries(PART_KEYS.map((k) => [k, true])) }, cutStep: 0 } : t);

export interface Today {
  y: number;
  /** 1 to 12. */
  m: number;
  d: number;
}
const iso = (t: Today) => `${t.y}-${String(t.m).padStart(2, '0')}-${String(t.d).padStart(2, '0')}`;

/**
 * FR-211, FR-212, A-705: the default theme for a local calendar day; pure, the only rule. The first theme (in list
 * order) whose window holds the day, else Normal. A `tet` window runs from its MM-DD start in December of year Y to the
 * listed `tetEnd` in Y + 1, or to 01-01 when none is listed. The engine never sees it (BR-40).
 */
export function pickDefault(today: Today): Theme {
  const day = iso(today);
  const md = day.slice(5);
  // the season holding a January to March day began the December before
  const seasonYear = today.m >= 6 ? today.y : today.y - 1;
  const end = SEASONS.find((s) => s.tetEnd.startsWith(`${seasonYear + 1}-`))?.tetEnd ?? `${seasonYear + 1}-01-01`;
  const inWindow = ({ from, to }: { from: string; to: string }): boolean => {
    if (to !== 'tet') return from <= to ? from <= md && md <= to : md >= from || md <= to;
    return `${seasonYear}-${from}` <= day && day <= end;
  };
  return THEMES.find((t) => t.windows.some(inWindow)) ?? NORMAL;
}

/**
 * A-614: the debug `?parts=-<key>,…` query for e2e off-cases, read like `?seed=`: each listed part is switched off on a
 * copy of the theme. It can never switch a part on; anything else in the list is ignored (R-016: it writes nothing).
 */
export function withoutParts(theme: Theme, search: string): Theme {
  const off = (new URLSearchParams(search).get('parts') ?? '').split(',').map((s) => s.trim());
  const keys = off.filter((s) => s.startsWith('-')).map((s) => s.slice(1)).filter((k): k is PartKey => Object.hasOwn(theme.parts, k));
  if (keys.length === 0) return theme;
  return { ...theme, parts: { ...theme.parts, ...Object.fromEntries(keys.map((k) => [k, false])) } };
}
