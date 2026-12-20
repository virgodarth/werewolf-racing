// The race-music tracks (delta §3.1 and §11, FR-120, FR-128, A-403, ADR-008). A track is one entry of the dropdown; a
// tune is one of the five public-domain melodies. Only each melody line is taken; the bass, drums, tempo and timbre are
// written new for this game in synth.ts. A file track plays an .mp3 from public/music/, listed at build (R-024). No text here calls a tune, an arrangement or a role official (BR-20, R-002).

import MUSIC from 'virtual:music-files';

/** The tracks rendered in code: race-beat and the five tunes. */
export const SYNTH_TRACKS = ['race-beat', 'merry-christmas', 'jingle-bells', 'deck-the-halls', 'william-tell', 'mountain-king'] as const;
export type SynthTrackId = (typeof SYNTH_TRACKS)[number];
/** The one track list: the dropdown, the session options and the audio module all read it, in this order. The files of
 * public/music/ follow the six synthesised tracks in the build plugin's order, North Pole GP first (FR-139, FR-143). */
export const TRACKS: readonly string[] = [...SYNTH_TRACKS, ...MUSIC.map((m) => m.id)];
/** Any listed ID; a file track's ID is its NFC file name without .mp3 (FR-137). */
export type TrackId = string;
export const isTrack = (x: unknown): x is TrackId => TRACKS.includes(x as string);

/** A file track (R-024): fetched only when picked, decoded by the browser, played as C4 at a fixed gain. */
export interface FileTrack {
  /** Under the app's base URL (A-453): music/ and the percent-encoded ship name (FR-141 as amended, A-490); the loader
   * fetches exactly this path, with no query or body. */
  file: string;
  /** Fixed gain applied once to the decoded buffer: -8 dB for every file (FR-140, Q-107; North Pole GP's measured A-451). */
  gainDb: number;
  /** Loop points in seconds; end 0 is the end of the decoded buffer (Web Audio's default), so the whole file loops (A-452). */
  loopStart: number;
  loopEnd: number;
  /** R-024 (2) as it read before Q-108: Virgo's approval, by name and date. */
  approval?: string;
}

const APPROVALS: Record<string, string> = { 'north-pole-gp': 'approved by Virgo, 2026-12-16' };

/** Every file in public/music/, from the build plugin (FR-135 to FR-142); the label is the dropdown text in both languages. */
export const FILES: Readonly<Record<string, FileTrack & { label: string }>> = Object.fromEntries(
  MUSIC.map((m) => [m.id, { file: m.file, label: m.label, gainDb: -8, loopStart: 0, loopEnd: 0, ...(Object.hasOwn(APPROVALS, m.id) && { approval: APPROVALS[m.id] }) }]),
);
export type FileTrackId = string;
export const isFileTrack = (x: TrackId): boolean => Object.hasOwn(FILES, x);

export interface Tune {
  bpm: number;
  beatsPerBar: number;
  /** Pairs of MIDI pitch (0 = rest) and length in sixteenths, whole bars from the loop's first bar. */
  notes: readonly number[];
  /** One bass root (MIDI) per bar, written new for this game. */
  bass: readonly number[];
}

const twice = <T>(xs: readonly T[]): T[] => [...xs, ...xs];

// Deck the Halls, one line of four bars (Jones's "Nos Galan", 1784/1794); the first line is sung twice.
const DECK_LINE_1 = [67, 6, 65, 2, 64, 4, 62, 4, 60, 4, 62, 4, 64, 4, 60, 4, 62, 2, 64, 2, 65, 2, 62, 2, 64, 6, 62, 2, 60, 4, 59, 4, 60, 8];
// Jingle Bells chorus, bars 1 to 6, sung twice; the two endings differ.
const JINGLE_1_6 = [71, 4, 71, 4, 71, 8, 71, 4, 71, 4, 71, 8, 71, 4, 74, 4, 67, 6, 69, 2, 71, 16, 72, 4, 72, 4, 72, 6, 72, 2, 72, 4, 71, 4, 71, 4, 71, 2, 71, 2];
// William Tell finale, the galop's call (bars 1, 3 and 5 of the loop).
const CALL = [59, 1, 59, 1, 59, 2, 59, 1, 59, 1, 59, 2];

export const TUNES: Record<Exclude<SynthTrackId, 'race-beat'>, Tune> = {
  // melody line as sung; no print before 1931; Q-63. G major, 3/4; "wish you a merry Christmas" to "new year", the
  // pickup "we" closing the last bar so the loop is whole bars.
  'merry-christmas': {
    bpm: 144,
    beatsPerBar: 3,
    notes: [67, 4, 67, 2, 69, 2, 67, 2, 66, 2, 64, 4, 64, 4, 64, 4, 69, 4, 69, 2, 71, 2, 69, 2, 67, 2, 66, 4, 62, 4, 62, 4, 71, 4, 71, 2, 72, 2, 71, 2, 69, 2, 67, 4, 64, 4, 62, 2, 62, 2, 64, 4, 69, 4, 66, 4, 67, 8, 62, 4],
    bass: [43, 48, 45, 50, 47, 48, 50, 43],
  },
  // melody line as sung; no print before 1931; Q-63. Today's chorus (A-404), not the 1857 one; G major, 4/4, 16 bars.
  'jingle-bells': {
    bpm: 160,
    beatsPerBar: 4,
    notes: [...JINGLE_1_6, 71, 4, 69, 4, 69, 4, 71, 4, 69, 8, 74, 8, ...JINGLE_1_6, 74, 4, 74, 4, 72, 4, 69, 4, 67, 16],
    bass: [43, 43, 43, 43, 48, 43, 50, 50, 43, 43, 43, 43, 48, 43, 50, 43],
  },
  'deck-the-halls': {
    bpm: 160,
    beatsPerBar: 4,
    notes: [
      ...twice(DECK_LINE_1),
      ...[62, 6, 64, 2, 65, 4, 62, 4, 64, 6, 65, 2, 67, 4, 62, 4, 64, 2, 66, 2, 67, 4, 69, 2, 71, 2, 72, 4, 71, 4, 69, 4, 67, 8],
      ...[67, 6, 65, 2, 64, 4, 62, 4, 60, 4, 62, 4, 64, 4, 60, 4, 69, 2, 69, 2, 69, 2, 69, 2, 67, 6, 65, 2, 64, 4, 62, 4, 60, 8],
    ],
    bass: [48, 48, 43, 48, 48, 48, 43, 48, 43, 48, 50, 43, 48, 48, 41, 48],
  },
  'william-tell': {
    bpm: 120,
    beatsPerBar: 2,
    notes: [...CALL, 59, 1, 59, 1, 64, 2, 66, 2, 68, 2, ...CALL, 59, 1, 59, 1, 66, 2, 63, 2, 59, 2, ...CALL, 59, 1, 59, 1, 64, 2, 66, 2, 68, 2, 68, 2, 66, 2, 64, 2, 63, 2, 64, 4, 0, 4],
    bass: [40, 40, 40, 47, 40, 40, 47, 40],
  },
  'mountain-king': {
    bpm: 120,
    beatsPerBar: 4,
    notes: [59, 2, 61, 2, 62, 2, 64, 2, 66, 2, 62, 2, 66, 4, 65, 2, 61, 2, 65, 4, 64, 2, 60, 2, 64, 4, 59, 2, 61, 2, 62, 2, 64, 2, 66, 2, 62, 2, 66, 2, 71, 2, 69, 2, 66, 2, 62, 2, 66, 2, 69, 8],
    bass: [47, 42, 47, 42],
  },
};
