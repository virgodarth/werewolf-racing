// Seeded randomness. The engine draws nothing of its own: every stream derives from the caller's seed.

/** A source of uint32 values that counts what it has produced. */
export interface Stream {
  nextU32(): number;
  draws: number;
}

// Stream ids (FAQ Q-08). Adding a draw to one stream never shifts another.
export const STREAM_DEAL = 1;
export const STREAM_MOVEMENT = 2;
export const STREAM_TIE_BREAK = 3;
export const STREAM_TIMEOUT = 4;

// Per-id constants XORed into the seed (hex digits of pi), so each id starts from a distinct state.
const STREAM_SALT = [0, 0x243f6a88, 0x85a308d3, 0x13198a2e, 0x03707344];

const TWO_32 = 4294967296;

function splitmix32(state: number): () => number {
  let a = state | 0;
  return () => {
    a = (a + 0x9e3779b9) | 0;
    let t = a ^ (a >>> 16);
    t = Math.imul(t, 0x21f0aaad);
    t ^= t >>> 15;
    t = Math.imul(t, 0x735a2d97);
    return (t ^ (t >>> 15)) >>> 0;
  };
}

/** sfc32 seeded from splitmix32(seed XOR salt[id]); warm-up rounds are not counted as draws. */
export function createStream(seed: number, id: number): Stream {
  const salt = STREAM_SALT[id];
  if (salt === undefined) throw new RangeError(`unknown stream id ${id}`);
  const sm = splitmix32((seed ^ salt) >>> 0);
  let a = sm();
  let b = sm();
  let c = sm();
  let d = sm();
  const raw = (): number => {
    const t = (((a + b) | 0) + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + t) | 0;
    return t >>> 0;
  };
  for (let i = 0; i < 12; i++) raw();
  const stream: Stream = {
    draws: 0,
    nextU32() {
      stream.draws++;
      return raw();
    },
  };
  return stream;
}

/** Unbiased integer in [0, n) by rejection sampling, for 1 <= n <= 2^32 (FAQ Q-07). */
export function nextInt(stream: Stream, n: number): number {
  if (!Number.isInteger(n) || n < 1 || n > TWO_32) throw new RangeError(`nextInt: n out of range: ${n}`);
  // Computed in doubles: 2^32 does not fit 32-bit operators.
  const limit = TWO_32 - (TWO_32 % n);
  for (;;) {
    const u = stream.nextU32();
    if (u < limit) return u % n;
  }
}

/** Float in [0, 1) from one uint32. Used for speeds only, never for a decision draw. */
export function nextFloat(stream: Stream): number {
  return stream.nextU32() / TWO_32;
}

/** Fisher-Yates over a copy of `items`. */
export function shuffle<T>(items: readonly T[], stream: Stream): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = nextInt(stream, i + 1);
    const tmp = out[i] as T;
    out[i] = out[j] as T;
    out[j] = tmp;
  }
  return out;
}
