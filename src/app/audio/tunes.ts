// The race-music tracks (WI-20261221-01 FR-145, FR-146): one entry of the dropdown per .mp3 of public/music/, listed at
// build (R-024). No track is synthesised.

import MUSIC from 'virtual:music-files';

/** The one track list: the dropdown, the session options and the audio module all read it, in this order: the files of
 * public/music/ in the build plugin's order, North Pole GP first (FR-139, FR-145). Never empty: the build stops (FR-152). */
export const TRACKS: readonly string[] = MUSIC.map((m) => m.id);
/** Any listed ID; a file track's ID is its NFC file name without .mp3 (FR-137). */
export type TrackId = string;
export const isTrack = (x: unknown): x is TrackId => TRACKS.includes(x as string);

/** A file track (R-024): decoded by the browser, played as C4 at a fixed gain. */
export interface FileTrack {
  /** Under the app's base URL (A-453): music/ and the percent-encoded ship name (FR-141 as amended, A-490); the loader
   * fetches exactly this path, with no query or body. */
  file: string;
  /** Fixed gain applied once to the decoded buffer: -8 dB for every file (FR-140, Q-107; North Pole GP's measured A-451). */
  gainDb: number;
  /** Loop points in seconds; end 0 is the end of the decoded buffer (Web Audio's default), so the whole file loops (A-452). */
  loopStart: number;
  loopEnd: number;
}

/** Every file in public/music/, from the build plugin (FR-135 to FR-142); the label is the dropdown text in both languages.
 * No approval note: R-024 (2) as amended (Q-108) approves every .mp3 Virgo adds; the build prints what ships (FR-144). */
export const FILES: Readonly<Record<string, FileTrack & { label: string }>> = Object.fromEntries(
  MUSIC.map((m) => [m.id, { file: m.file, label: m.label, gainDb: -8, loopStart: 0, loopEnd: 0 }]),
);
export type FileTrackId = string;
export const isFileTrack = (x: TrackId): boolean => Object.hasOwn(FILES, x);
