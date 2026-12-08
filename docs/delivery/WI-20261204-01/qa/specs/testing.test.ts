// TC-Q03 (Q-20 test hook limits), TC-Q10 (validateRegistry on junk input).
import { expect, it } from 'vitest';
import { createGame, validateRegistry } from './index';
import { createTestGame, streamDrawCounts } from './testing';
import { roster } from './helpers';
it.each([[20], [19.9], [0], [-5], [NaN], [Infinity]])('TC-Q03 createTestGame baseCrossSeconds %s throws RangeError', (b) => {
  expect(() => createTestGame(roster, { baseCrossSeconds: b })).toThrow(RangeError);
});
it('TC-Q03 createTestGame accepts 20.001 and omitted options; streamDrawCounts reads 4 streams', () => {
  expect(() => createTestGame(roster, { baseCrossSeconds: 20.001 })).not.toThrow();
  expect(Object.keys(streamDrawCounts(createTestGame(roster)) as any).length).toBeGreaterThanOrEqual(4); // ASSUMED object keyed by stream; Gap G-06
});
it.each([[null], [undefined], [7], ['roles'], [{}]])('TC-Q10 validateRegistry(%s) returns REGISTRY_NOT_A_LIST, never throws', (v) => {
  expect(validateRegistry(v).map((e: any) => e.code)).toEqual(['REGISTRY_NOT_A_LIST']);
});
it('TC-Q10 createGame on junk does not throw at creation (errors come at confirmSetup)', () => { expect(() => createGame(null)).not.toThrow(); });
