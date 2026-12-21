// The race-music tracks: the files of public/music/ only, in the build plugin's order (WI-20261221-01 FR-145, FR-146).
import { describe, expect, it } from 'vitest';
import { listMusic, RESERVED, shipName } from '../../build/music-files';
import * as tunes from './tunes';
import { FILES, isFileTrack, isTrack, TRACKS } from './tunes';
import tunesSource from './tunes.ts?raw';

/** The names directly in public/music/, read at test time (the plugin reads the same folder). */
const FOLDER = Object.keys(import.meta.glob('/public/music/*', { query: '?url', import: 'default' })).map((p) => p.slice('/public/music/'.length));
const SYNTH = ['race-beat', 'merry-christmas', 'jingle-bells', 'deck-the-halls', 'william-tell', 'mountain-king'];

describe('tracks', () => {
  it('WI-20261221-01 AC-FE-01 (a), (d): TRACKS is the plugin\'s file IDs in its order and nothing else; the synthesised tracks are gone', () => {
    // A-482: the expected files come from listMusic over the real folder, so adding a file needs no test edit
    const listed = listMusic(FOLDER.map((name) => ({ name, bytes: 0, isFile: true })), RESERVED);
    expect(listed.errors).toEqual([]);
    expect(TRACKS).toEqual(listed.tracks.map((t) => t.id));
    expect(TRACKS.length).toBeGreaterThan(0); // FR-152: the build stops on an empty folder
    expect(TRACKS.every(isFileTrack)).toBe(true);
    if (FOLDER.includes('north-pole-gp.mp3')) expect(TRACKS[0]).toBe('north-pole-gp'); // FR-145: first when present
    const DELTA = ['north-pole-gp', 'werewolf-howl', 'werewolf-start'];
    expect(TRACKS.filter((t) => DELTA.includes(t))).toEqual(DELTA.filter((id) => FOLDER.includes(`${id}.mp3`)));
    expect(Object.keys(tunes).sort()).toEqual(['FILES', 'TRACKS', 'isFileTrack', 'isTrack']);
    expect(tunesSource).not.toMatch(/SYNTH_TRACKS|TUNES\b|SynthTrackId|\bTune\b/);
  });

  it('WI-20261220-01 AC-FE-03 c ship name: every file track plays at -8 dB, loops 0/0, from music/ + the encoded ship name', () => {
    for (const id of TRACKS) {
      const f = FILES[id]!;
      expect([f.gainDb, f.loopStart, f.loopEnd], id).toEqual([-8, 0, 0]);
      const source = FOLDER.find((n) => n.normalize('NFC').replace(/\.mp3$/i, '') === id)!;
      expect(f.file, id).toBe(`music/${encodeURIComponent(shipName(source))}`);
    }
    const pinned: [string, string][] = [['north-pole-gp', 'North Pole GP'], ['werewolf-howl', 'Werewolf Howl'], ['werewolf-start', 'Werewolf Start']];
    for (const [id, label] of pinned.filter(([id]) => FOLDER.includes(`${id}.mp3`))) expect(FILES[id]).toMatchObject({ file: `music/${id}.mp3`, label });
    expect(Object.values(FILES).filter((f) => 'approval' in f)).toEqual([]); // Q-108: the approval note goes
  });

  it('WI-20261221-01 AC-FE-01 (c): isTrack accepts exactly the IDs in TRACKS; race-beat and the five tunes are refused', () => {
    for (const id of TRACKS) expect(isTrack(id)).toBe(true);
    for (const id of SYNTH.filter((x) => !TRACKS.includes(x))) expect(isTrack(id), id).toBe(false);
    // RV-cr-1-04: a folder file may be named like an Object property; such a name is a track only when it is listed
    const odd = ['constructor', '__proto__', 'toString', 'hasOwnProperty'];
    for (const bad of ['North Pole GP', 'north-pole-gp.mp3', 'music/north-pole-gp.mp3', '', null, 7, ...odd]) expect(isTrack(bad)).toBe(TRACKS.includes(bad as string));
    for (const id of odd) expect(isFileTrack(id)).toBe(TRACKS.includes(id));
  });
});
