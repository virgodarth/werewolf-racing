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
  /** WI-20261223-02 FR-228: the night parts' colours (design spec "Tokens", ny.*); absent when the theme has none. */
  night?: NightColors;
}

/**
 * WI-20261223-02 FR-227: the 14 night parts, each its own switch (A-704), plus `fireworksSparse` (cut step 1, FR-222) and
 * a provisional `greeting` for the arch dressing (A-672). A-713: on version 12's shape they sit here; T-FE-12 moves them
 * into version 13's `parts`.
 */
export interface NightParts {
  fireworks: boolean;
  lanterns: boolean;
  blossoms: boolean;
  goat: boolean;
  midnightClock: boolean;
  clocktower: boolean;
  marketStalls: boolean;
  mist: boolean;
  koiPond: boolean;
  pines: boolean;
  braziers: boolean;
  wishTree: boolean;
  mortarCrates: boolean;
  drumStage: boolean;
  /** Cut step 1: bursts on even cells only, at most 3 on screen. */
  fireworksSparse: boolean;
  /** Provisional until T-FE-12 ties the arch dressing to version 13's `greeting` (A-672). */
  greeting: boolean;
}

/** The night tokens of the design spec (direction A, Phố giao thừa). */
export interface NightColors {
  star: string;
  moon: string;
  moonShade: string;
  mist: string;
  crimson: string;
  crimsonDeep: string;
  gold: string;
  jade: string;
  jadeDeep: string;
  glow: string;
  dao: string;
  mai: string;
  bronze: string;
  wood: string;
  stone: string;
  paper: string;
  ink: string;
  goat: string;
  pond: string;
  frost: string;
  /** Gold, crimson, jade, silver (A-667); inner sparks are white. */
  burst: readonly [string, string, string, string];
  /** Greeting chips (version 13) and the screens' greeting line. */
  chip: string;
  greet: string;
}

export interface Theme {
  id: string;
  label: { en: string; vi: string };
  /** Under the site base: `art/sprites` for Normal (FR-172), `art/themes/<id>` otherwise. */
  folder: string;
  isDefault: boolean;
  /** S1 to S5. */
  palettes: readonly [SettingPalette, SettingPalette, SettingPalette, SettingPalette, SettingPalette];
  colors: SceneryColors;
  decor: DecorSwitches;
  /** Null when the theme has no decoration (Normal). */
  decorColors: DecorColors | null;
  /** FR-188: a 1 px #C9C3EE rim on tags, chips and mark plates. */
  tagRim: boolean;
  nightParts: NightParts;
}

export const NORMAL_FOLDER = 'art/sprites';
const OFF: DecorSwitches = { snowCaps: false, stars: false, trees: false, lights: false, arch: false, snow: false };
/** FR-227: the 14 parts; `fireworksSparse` and the provisional `greeting` are not among them. */
export const NIGHT_PART_KEYS = ['fireworks', 'lanterns', 'blossoms', 'goat', 'midnightClock', 'clocktower', 'marketStalls', 'mist', 'koiPond', 'pines', 'braziers', 'wishTree', 'mortarCrates', 'drumStage'] as const;
const NIGHT_OFF: NightParts = { ...(Object.fromEntries(NIGHT_PART_KEYS.map((k) => [k, false])) as Record<(typeof NIGHT_PART_KEYS)[number], boolean>), fireworksSparse: false, greeting: false };
/**
 * FR-222: the cut order, step 1 to 5. Step 1 turns `fireworksSparse` on; steps 2 to 5 turn their parts off. A step that
 * needs Virgo's approval is applied only after it (FAQ Q-17).
 */
export const CUT_STEPS: readonly (readonly (keyof NightParts)[])[] = [['fireworksSparse'], ['mist'], ['drumStage', 'mortarCrates', 'braziers', 'wishTree'], ['marketStalls', 'koiPond'], ['clocktower']];

const NORMAL: Theme = {
  id: 'normal',
  label: { en: 'Normal', vi: 'Thường' },
  folder: NORMAL_FOLDER,
  isDefault: false,
  palettes: [SCENE.s1, SCENE.s2, SCENE.s3, SCENE.s4, SCENE.s5],
  colors: SCENERY_COLORS,
  decor: OFF,
  decorColors: null,
  tagRim: false,
  nightParts: NIGHT_OFF,
};

