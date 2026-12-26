import { describe, expect, it, vi } from 'vitest';
import type { Anim } from './assets';
import { bytesOf, CAP, CAP_BYTES, CELL_STRIP_BYTES, cutReady, fullKeyOf, keyOf, Residency, STRIP_BYTES, wantedStrips, type TextureHost, type WantInput } from './residency';

const participants = Array.from({ length: 60 }, (_, lane) => ({ lane, roleId: `R${String(lane).padStart(3, '0')}` }));
const lanes = (n: number, from = 0) => Array.from({ length: n }, (_, i) => from + i);
const input = (over: Partial<WantInput>): WantInput => ({
  state: 'RACING',
  participants,
  ranked: lanes(60),
  drawn: lanes(10),
  target: null,
  drawnAnims: [],
  ...over,
});

/** Fake texture manager: create resolves when the test says so, or at once. */
class FakeHost implements TextureHost {
  textures = new Map<string, number>();
  removed: string[] = [];
  waiting: (() => void)[] = [];
  auto = true;
  create(key: string): Promise<void> {
    return new Promise((res) => {
      const done = () => {
        this.textures.set(key, bytesOf(key));
        res();
      };
      if (this.auto) done();
      else this.waiting.push(done);
    });
  }
  remove(key: string) {
    this.textures.delete(key);
    this.removed.push(key);
  }
  totalBytes() {
    return [...this.textures.values()].reduce((a, b) => a + b, 0);
  }
}
const blob = new Blob(['x']);
const flush = () => new Promise((r) => setTimeout(r, 0));

describe('wanted strips per state (AC-FE-07 a)', () => {
  it('row 34: cell strips are kept at the 0.5x size the canvas draws (512x64), a found runner\'s at full size; with the 4 placeholder strips the peak stays within 64 MB', () => {
    expect(CELL_STRIP_BYTES).toBe(512 * 64 * 4);
    expect(bytesOf(keyOf('R1', 'run'))).toBe(CELL_STRIP_BYTES);
    expect(bytesOf(fullKeyOf('R1', 'run'))).toBe(STRIP_BYTES);
    expect(CAP).toBe(CAP_BYTES / CELL_STRIP_BYTES);
    expect(CAP).toBeGreaterThanOrEqual(400); // run and idle for 200 runners in view
    expect(CAP_BYTES + 4 * STRIP_BYTES).toBeLessThanOrEqual(64e6);
  });

  it('row 34: a found runner (1.0x) also wants its full-size strip', () => {
    const w = wantedStrips(input({ drawn: [40, 41], zoomed: 41, drawnAnims: [{ lane: 41, anim: 'run' }] }));
    expect(w[0]).toBe(fullKeyOf(participants[41]!.roleId, 'run'));
    expect(w).toContain(keyOf(participants[41]!.roleId, 'run'));
  });

  it('READY (row 34): idle for every drawn lane first, in priority order, then run for the drawn and the top 30', () => {
    const drawn = [7, 3, ...lanes(40, 10)];
    const w = wantedStrips(input({ state: 'READY', drawn, drawnAnims: drawn.map((lane) => ({ lane, anim: 'idle' as const })) }));
    expect(w.slice(0, drawn.length)).toEqual(drawn.map((l) => keyOf(participants[l]!.roleId, 'idle')));
    expect(w.filter((k) => k.endsWith('/run'))).toHaveLength(50); // lanes 0 to 49: drawn 3, 7, 10 to 49 and the top 30
  });

  it('START_COUNTDOWN: idle for the drawn, run for drawn and top 30', () => {
    const w = wantedStrips(input({ state: 'START_COUNTDOWN', drawnAnims: lanes(10).map((lane) => ({ lane, anim: 'idle' as const })) }));
    expect(w.filter((k) => k.endsWith('/idle'))).toHaveLength(10);
    expect(w.filter((k) => k.endsWith('/run'))).toHaveLength(30);
  });

  it('RACING: run for drawn, top 30 and the target; nothing else', () => {
    const w = wantedStrips(input({ drawn: [40, 41], target: 55 }));
    expect(new Set(w)).toEqual(new Set([...lanes(30), 40, 41, 55].map((l) => keyOf(participants[l]!.roleId, 'run'))));
  });

  it('RACING and after: each drawn lane own animation (victory, idle after crossing, defeat at FINISHED) (AC-FE-15 a)', () => {
    const w = wantedStrips(input({ state: 'FINISHED', drawn: [3, 4, 5], drawnAnims: [{ lane: 4, anim: 'victory' }, { lane: 3, anim: 'defeat' }, { lane: 5, anim: 'defeat' }] }));
    expect(w.sort()).toEqual([keyOf('R003', 'defeat'), keyOf('R004', 'victory'), keyOf('R005', 'defeat')]);
  });

  it('WI-20261225-03 AC-FE-02: a stand-in wants one texture whatever its animation, a role with its own art package one per animation, and a found runner the full one too', () => {
    const w = wantedStrips(input({ drawn: [40, 41], zoomed: 41, still: (id) => id !== 'R040', drawnAnims: [{ lane: 40, anim: 'run' }, { lane: 41, anim: 'victory' }] }));
    expect(w[0]).toBe(fullKeyOf('R041', 'idle'));
    expect(new Set(w.slice(1))).toEqual(new Set([...lanes(30), 41].map((l) => keyOf(participants[l]!.roleId, 'idle')).concat(keyOf('R040', 'run'))));
    expect(w).toHaveLength(33);
  });

  it('SETUP wants nothing', () => {
    expect(wantedStrips(input({ state: 'SETUP' }))).toEqual([]);
  });
});

