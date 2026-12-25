import { describe, expect, it } from 'vitest';
import { checkPreset, MAX_NAME, parseNames, presetWindow } from './setup-parse';

describe('parseNames (AC-FE-02 b, c)', () => {
  it('one trimmed name per non-blank line; blank and whitespace-only lines skipped', () => {
    const r = parseNames('  An \n\n   \nBình\r\nChi\n');
    expect(r.names).toEqual(['An', 'Bình', 'Chi']);
    expect(r.count).toBe(3);
    expect(r.issues).toEqual([]);
  });

  it('an empty field has no names', () => {
    expect(parseNames('')).toEqual({ names: [], issues: [], count: 0 });
  });

  it('names equal after trim, NFC and case folding mark every duplicate line, keeping diacritics apart', () => {
    const decomposed = 'Thu Hà'; // "Thu Hà" with a combining grave
    const r = parseNames(['An', 'Thu Hà', 'Ân', ' an ', 'x', decomposed, 'AN'].join('\n'));
    expect(r.issues).toEqual([
      { kind: 'duplicate', lines: [1, 4, 7], name: 'An' },
      { kind: 'duplicate', lines: [2, 6], name: 'Thu Hà' },
    ]);
  });

  it('a name over 40 code points after trim is too long; 40 is fine; code points, not UTF-16 units', () => {
    const forty = 'Nguyễn Thị Phương Thảo Hoàng Minh Khuê Ý';
    expect([...forty]).toHaveLength(MAX_NAME);
    const emoji40 = '😀'.repeat(40); // 80 UTF-16 units, 40 code points
    const r = parseNames([forty, `${forty}x`, ` ${emoji40} `, `${emoji40}😀`].join('\n'));
    expect(r.issues).toEqual([
      { kind: 'too_long', lines: [2], name: `${forty}x` },
      { kind: 'too_long', lines: [4], name: `${emoji40}😀` },
    ]);
  });

  it('counts past 200 without an issue of its own: the count against 200 shows it', () => {
    const r = parseNames(Array.from({ length: 201 }, (_, i) => `N${i}`).join('\n'));
    expect(r.count).toBe(201);
    expect(r.issues).toEqual([]);
  });
});

describe('checkPreset (AC-FE-18 b, d; FR-02)', () => {
  it.each([30, 60, 90, 120, 180, 300, 600])('%d is a preset', (v) => expect(checkPreset(v)).toBe(v));
  it.each([22, 45, 59, 61, 900, NaN])('%d is not', (v) => expect(checkPreset(v)).toBeNull());
});

describe('presetWindow (AC-FE-18 c, Q-10)', () => {
  it.each([
    [30, 26, 28],
    [60, 51, 57],
    [90, 77, 85],
    [120, 102, 114],
    [180, 153, 171],
    [300, 255, 285],
    [600, 510, 570],
  ])('%d s reads %d to %d', (c, from, to) => expect(presetWindow(c)).toEqual({ from, to }));
});
