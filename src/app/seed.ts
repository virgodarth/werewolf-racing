// Race seeds (A-129, FR-33): a debug ?seed= seeds the first deal; every later seed is nextSeed of the last one used.
const SEED_MAX = 4294967295;

/** A uint32 from the platform's cryptographic source. */
export function drawSeed(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0] as number;
}

/** murmur3 fmix32 of (s + 0x9E3779B9) >>> 0. */
export function nextSeed(s: number): number {
  let h = (s + 0x9e3779b9) >>> 0;
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/** `?seed=` from the page address, or null; a value that is not digits or is out of range is ignored with one warning. */
export function debugSeed(search: string): number | null {
  const v = new URLSearchParams(search).get('seed');
  if (v === null) return null;
  if (/^[0-9]+$/.test(v) && Number(v) <= SEED_MAX) return Number(v);
  console.warn(`?seed= ignored: want a whole number from 0 to ${SEED_MAX}, got "${v}"`);
  return null;
}