describe('residency (AC-FE-07 b to f)', () => {
  const blobFor = (roleId: string) => (roleId === 'BAD' ? undefined : blob);
  const keys = (n: number, from = 0) => lanes(n, from).map((i) => keyOf(`R${i}`, 'run'));

  it('b (row 34): never more than CAP (112, within 64 MB with the placeholders) resident; evicts the oldest last-wanted; never a strip wanted this frame', async () => {
    const host = new FakeHost();
    const r = new Residency(host, blobFor);
    r.update(keys(CAP - 8));
    await flush();
    r.update(keys(10, CAP - 8)); // CAP + 2 wanted over two frames; frame 1's are older
    await flush();
    expect(host.textures.size).toBe(CAP);
    expect(host.removed).toEqual([keyOf('R0', 'run'), keyOf('R1', 'run')]);
    // Refresh R5 so it is not the oldest, then add one more: R2 goes, not R5.
    r.update([keyOf('R5', 'run')]);
    r.update([keyOf('R999', 'run')]);
    await flush();
    expect(host.removed.at(-1)).toBe(keyOf('R2', 'run'));
    // CAP + 1 wanted in one frame: nothing wanted this frame is removed, so one waits.
    const before = host.removed.length;
    r.update(keys(CAP + 1, 200));
    await flush();
    expect(host.textures.size).toBeLessThanOrEqual(CAP);
    for (const k of host.removed.slice(before)) expect(keys(CAP + 1, 200)).not.toContain(k);
  });

  it('b (RV-FE-04): wanting a resident strip refreshes its last-wanted time, so the first-inserted strip is kept', async () => {
    const host = new FakeHost();
    const r = new Residency(host, blobFor);
    r.update(keys(CAP)); // frame 1: R0 inserted first
    await flush();
    r.update([keyOf('R0', 'run')]); // frame 2: R0 wanted again
    r.update([keyOf('R999', 'run')]); // frame 3: one eviction
    await flush();
    expect(host.removed).toEqual([keyOf('R1', 'run')]); // without the refresh, insertion order would evict R0
    expect(host.textures.has(keyOf('R0', 'run'))).toBe(true);
  });

  it('b (RV-FE-04): with every resident strip wanted this frame, none is removed and the new one waits', async () => {
    const host = new FakeHost();
    const r = new Residency(host, blobFor);
    r.update(keys(CAP));
    await flush();
    r.update([...keys(CAP), keyOf('R999', 'run')]);
    r.update([...keys(CAP), fullKeyOf('R998', 'run')]); // a full strip needs 4 cell slots: it waits too
    await flush();
    expect(host.removed).toEqual([]);
    expect(host.textures.has(keyOf('R999', 'run'))).toBe(false);
    expect(host.textures.has(fullKeyOf('R998', 'run'))).toBe(false);
    expect(host.textures.size).toBe(CAP);
  });

  it('RV-FE-10: after clear() (destroy) a create still in flight is dropped quietly and nothing new is requested', async () => {
    const host = new FakeHost();
    host.auto = false;
    const r = new Residency(host, blobFor);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    let failNext = true;
    host.create = (key: string) =>
      new Promise<void>((res, rej) => host.waiting.push(() => (failNext ? rej(new Error('game destroyed')) : (host.textures.set(key, STRIP_BYTES), res()))));
    r.update(keys(2));
    r.clear();
    host.waiting.forEach((f) => f());
    await flush();
    expect(warn).not.toHaveBeenCalled();
    expect(r.residentCount).toBe(0);
    failNext = false;
    r.update(keys(3, 10));
    expect(host.waiting).toHaveLength(2); // no new request after clear()
    warn.mockRestore();
  });

  it('b: the placeholder set is outside the cap', async () => {
    const host = new FakeHost();
    const r = new Residency(host, blobFor);
    await r.loadPlaceholder((a: Anim) => blob);
    r.update(keys(CAP));
    await flush();
    expect(host.textures.size).toBe(CAP + 4);
    expect(host.removed).toEqual([]);
  });

  it('c: pop-in counts frames with a non-failed drawn role on the placeholder; failed roles never count', async () => {
    const host = new FakeHost();
    host.auto = false;
    const r = new Residency(host, blobFor);
    const failed = new Set(['BAD']);
    r.update([keyOf('R1', 'run')]);
    r.shown([{ roleId: 'BAD', anim: 'run', msSinceFinishChange: null }], failed);
    expect(r.popInFrames).toBe(0);
    r.shown([{ roleId: 'R1', anim: 'run', msSinceFinishChange: null }, { roleId: 'BAD', anim: 'run', msSinceFinishChange: null }], failed);
    expect(r.popInFrames).toBe(1);
    host.waiting.forEach((f) => f());
    await flush();
    expect(r.isReady(keyOf('R1', 'run'))).toBe(true);
    r.shown([{ roleId: 'R1', anim: 'run', msSinceFinishChange: null }], failed);
    expect(r.popInFrames).toBe(1);
  });

  it('row 37: the start line holds until every drawn, non-failed role has its wanted strip resident', async () => {
    const host = new FakeHost();
    host.auto = false;
    const r = new Residency(host, blobFor);
    const failed = new Set(['BAD']);
    const drawn = [{ roleId: 'R1', anim: 'idle' as const }, { roleId: 'BAD', anim: 'idle' as const }];
    expect(r.allReady([], failed)).toBe(true);
    r.update([keyOf('R1', 'idle')]);
    expect(r.allReady(drawn, failed)).toBe(false);
    host.waiting.forEach((f) => f());
    await flush();
    expect(r.allReady(drawn, failed)).toBe(true);
    expect(r.allReady([{ roleId: 'R1', anim: 'run' }], failed)).toBe(false);
  });

  it('RV-FE-S2-05: a strip whose texture creation fails does not hold the start line', async () => {
    const host = new FakeHost();
    host.create = () => Promise.reject(new Error('decode failed'));
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const r = new Residency(host, blobFor);
    r.update([keyOf('R1', 'idle')]);
    await flush();
    expect(r.allReady([{ roleId: 'R1', anim: 'idle' }], new Set())).toBe(true);
    warn.mockRestore();
  });

  it('AC-FE-15 e: within 250 ms after a runner animation change at its crossing or at FINISHED a placeholder counts apart', () => {
    const host = new FakeHost();
    host.auto = false;
    const r = new Residency(host, blobFor);
    const at = (ms: number | null) => [{ roleId: 'R1', anim: 'victory' as const, msSinceFinishChange: ms }];
    r.shown(at(100), new Set());
    r.shown(at(249), new Set());
    expect([r.popInFrames, r.finishPlaceholderFrames]).toEqual([0, 2]);
    r.shown(at(250), new Set());
    expect([r.popInFrames, r.finishPlaceholderFrames]).toEqual([1, 2]);
    // one runner in its grace and another plain pop-in: the frame is a pop-in
    r.shown([...at(10), { roleId: 'R2', anim: 'run', msSinceFinishChange: null }], new Set());
    expect([r.popInFrames, r.finishPlaceholderFrames]).toEqual([2, 2]);
  });

  it('d: peakTextureBytes is the running maximum of the texture byte sum', async () => {
    const host = new FakeHost();
    const r = new Residency(host, blobFor);
    r.update(keys(3));
    await flush();
    r.endFrame(16);
    expect(r.peakTextureBytes).toBe(3 * CELL_STRIP_BYTES);
    host.textures.clear();
    r.endFrame(16);
    expect(r.peakTextureBytes).toBe(3 * CELL_STRIP_BYTES);
  });

  it('e: a cut starts when the texture is ready or 250 ms after the request', () => {
    expect(cutReady(true, 1000, 1001)).toBe(true);
    expect(cutReady(false, 1000, 1249)).toBe(false);
    expect(cutReady(false, 1000, 1250)).toBe(true);
  });

  it('f: uploadLongFrames counts frames over 50 ms in which a texture was created', async () => {
    const host = new FakeHost();
    const r = new Residency(host, blobFor);
    r.endFrame(80); // long, nothing created
    r.update(keys(1));
    await flush();
    r.endFrame(40); // created, not long
    r.update(keys(1, 1));
    await flush();
    r.endFrame(51); // created and long
    r.endFrame(70); // long, nothing created since
    expect(r.uploadLongFrames).toBe(1);
  });
});

