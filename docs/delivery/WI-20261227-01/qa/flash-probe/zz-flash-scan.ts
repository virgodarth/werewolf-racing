// NFR-109's flash scan (NFR-139, NFR-165), shared by theme-newyear.spec.ts and tet-flash.spec.ts. One function without
// imports or outer names, so it runs in Node and, sent as text, in the page.
export interface FlashResult {
  frames: number;
  windows: number;
  /** Windows with more than 3 general or 3 red flashes in some second. */
  over: number;
  max: { general: number; red: number };
  /** Most flashes of either kind in some second, window by window. */
  most: number[];
}
export interface FlashScanner {
  /** One 1280 x 720 frame, RGBA. */
  push(rgba: Uint8Array | Uint8ClampedArray): void;
  result(): FlashResult;
}

/**
 * Each pixel keeps its last extreme; a transition is a change of 0.1 luminance (darker side below 0.8), or of more than
 * 20 on the saturated-red scale, from that extreme in the opposite direction, however many frames it took, so a pulse
 * that ramps counts like an abrupt one (RV-cr-1-12). Two transitions are a flash. A window (341 x 256 px, every 32 px)
 * has n flashes in a second when 25% of its pixels each had n in the last 60 frames. That does not ask them to flash
 * together, so it can only count too many. A pixel whose colour did not change since the last frame cannot make a
 * transition, so only changed pixels are read.
 */
export function flashScanner(): any {
  const W = 1280, H = 720, N = W * H, WW = 341, WH = 256, STEP = 32, AREA = 0.25 * WW * WH, SECOND = 60, MOST = 61;
  const LUT = new Float32Array(256).map((_, i) => (i / 255 <= 0.04045 ? i / 255 / 12.92 : ((i / 255 + 0.055) / 1.055) ** 2.4));
  const wins: [number, number][] = [];
  for (let y = 0; y + WH <= H; y += STEP) for (let x = 0; x + WW <= W; x += STEP) wins.push([x, y]);
  const last = new Uint32Array(N);
  const redAt = new Int32Array(N).fill(-1000); // the last frame before this one in which the pixel was a saturated red
  const sum = new Int32Array((W + 1) * (H + 1));
  let frames = 0;
  const track = () => ({
    lo: new Float32Array(N), hi: new Float32Array(N), dir: new Int8Array(N),
    /** Transitions of each pixel in the last second, and how many pixels have at least c of them. */
    count: new Uint8Array(N), atLeast: new Int32Array(MOST + 2),
    recent: [] as Int32Array[], now: new Int32Array(N), n: 0,
    most: wins.map(() => 0),
    /** Per window: the largest share of its pixels with more than 3 flashes in one second, and the frame. */
    peak: wins.map(() => 0), peakAt: wins.map(() => -1),
  });
  type Track = ReturnType<typeof track>;
  const general = track();
  const red = track();
  const settle = (t: Track) => {
    t.recent.push(t.now.slice(0, t.n));
    if (t.recent.length > SECOND) for (const p of t.recent.shift()!) t.atLeast[t.count[p]!--]!--;
    if (t.n === 0) return; // no count rose, so no window can rise
    if (t.atLeast[7]! > 0) { // the 4th flash: 2 x 4 - 1 transitions, as below
      for (let y = 0; y < H; y++) {
        const above = y * (W + 1) + 1, here = above + W + 1, from = y * W;
        for (let x = 0, row = 0; x < W; x++) {
          if (t.count[from + x]! >= 7) row++;
          sum[here + x] = sum[above + x]! + row;
        }
      }
      wins.forEach(([x, y], w) => {
        const s = (sum[(y + WH) * (W + 1) + x + WW]! - sum[y * (W + 1) + x + WW]! - sum[(y + WH) * (W + 1) + x]! + sum[y * (W + 1) + x]!) / (WW * WH);
        if (s > t.peak[w]!) (t.peak[w] = s), (t.peakAt[w] = frames);
      });
    }
    // a window's flashes: the largest n for which enough pixels have 2n - 1 transitions or more
    for (let n = 1; 2 * n - 1 <= MOST && t.atLeast[2 * n - 1]! >= AREA; n++) {
      if (t.most.every((m) => m >= n)) continue;
      const min = 2 * n - 1;
      for (let y = 0; y < H; y++) {
        const above = y * (W + 1) + 1, here = above + W + 1, from = y * W;
        for (let x = 0, row = 0; x < W; x++) {
          if (t.count[from + x]! >= min) row++;
          sum[here + x] = sum[above + x]! + row;
        }
      }
      wins.forEach(([x, y], w) => {
        const s = sum[(y + WH) * (W + 1) + x + WW]! - sum[y * (W + 1) + x + WW]! - sum[(y + WH) * (W + 1) + x]! + sum[y * (W + 1) + x]!;
        if (s >= AREA && n > t.most[w]!) t.most[w] = n;
      });
    }
  };
  const hit = (t: Track, p: number, dir: 1 | -1) => {
    t.dir[p] = dir;
    t.now[t.n++] = p;
    t.atLeast[++t.count[p]!]!++;
  };
  return {
    push(rgba) {
      const px = new Uint32Array(rgba.buffer, rgba.byteOffset, N);
      general.n = red.n = 0;
      for (let p = 0; p < N; p++) {
        const v = px[p]!, was = last[p]!;
        if (v === was && frames > 0) continue;
        last[p] = v;
        const r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
        const l = 0.2126 * LUT[r]! + 0.7152 * LUT[g]! + 0.0722 * LUT[b]!;
        const s = r > g + b ? ((r - g - b) * 320) / 255 : 0;
        if (frames === 0) {
          general.lo[p] = general.hi[p] = l;
          red.lo[p] = red.hi[p] = s;
          continue;
        }
        if (l < general.lo[p]!) general.lo[p] = l;
        if (l > general.hi[p]!) general.hi[p] = l;
        if (general.dir[p] !== 1 && l - general.lo[p]! >= 0.1 && general.lo[p]! < 0.8) hit(general, p, 1), (general.hi[p] = l);
        else if (general.dir[p] !== -1 && general.hi[p]! - l >= 0.1 && l < 0.8) hit(general, p, -1), (general.lo[p] = l);
        // a change counts as red while the pixel is, or was within the last second, a saturated red
        const wr = was & 255, wsum = wr + ((was >> 8) & 255) + ((was >> 16) & 255);
        if (wsum > 0 && wr / wsum >= 0.8) redAt[p] = frames - 1;
        if (s < red.lo[p]!) red.lo[p] = s;
        if (s > red.hi[p]!) red.hi[p] = s;
        const isRed = (r > 0 && r / (r + g + b) >= 0.8) || frames - redAt[p]! < SECOND;
        if (isRed && red.dir[p] !== 1 && s - red.lo[p]! > 20) hit(red, p, 1), (red.hi[p] = s);
        else if (isRed && red.dir[p] !== -1 && red.hi[p]! - s > 20) hit(red, p, -1), (red.lo[p] = s);
      }
      settle(general);
      settle(red);
      frames++;
    },
    mask: (kind: string) => (kind === 'red' ? red : general).count.map((c) => (c >= 7 ? 1 : 0)),
    result: () => ({
      wins, peak: { general: general.peak, red: red.peak }, peakAt: { general: general.peakAt, red: red.peakAt },
      frames,
      windows: wins.length,
      over: wins.filter((_, w) => general.most[w]! > 3 || red.most[w]! > 3).length,
      max: { general: Math.max(...general.most), red: Math.max(...red.most) },
      most: general.most.map((m, w) => Math.max(m, red.most[w]!)),
    }),
  };
}
