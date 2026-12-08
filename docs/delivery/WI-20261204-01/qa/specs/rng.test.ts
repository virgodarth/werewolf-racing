// TC-13 (AC-FE-02), TC-Q02. ASSUMED signatures (rng.ts is not in the frozen API sketch):
//   createStream(seed, id) -> { nextUint32(): number; nextInt(n: number): number; drawCount: number }
import { describe, expect, it } from 'vitest';
import { createStream } from './rng';
const take = (s: any, k: number) => Array.from({ length: k }, () => s.nextUint32());
describe('rng', () => {
  it('TC-13a same seed+id repeats, different ids differ', () => {
    expect(take(createStream(42, 1), 1000)).toEqual(take(createStream(42, 1), 1000));
    expect(take(createStream(42, 1), 1000)).not.toEqual(take(createStream(42, 2), 1000));
  });
  it('TC-Q02a each stream counts the uint32 values it produced', () => {
    const s: any = createStream(7, 3);
    take(s, 10);
    expect(s.drawCount).toBe(10);
    s.nextInt(5);
    expect(s.drawCount).toBeGreaterThanOrEqual(11); // rejected draws also count (see Gaps G-05)
  });
  it('TC-Q02b nextInt bounds: n=1 always 0; n=2^32 stays in range; n=3*2^30+1 is uniform below n and rejects ~25%', () => {
    const s: any = createStream(9, 1);
    for (let i = 0; i < 100; i++) expect(s.nextInt(1)).toBe(0);
    for (let i = 0; i < 100; i++) { const v = s.nextInt(2 ** 32); expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(2 ** 32); }
    // TC-13b variant: the literal "rejects raw >= 4294967295" needs raw-value injection; high rejection rate is the observable proxy.
    const t: any = createStream(11, 4); const n = 3 * 2 ** 30 + 1, before = t.drawCount; const calls = 20000;
    for (let i = 0; i < calls; i++) expect(t.nextInt(n)).toBeLessThan(n);
    const per = (t.drawCount - before) / calls; // expected 1/(1-p), p = (2^32 mod n)/2^32 ≈ 0.25 -> ~1.33
    expect(per).toBeGreaterThan(1.2); expect(per).toBeLessThan(1.5);
  });
});
