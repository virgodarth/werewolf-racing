import { describe, expect, it } from 'vitest';
import { clockText } from './overlay';
import { arenaStrings, fill } from './strings';

describe('arena strings (AC-FE-08 d)', () => {
  it('vi and en have the same keys, none empty', () => {
    const vi = Object.keys(arenaStrings.vi).sort();
    expect(Object.keys(arenaStrings.en).sort()).toEqual(vi);
    for (const lang of ['vi', 'en'] as const) for (const v of Object.values(arenaStrings[lang])) expect(v.trim()).not.toBe('');
  });

  it('the status chip texts are the design spec ones', () => {
    expect([arenaStrings.vi.st_countdown, arenaStrings.vi.st_racing, arenaStrings.vi.st_finished]).toEqual(['Chuẩn bị', 'Đang đua', 'Đã về đích']);
  });

  it('AC-FE-12 d: the lead-change text (design v3 string table)', () => {
    expect(fill(arenaStrings.vi.lead_change, { name: 'An' })).toBe('An vươn lên dẫn đầu');
    expect(fill(arenaStrings.en.lead_change, { name: 'An' })).toBe('An takes the lead');
  });

  it('no string calls a role official (FR-38)', () => {
    for (const lang of ['vi', 'en'] as const) for (const v of Object.values(arenaStrings[lang])) expect(v).not.toMatch(/official|chính thức/i);
  });

  it('fill replaces known placeholders and keeps unknown ones', () => {
    expect(fill(arenaStrings.en.course, { n: 200 })).toBe('Course, 200 runners');
    expect(fill('{a}/{b}', { a: 1 })).toBe('1/{b}');
  });

  it('the clock shows whole seconds left, rounded up, as mm:ss (AC-FE-08 a, E-14)', () => {
    expect(clockText(60_000)).toBe('01:00');
    expect(clockText(59_001)).toBe('01:00');
    expect(clockText(59_000)).toBe('00:59');
    expect(clockText(0)).toBe('00:00');
    expect(clockText(900_000)).toBe('15:00');
  });
});
