// The theme list (WI-20261222-01 FR-172, FR-186, NFR-80): every theme the setup picker offers, as data. A theme that
// reuses the existing decorations needs only a new entry here and its art folder; a new decoration kind needs new code.
// The only file in src/ (tests aside) that names a theme other than Normal (AC-FE-01 c).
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

/** FR-201, Q-132: exactly these keys may be reworded by a theme; a missing key in either language fails typecheck. */
export type WordKey = 'setup_title' | 'deal' | 'podium' | 'race_again' | 'new_race';
export type Wording = Record<'en' | 'vi', Record<WordKey, string>>;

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
  /** WI-20261223-01 FR-204: every part off for Normal. */
  parts: PartSwitches;
  /** Q-133: shown in the interface language; null when the theme has none. */
  greeting: { en: string; vi: string } | null;
  wording: Wording | null;
}

export const NORMAL_FOLDER = 'art/sprites';
const PARTS_OFF: PartSwitches = { sleigh: false, eveSky: false, greeting: false, props: false, setupDecor: false, podiumDecor: false, resultsDecor: false, wording: false };
const OFF: DecorSwitches = { snowCaps: false, stars: false, trees: false, lights: false, arch: false, snow: false };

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
  parts: PARTS_OFF,
  greeting: null,
  wording: null,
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
  decorColors: { snow: '#F4F8FF', star: '#F4F1E0', tree: '#1E5A36', trunk: '#4A3222', lights: ['#FF4A4A', '#4AD06A', '#4AA8FF', '#FFFFFF'], garland: '#1E5A36', bow: '#D93A3A',
    moon: '#F4EFD8', moonShade: '#D9D2B4', brightStar: '#FFF6D6', window: '#F2A54A',
    sleigh: '#B3262B', brass: '#C9A24A', santa: '#C42B2B', trim: '#F4F8FF', face: '#E8B89A', sack: '#5A3A26', reindeer: '#8A5A3C', antler: '#D8C3A0', harness: '#3A1E14',
    banner: '#1E5A36', bannerEdge: '#E8B04A', post: '#5E3A26',
    carrot: '#A8521A', coal: '#2A2233', presents: ['#C0392B', '#2E7D4F', '#3A5BA0'], cane: '#C42B2B', ornament: '#6FC0FF' },
  tagRim: true,
  // Kill switches (FR-204, ADR-012): the suite gate is closed and all 8 parts are approved (suite-gate.md); set one to
  // false, with its suite-gate.md row, to ship that part off
  parts: { sleigh: true, eveSky: true, greeting: true, props: true, setupDecor: true, podiumDecor: true, resultsDecor: true, wording: true },
  greeting: { en: 'Merry Christmas', vi: 'Giáng Sinh an lành' },
  // Q-132 as polished by the design spec's wording table (A-585: word for word)
  wording: {
    en: { setup_title: 'Christmas race setup', deal: 'Deal the Christmas roles', podium: 'Christmas podium', race_again: 'Race again for Christmas', new_race: 'New Christmas race' },
    vi: { setup_title: 'Thiết lập cuộc đua Giáng Sinh', deal: 'Chia vai Giáng Sinh', podium: 'Bục trao giải Giáng Sinh', race_again: 'Đua lại mừng Giáng Sinh', new_race: 'Cuộc đua Giáng Sinh mới' },
  },
};

export const THEMES: readonly Theme[] = [NORMAL, CHRISTMAS];

export const themeById = (id: string): Theme | undefined => THEMES.find((t) => t.id === id);
export const defaultTheme = (): Theme => THEMES.find((t) => t.isDefault)!;
export const normalTheme = (): Theme => NORMAL;

/**
 * A-614: the debug `?parts=-<key>,…` query for e2e off-cases, read like `?seed=`: each listed part is switched off on a
 * copy of the theme. It can never switch a part on; anything else in the list is ignored (R-016: it writes nothing).
 */
export function withoutParts(theme: Theme, search: string): Theme {
  const off = (new URLSearchParams(search).get('parts') ?? '').split(',').map((s) => s.trim());
  const keys = off.filter((s) => s.startsWith('-')).map((s) => s.slice(1)).filter((k): k is keyof PartSwitches => Object.hasOwn(theme.parts, k));
  if (keys.length === 0) return theme;
  return { ...theme, parts: { ...theme.parts, ...Object.fromEntries(keys.map((k) => [k, false])) } };
}
