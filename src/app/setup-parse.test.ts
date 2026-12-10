import { describe, expect, it } from 'vitest';
import { checkClock, MAX_NAME, parseNames } from './setup-parse';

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

describe('checkClock (AC-FE-02 a)', () => {
  it.each([
    ['60', 60],
    ['22', 22],
    ['900', 900],
    ['060', 60],
  ])('%s is %d', (text, want) => expect(checkClock(text)).toBe(want));

  it.each(['21', '901', '60.0', '+60', '-60', ' 60', '', '6e1', '٦٠'])('%j is rejected', (text) => {
    expect(checkClock(text)).toBeNull();
  });
});
