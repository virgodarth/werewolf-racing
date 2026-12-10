import { describe, expect, it, vi } from 'vitest';

vi.mock('../arena/arena', () => ({ createArena: vi.fn(), ArenaError: class extends Error {} })); // Phaser needs a window
const { fill, strings } = await import('./strings');

describe('fill and EN plurals (RV-UX-Sa)', () => {
  it('picks one or other by the count; plain placeholders still fill', () => {
    expect(fill('{n} {n|runner|runners}', { n: 1 })).toBe('1 runner');
    expect(fill('{n} {n|runner|runners}', { n: 2 })).toBe('2 runners');
    expect(fill('{n} {n|runner|runners}', {})).toBe('{n} {n|runner|runners}');
  });

  it('no EN count string of the app says "1 runners", "1 roles", "1 errors" or "1 issues"', () => {
    const arenaOwned = new Set(['course', 'find_many']); // WI-02's strings, filled by the arena's own fill
    for (const [key, s] of Object.entries(strings.en)) {
      if (arenaOwned.has(key)) continue;
      expect(fill(s, { n: 1, k: 1, r: 1 }), key).not.toMatch(/\b1 (runners|roles|errors|issues)\b/);
    }
    expect(fill(strings.en.registry_error, { k: 1 })).toBe('Cannot start: the role data has 1 error. Dealing is off.');
    expect(fill(strings.en.reveal_summary, { n: 1, r: 1 })).toBe('1 runner, 1 role');
  });

  it('VI strings carry no plural forms', () => {
    for (const s of Object.values(strings.vi)) expect(s).not.toMatch(/\{\w+\|/);
  });
});