/** Snowy settings under a night sky (FR-182, FR-183; every sky band at luminance ≤ 0.05, A-567); no #FFD23F (R-019). */
const CHRISTMAS: Theme = {
  id: 'christmas',
  label: { en: 'Christmas', vi: 'Giáng Sinh' },
  folder: 'art/themes/christmas',
  isDefault: true,
  palettes: [
    { sky: ['#0A0F2C', '#101838', '#172045'], far: ['#4A5578', '#38425F'], ground: ['#DCE4F0', '#DCE4F0'], props: ['#B9A58C', '#6E2E2E', '#A83A34', '#EDE8E0', '#5E3A38', '#1E4A32', '#4A3222'], fence: '#5E3E2C' },
    { sky: ['#0B1230', '#111A3C', '#18234A'], far: ['#566488', '#424F70'], ground: ['#E2E9F3', '#D2DCEA'], props: ['#B4C0D4', '#2E4E6E', '#5A3A26', '#4A3A2A', '#1E4A32'], fence: '#5E4A30' },
    { sky: ['#0A1232', '#0F1A40', '#16234E'], far: ['#5C6A8A', '#465473'], ground: ['#D6E0EE', '#E4EAF4'], props: ['#2A4A70', '#8FB8D6', '#1E4A32', '#4A3222'], fence: '#5A3A2A' },
    { sky: ['#0C1428', '#121C34', '#182440'], far: ['#4E6070', '#3C4C5C'], ground: ['#D8E2EC', '#C8D6E2'], props: ['#1E3A1A', '#24502C'], fence: '#4E5A30' },
    { sky: ['#160C2C', '#1E1238', '#281A44'], far: ['#5A3A50', '#48304A'], ground: ['#D8D0DC', '#D8D0DC'], props: ['#3A261C', '#D94A3A', '#F29A3A'], fence: '#5A3A2A' },
  ],
  colors: { treeDark: '#1E4A32', tree: '#24563A', flower: '#E8404A', fence: '#5E3E2C', field: '#E6ECF4', road: '#AEB8C8', roadDark: '#9EA9BB', speck: '#8693A8', laneLine: '#E4EAF2' },
  decor: { snowCaps: true, stars: true, trees: true, lights: true, arch: true, snow: true },
  decorColors: { snow: '#F4F8FF', star: '#F4F1E0', tree: '#1E5A36', trunk: '#4A3222', lights: ['#FF4A4A', '#4AD06A', '#4AA8FF', '#FFFFFF'], garland: '#1E5A36', bow: '#D93A3A' },
  tagRim: true,
  nightParts: NIGHT_OFF,
};

/** WI-20261223-02 design spec direction A: the indigo night of every setting (luminance ≤ 0.015, A-567). */
const NIGHT_SKY = ['#0B0E2A', '#10143A', '#171C4A'] as const;
const NIGHT_FAR = ['#2B2F55', '#20244A'] as const;
const NY = {
  star: '#E9E6F5', moon: '#F1EBD4', moonShade: '#D6CFB4', mist: '#C9CCE6', crimson: '#C8323A', crimsonDeep: '#8E1F2A', gold: '#E0A548', jade: '#4FCB95', jadeDeep: '#1E6B52', glow: '#F2A54A',
  dao: '#F2A0B8', mai: '#F0A33A', bronze: '#7A5226', wood: '#6A4430', stone: '#545B80', paper: '#EFE6D2', ink: '#16121E', goat: '#E8E2D2', pond: '#1A2244', frost: '#C8D0E4',
  burst: ['#EBA94A', '#C8323A', '#4FCB95', '#E6E9F5'], chip: '#8E1F2A', greet: '#F1EBD4',
} as const satisfies NightColors;

/**
 * WI-20261223-02 FR-210, FR-228 (design spec "Tokens", A-658, A-659): frost and wet stone under an indigo sky; every
 * colour at luminance ≤ 0.157 or ≥ 0.37 and at least CIEDE2000 10 from #FFD23F (NFR-107). The shipped setting drawers
 * read the props by slot: S1 wall, roof, awnings, communal roof, banyan, bark; S2 dike, channel, wheel, trunk, frond;
 * S3 river, ripple, leaf, bark; S4 node, culm; S5 pole, red and orange lanterns.
 */
const NEW_YEAR: Theme = {
  id: 'newyear',
  label: { en: 'Happy New Year', vi: 'Chúc Mừng Năm Mới' },
  folder: 'art/themes/newyear',
  isDefault: false,
  palettes: [
    { sky: NIGHT_SKY, far: NIGHT_FAR, ground: ['#3A4066', '#3A4066'], props: [NY.stone, NY.crimsonDeep, NY.crimson, NY.paper, NY.crimsonDeep, NY.jadeDeep, NY.wood], fence: '#4A3226' },
    { sky: NIGHT_SKY, far: NIGHT_FAR, ground: ['#3A4066', '#2B2F55'], props: ['#20244A', NY.pond, NY.wood, NY.wood, NY.jadeDeep], fence: '#4A3226' },
    { sky: NIGHT_SKY, far: NIGHT_FAR, ground: ['#3A4066', '#3A4066'], props: [NY.pond, '#AEB6D2', NY.jadeDeep, NY.wood], fence: '#4A3226' },
    { sky: NIGHT_SKY, far: NIGHT_FAR, ground: ['#3A4066', '#2B2F55'], props: [NY.ink, NY.jadeDeep], fence: '#4A3226' },
    { sky: NIGHT_SKY, far: NIGHT_FAR, ground: ['#3A4066', '#3A4066'], props: [NY.wood, NY.crimson, NY.glow], fence: '#4A3226' },
  ],
  colors: { treeDark: NY.jadeDeep, tree: NY.jade, flower: NY.dao, fence: '#4A3226', field: '#5A6286', road: '#A6AEC6', roadDark: '#A0A8C0', speck: NY.frost, laneLine: '#B9C2D8' },
  decor: OFF,
  decorColors: { snow: NY.frost, star: NY.star, tree: NY.jadeDeep, trunk: NY.wood, lights: [NY.crimson, NY.gold, NY.jade], garland: NY.jadeDeep, bow: NY.crimson, night: NY },
  tagRim: true,
  nightParts: { ...(Object.fromEntries(NIGHT_PART_KEYS.map((k) => [k, true])) as Record<(typeof NIGHT_PART_KEYS)[number], boolean>), fireworksSparse: false, greeting: true },
};

export const THEMES: readonly Theme[] = [NORMAL, CHRISTMAS, NEW_YEAR];

export const themeById = (id: string): Theme | undefined => THEMES.find((t) => t.id === id);
export const defaultTheme = (): Theme => THEMES.find((t) => t.isDefault)!;
export const normalTheme = (): Theme => NORMAL;
