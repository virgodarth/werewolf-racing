// AC-FE-01 (delta §3.1, NFR-52, A-403, A-404, A-411): the six tracks, tempos, whole bars of 8 to 24 s, and the note
// tables against references written here as note names and lengths, parsed independently of the table's encoding.
import { describe, expect, it } from 'vitest';
import { FILES, isFileTrack, SYNTH_TRACKS, TRACKS, TUNES, type Tune } from './tunes';
import tunesSource from './tunes.ts?raw';

const NAMES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** Lengths in quarter notes: w 4, h 2, q 1, e 1/2, s 1/4; a trailing dot adds half. */
const LENGTHS: Record<string, number> = { w: 4, h: 2, q: 1, e: 0.5, s: 0.25 };

/** "F#4/e" → [66, 0.5]; "r/q" is a rest (pitch 0). Bars are separated by "|", which the parser only counts. */
function parse(ref: string): { notes: [number, number][]; bars: number } {
  const notes: [number, number][] = [];
  let bars = 0;
  for (const tok of ref.trim().split(/\s+/)) {
    if (tok === '|') {
      bars++;
      continue;
    }
    const m = /^(?:([A-G])(#|b)?(\d)|r)\/([whqes])(\.)?$/.exec(tok);
    if (!m) throw new Error(`bad token ${tok}`);
    const [, letter, acc, oct, len, dot] = m;
    const pitch = letter ? 12 * (Number(oct) + 1) + NAMES[letter]! + (acc === '#' ? 1 : acc === 'b' ? -1 : 0) : 0;
    notes.push([pitch, LENGTHS[len!]! * (dot ? 1.5 : 1)]);
  }
  return { notes, bars: bars + 1 };
}

/** The table as [pitch, quarter notes], read from its own encoding (pairs of MIDI pitch and sixteenths). */
const table = (t: Tune): [number, number][] => Array.from({ length: t.notes.length / 2 }, (_, i) => [t.notes[2 * i]!, t.notes[2 * i + 1]! / 4]);
const beats = (t: Tune) => table(t).reduce((s, [, q]) => s + q, 0);
const seconds = (t: Tune) => (beats(t) * 60) / t.bpm;

// References, one line per bar. These lines were typed from the melody as commonly published, not from a scan of the
// print each comment names; the check against the prints (A-411) was waived by Virgo on 2026-12-17 ('Accept, skip scans').
const REFERENCES: Record<string, string> = {
  // "Nos Galan", Edward Jones, Musical and Poetical Relicks of the Welsh Bards (1784/1794); IMSLP "Deck the Halls (Welsh Folk Music)".
  // Melody only, in C, 4/4; the whole tune of four lines, the first line repeated.
  'deck-the-halls': `
    G4/q. F4/e E4/q D4/q | C4/q D4/q E4/q C4/q | D4/e E4/e F4/e D4/e E4/q. D4/e | C4/q B3/q C4/h |
    G4/q. F4/e E4/q D4/q | C4/q D4/q E4/q C4/q | D4/e E4/e F4/e D4/e E4/q. D4/e | C4/q B3/q C4/h |
    D4/q. E4/e F4/q D4/q | E4/q. F4/e G4/q D4/q | E4/e F#4/e G4/q A4/e B4/e C5/q | B4/q A4/q G4/h |
    G4/q. F4/e E4/q D4/q | C4/q D4/q E4/q C4/q | A4/e A4/e A4/e A4/e G4/q. F4/e | E4/q D4/q C4/h`,
  // Rossini, Guillaume Tell, overture, finale (Allegro vivace); full score, Mainz: B. Schott's Söhne, about 1830; IMSLP
  // "Guillaume Tell (Rossini, Gioachino)". The galop theme's first 8 bars, melody only, in E, 2/4.
  'william-tell': `
    B3/s B3/s B3/e B3/s B3/s B3/e | B3/s B3/s E4/e F#4/e G#4/e | B3/s B3/s B3/e B3/s B3/s B3/e | B3/s B3/s F#4/e D#4/e B3/e |
    B3/s B3/s B3/e B3/s B3/s B3/e | B3/s B3/s E4/e F#4/e G#4/e | G#4/e F#4/e E4/e D#4/e | E4/q r/q`,
  // Grieg, Peer Gynt Suite No. 1, Op. 46, "In der Halle des Bergkönigs"; first edition, Leipzig: C.F. Peters, 1888; IMSLP
  // "Peer Gynt Suite No.1, Op.46 (Grieg, Edvard)". The opening 4-bar phrase, melody only, in B minor, 4/4, no accelerando.
  'mountain-king': `
    B3/e C#4/e D4/e E4/e F#4/e D4/e F#4/q | E#4/e C#4/e E#4/q E4/e C4/e E4/q |
    B3/e C#4/e D4/e E4/e F#4/e D4/e F#4/e B4/e | A4/e F#4/e D4/e F#4/e A4/h`,
};

describe('tracks (AC-FE-01)', () => {
  it('(a) TRACKS lists the seven IDs of §1 in order; north-pole-gp is the one file track (v2)', () => {
    expect(TRACKS).toEqual(['race-beat', 'merry-christmas', 'jingle-bells', 'deck-the-halls', 'william-tell', 'mountain-king', 'north-pole-gp']);
    expect(Object.keys(TUNES)).toEqual(TRACKS.slice(1, 6));
    expect(SYNTH_TRACKS).toEqual(TRACKS.slice(0, 6));
    expect(TRACKS.filter(isFileTrack)).toEqual(['north-pole-gp']);
  });

  it('(a) the file track has its path under music/, a fixed gain, loop points and Virgo\'s approval with the date', () => {
    const f = FILES['north-pole-gp'];
    expect(f.file).toBe('music/north-pole-gp.mp3');
    expect(Number.isFinite(f.gainDb)).toBe(true);
    expect(f.gainDb).toBeLessThan(0);
    expect(f.loopStart).toBeGreaterThanOrEqual(0);
    expect(f.loopEnd === 0 || f.loopEnd > f.loopStart).toBe(true);
    expect(f.approval).toBe('approved by Virgo, 2026-12-16');
    // RV-fe-1-03: prepareFile fades the buffer's ends and the harness measures the seam at the buffer's end, which is
    // the loop only while the whole file loops. Real loop points need both moved first.
    expect([f.loopStart, f.loopEnd]).toEqual([0, 0]);
  });

  it.each(SYNTH_TRACKS.slice(1))('(b) %s: 110 to 160 bpm, whole bars, 8 to 24 s, a whole number of samples at 44.1 and 48 kHz', (id) => {
    const t = TUNES[id as keyof typeof TUNES];
    expect(t.bpm).toBeGreaterThanOrEqual(110);
    expect(t.bpm).toBeLessThanOrEqual(160);
    expect(beats(t) % t.beatsPerBar).toBe(0);
    expect(t.bass.length).toBe(beats(t) / t.beatsPerBar);
    expect(seconds(t)).toBeGreaterThanOrEqual(8);
    expect(seconds(t)).toBeLessThanOrEqual(24);
    for (const rate of [44_100, 48_000]) expect(Number.isInteger(seconds(t) * rate)).toBe(true);
    // every bar is filled exactly: no note crosses a bar line
    let pos = 0;
    for (const [, q] of table(t)) {
      const bar = Math.floor(pos / t.beatsPerBar + 1e-9);
      pos += q;
      expect(Math.ceil(pos / t.beatsPerBar - 1e-9) - 1).toBe(bar);
    }
  });

  it.each(Object.keys(REFERENCES))('(c) %s: 0 differences from the reference typed as note names', (id) => {
    const t = TUNES[id as keyof typeof TUNES];
    const ref = parse(REFERENCES[id]!);
    expect(ref.bars).toBe(beats(t) / t.beatsPerBar);
    expect(table(t)).toEqual(ref.notes);
  });

  it('(d) merry-christmas and the modern jingle-bells chorus carry the Q-63 comment; no arrangement harmony', () => {
    const lines = tunesSource.split('\n');
    for (const id of ['merry-christmas', 'jingle-bells']) {
      const at = lines.findIndex((l) => l.includes(`'${id}': {`));
      expect(at, id).toBeGreaterThan(0);
      expect(lines.slice(Math.max(0, at - 4), at).join('\n'), id).toContain('melody line as sung; no print before 1931; Q-63');
    }
    expect(tunesSource).not.toMatch(/Warrell|harmony:|chords?:/i);
  });

  it('the parser reads a planted line correctly', () => {
    expect(parse('C4/q. D#4/e E#4/q | Bb3/h r/h')).toEqual({ notes: [[60, 1.5], [63, 0.5], [65, 1], [58, 2], [0, 2]], bars: 2 });
  });
});
