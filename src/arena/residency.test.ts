import { describe, expect, it, vi } from 'vitest';
import type { Anim } from './assets';
import { cutReady, keyOf, Residency, STRIP_BYTES, wantedStrips, type TextureHost, type WantInput } from './residency';

const participants = Array.from({ length: 60 }, (_, lane) => ({ lane, roleId: `R${String(lane).padStart(3, '0')}` }));
const lanes = (n: number, from = 0) => Array.from({ length: n }, (_, i) => from + i);
const input = (over: Partial<WantInput>): WantInput => ({
  state: 'RACING',
  participants,
  ranked: lanes(60),
  drawn: lanes(10),
  target: null,
  winnerLane: null,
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
        this.textures.set(key, STRIP_BYTES);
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
  it('READY: idle for lanes 0 to 9 and run for the start top 20', () => {
    const w = wantedStrips(input({ state: 'READY', drawn: [] }));
    expect(w.filter((k) => k.endsWith('/idle'))).toEqual(lanes(10).map((l) => keyOf(`R${String(l).padStart(3, '0')}`, 'idle')));
    expect(w.filter((k) => k.endsWith('/run'))).toHaveLength(20);
  });

  it('START_COUNTDOWN: idle for the drawn, run for drawn and top 20', () => {
    const w = wantedStrips(input({ state: 'START_COUNTDOWN' }));
    expect(w.filter((k) => k.endsWith('/idle'))).toHaveLength(10);
    expect(w.filter((k) => k.endsWith('/run'))).toHaveLength(20);
  });

  it('RACING: run for drawn, top 20 and the target; nothing else', () => {
    const w = wantedStrips(input({ drawn: [40, 41], target: 55 }));
    expect(new Set(w)).toEqual(new Set([...lanes(20), 40, 41, 55].map((l) => keyOf(participants[l]!.roleId, 'run'))));
  });

  it('after the winner: victory for the winner, defeat for every other drawn role', () => {
    const w = wantedStrips(input({ state: 'FINISHED', drawn: [3, 4, 5], winnerLane: 4 }));
    expect(w.sort()).toEqual([keyOf('R003', 'defeat'), keyOf('R004', 'victory'), keyOf('R005', 'defeat')]);
  });

  it('SETUP wants nothing', () => {
    expect(wantedStrips(input({ state: 'SETUP' }))).toEqual([]);
  });
});

describe('residency (AC-FE-07 b to f)', () => {
  const blobFor = (roleId: string) => (roleId === 'BAD' ? undefined : blob);
  const keys = (n: number, from = 0) => lanes(n, from).map((i) => keyOf(`R${i}`, 'run'));

  it('b: never more than 48 resident; evicts the oldest last-wanted; never a strip wanted this frame', async () => {
    const host = new FakeHost();
    const r = new Residency(host, blobFor);
    r.update(keys(40));
    await flush();
    r.update(keys(10, 40)); // 50 wanted over two frames; frame 1's first 40 are older
    await flush();
    expect(host.textures.size).toBe(48);
    expect(host.removed).toEqual([keyOf('R0', 'run'), keyOf('R1', 'run')]);
    // Refresh R5 so it is not the oldest, then add one more: R2 goes, not R5.
    r.update([keyOf('R5', 'run')]);
    r.update([keyOf('R99', 'run')]);
    await flush();
    expect(host.removed.at(-1)).toBe(keyOf('R2', 'run'));
    // 49 wanted in one frame: nothing wanted this frame is removed, so one waits.
    const before = host.removed.length;
    r.update(keys(49, 100));
    await flush();
    expect(host.textures.size).toBeLessThanOrEqual(48);
    for (const k of host.removed.slice(before)) expect(keys(49, 100)).not.toContain(k);
  });

  it('b (RV-FE-04): wanting a resident strip refreshes its last-wanted time, so the first-inserted strip is kept', async () => {
    const host = new FakeHost();
    const r = new Residency(host, blobFor);
    r.update(keys(48)); // frame 1: R0..R47, R0 inserted first
    await flush();
    r.update([keyOf('R0', 'run')]); // frame 2: R0 wanted again
    r.update([keyOf('R99', 'run')]); // frame 3: one eviction
    await flush();
    expect(host.removed).toEqual([keyOf('R1', 'run')]); // without the refresh, insertion order would evict R0
    expect(host.textures.has(keyOf('R0', 'run'))).toBe(true);
  });

  it('b (RV-FE-04): with every resident strip wanted this frame, none is removed and the new one waits', async () => {
    const host = new FakeHost();
    const r = new Residency(host, blobFor);
    r.update(keys(48));
    await flush();
    r.update([...keys(48), keyOf('R99', 'run')]);
    await flush();
    expect(host.removed).toEqual([]);
    expect(host.textures.has(keyOf('R99', 'run'))).toBe(false);
    expect(host.textures.size).toBe(48);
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
    r.update(keys(48));
    await flush();
    expect(host.textures.size).toBe(52);
    expect(host.removed).toEqual([]);
  });

  it('c: pop-in counts frames with a non-failed drawn role on the placeholder; failed roles never count', async () => {
    const host = new FakeHost();
    host.auto = false;
    const r = new Residency(host, blobFor);
    const failed = new Set(['BAD']);
    r.update([keyOf('R1', 'run')]);
    r.shown([{ roleId: 'BAD', anim: 'run' }], failed, null);
    expect(r.popInFrames).toBe(0);
    r.shown([{ roleId: 'R1', anim: 'run' }, { roleId: 'BAD', anim: 'run' }], failed, null);
    expect(r.popInFrames).toBe(1);
    host.waiting.forEach((f) => f());
    await flush();
    expect(r.isReady(keyOf('R1', 'run'))).toBe(true);
    r.shown([{ roleId: 'R1', anim: 'run' }], failed, null);
    expect(r.popInFrames).toBe(1);
  });

  it('c: within 250 ms after the winner a placeholder counts as finishPlaceholderFrames, not pop-in', () => {
    const host = new FakeHost();
    host.auto = false;
    const r = new Residency(host, blobFor);
    const shown = [{ roleId: 'R1', anim: 'victory' as const }];
    r.shown(shown, new Set(), 100);
    r.shown(shown, new Set(), 249);
    expect([r.popInFrames, r.finishPlaceholderFrames]).toEqual([0, 2]);
    r.shown(shown, new Set(), 250);
    expect([r.popInFrames, r.finishPlaceholderFrames]).toEqual([1, 2]);
  });

  it('d: peakTextureBytes is the running maximum of the texture byte sum', async () => {
    const host = new FakeHost();
    const r = new Residency(host, blobFor);
    r.update(keys(3));
    await flush();
    r.endFrame(16);
    expect(r.peakTextureBytes).toBe(3 * 1024 * 128 * 4);
    host.textures.clear();
    r.endFrame(16);
    expect(r.peakTextureBytes).toBe(3 * 1024 * 128 * 4);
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