describe('WI-20261222-01 AC-FE-03 b: reset on a theme pick (FR-175)', () => {
  const blobFor = () => new Blob(['x']);
  it('AC-FE-03 b: reset removes resident role strips, keeps the placeholder, stays open; strips load again after each of two switches', async () => {
    const host = new FakeHost();
    const r = new Residency(host, blobFor);
    await r.loadPlaceholder(() => new Blob(['p']));
    const want = [keyOf('V001', 'run'), keyOf('W076', 'idle')];
    for (let i = 0; i < 2; i++) {
      r.update(want);
      await flush();
      expect(want.every((k) => r.isReady(k))).toBe(true);
      r.reset();
      expect(r.residentCount).toBe(0);
      expect(host.textures.has(keyOf('V001', 'run'))).toBe(false);
      expect(host.textures.has(keyOf('PLACEHOLDER', 'run'))).toBe(true);
    }
    r.update(want);
    await flush();
    expect(want.every((k) => r.isReady(k))).toBe(true);
  });

  it('AC-FE-03 b: a create pending from before the reset is removed when it lands, then requested again', async () => {
    const host = new FakeHost();
    host.auto = false;
    const r = new Residency(host, blobFor);
    const k = keyOf('V001', 'run');
    r.update([k]);
    r.reset();
    host.waiting.shift()!();
    await flush();
    expect(r.isReady(k)).toBe(false);
    expect(host.textures.has(k)).toBe(false);
    r.update([k]);
    host.waiting.shift()!();
    await flush();
    expect(r.isReady(k)).toBe(true);
  });
});
