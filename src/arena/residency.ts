// Strip textures on demand (A-106, ADR-003 OPT-1): which strips each frame wants, a byte cap evicted by
// last-wanted time, and the counters the Task 3.a gate reads. Phaser-free: the texture manager is injected.
import type { GameState } from '../engine';
import { ANIMS, type Anim } from './assets';

/** A strip at full size (8 frames of 128 px): the placeholder set and a found runner drawn at 1.0x. */
export const STRIP_BYTES = 1024 * 128 * 4;
/**
 * Row 34: every runner in view is drawn, up to 200. A 0.5x figure covers 64 px of the 1280x720 canvas, so its strip is
 * kept at that size (512x64, a quarter of the bytes) and loses no pixel the canvas can show.
 */
export const CELL_STRIP_BYTES = 512 * 64 * 4;
/** The residency cap: 456 cell strips (57 MiB); with the 4 full placeholder strips the peak stays under 64 MB. */
export const CAP = 456;
export const CAP_BYTES = CAP * CELL_STRIP_BYTES;
export const CUT_WAIT_MS = 250;
export const PLACEHOLDER = 'PLACEHOLDER';
const TOP_N = 30; // the paced pack reshuffles ranks often: 30 run strips ahead of the drawn top 10 (A-191, Task 6.a)

export const keyOf = (roleId: string, anim: Anim): string => `${roleId}/${anim}`;
const FULL = '@1';
/** The full-size strip of a role, for a found runner drawn at 1.0x. */
export const fullKeyOf = (roleId: string, anim: Anim): string => `${keyOf(roleId, anim)}${FULL}`;
export const isFull = (key: string): boolean => key.endsWith(FULL) || key.startsWith(`${PLACEHOLDER}/`);
export const bytesOf = (key: string): number => (isFull(key) ? STRIP_BYTES : CELL_STRIP_BYTES);

export interface WantInput {
  state: GameState;
  participants: readonly { lane: number; roleId: string }[];
  /** Lanes by rank. */
  ranked: readonly number[];
  /** Lanes drawn this frame. */
  drawn: readonly number[];
  /** A find target. */
  target: number | null;
  /** Each drawn lane's animation this frame, so idle, victory and defeat load as they start. */
  drawnAnims: readonly { lane: number; anim: Anim }[];
  /** The lane drawn at 1.0x (a found runner), which also wants its full-size strip. */
  zoomed?: number | null;
  /** WI-20261225-03: this role is a still, so one texture (kept as idle) serves its every animation. */
  still?: (roleId: string) => boolean;
}

/** AC-FE-07 a: the strips wanted this frame, without duplicates. */
export function wantedStrips(i: WantInput): string[] {
  const out = new Set<string>();
  const texOf = (roleId: string, anim: Anim): Anim => (i.still?.(roleId) ? 'idle' : anim);
  const add = (lanes: readonly number[], anim: Anim) => {
    for (const l of lanes) {
      const p = i.participants[l];
      if (p) out.add(keyOf(p.roleId, texOf(p.roleId, anim)));
    }
  };
  const top = i.ranked.slice(0, TOP_N);
  // Row 34: the found runner's full strip, then every drawn lane's own animation in priority order (followed, leader, rank).
  const z = i.zoomed ?? null;
  const zp = z === null ? undefined : i.participants[z];
  const zAnim = i.drawnAnims.find((d) => d.lane === z)?.anim;
  if (zp && zAnim && i.state !== 'SETUP') out.add(fullKeyOf(zp.roleId, texOf(zp.roleId, zAnim)));
  if (i.state !== 'SETUP') for (const d of i.drawnAnims) add([d.lane], d.anim);
  if (i.state === 'READY' || i.state === 'START_COUNTDOWN') {
    add(i.drawn, 'run');
    add(top, 'run');
  } else if (i.state === 'RACING') {
    add(i.drawn, 'run');
    add(top, 'run');
    if (i.target !== null) add([i.target], 'run');
  }
  return [...out];
}

/** AC-FE-07 e: a cut starts when its target's texture is ready or 250 ms after the request. */
export const cutReady = (ready: boolean, requestedAtMs: number, nowMs: number): boolean =>
  ready || nowMs - requestedAtMs >= CUT_WAIT_MS;

export interface TextureHost {
  /** Makes a strip texture from the bytes; resolves once it exists. */
  create(key: string, blob: Blob): Promise<void>;
  remove(key: string): void;
  /** Sum of width x height x 4 over every texture in the manager. */
  totalBytes(): number;
}

export class Residency {
  popInFrames = 0;
  finishPlaceholderFrames = 0;
  peakTextureBytes = 0;
  uploadLongFrames = 0;
  private frame = 0;
  private createdSinceFrame = false;
  /** Resident strip -> last frame it was wanted. Map order is insertion order, so ties evict the older strip. */
  private readonly resident = new Map<string, number>();
  private readonly pending = new Set<string>();
  private readonly broken = new Set<string>();
  private closed = false;
  /** Bumped by reset: a create from an earlier generation is removed when it lands (WI-20261222-01 FR-175). */
  private gen = 0;

  constructor(
    private readonly host: TextureHost,
    private readonly blobFor: (roleId: string, anim: Anim) => Blob | undefined,
  ) {}

  /** The placeholder set stays resident outside the cap. */
  async loadPlaceholder(blobFor: (anim: Anim) => Blob | Promise<Blob>): Promise<void> {
    await Promise.all(ANIMS.map(async (a) => this.host.create(keyOf(PLACEHOLDER, a), await blobFor(a))));
    this.createdSinceFrame = true;
  }

  get residentCount(): number {
    return this.resident.size;
  }

  isReady(key: string): boolean {
    return this.resident.has(key);
  }

  /** Marks this frame's wanted strips and requests every one without a texture, evicting as needed. */
  update(wanted: readonly string[]): void {
    if (this.closed) return;
    const now = ++this.frame;
    for (const k of wanted) if (this.resident.has(k)) this.resident.set(k, now);
    for (const k of wanted) {
      if (this.resident.has(k) || this.pending.has(k) || this.broken.has(k)) continue;
      const base = k.endsWith(FULL) ? k.slice(0, -FULL.length) : k;
      const slash = base.lastIndexOf('/');
      const blob = this.blobFor(base.slice(0, slash), base.slice(slash + 1) as Anim);
      if (!blob) continue; // a failed role: drawn with the placeholder, never requested
      let room = true;
      while (this.used() + bytesOf(k) > CAP_BYTES) if (!this.evictOne(now)) { room = false; break; }
      if (!room) return;
      this.pending.add(k);
      const gen = this.gen;
      this.host.create(k, blob).then(
        () => {
          this.pending.delete(k);
          if (this.closed) return; // destroyed while in flight (RV-FE-10)
          if (gen !== this.gen) return this.host.remove(k); // made from the last theme's bytes
          this.resident.set(k, now);
          this.createdSinceFrame = true;
        },
        (e: unknown) => {
          this.pending.delete(k);
          if (this.closed || gen !== this.gen) return;
          this.broken.add(k);
          console.warn(`arena: texture ${k} failed: ${e instanceof Error ? e.message : String(e)}`);
        },
      );
    }
  }

  private used(): number {
    let sum = 0;
    for (const k of this.resident.keys()) sum += bytesOf(k);
    for (const k of this.pending) sum += bytesOf(k);
    return sum;
  }

  /** Removes the strip with the oldest last-wanted time, never one wanted this frame. */
  private evictOne(now: number): boolean {
    let oldest: string | null = null;
    let at = now;
    for (const [k, t] of this.resident) {
      if (t < at) {
        oldest = k;
        at = t;
      }
    }
    if (oldest === null) return false;
    this.resident.delete(oldest);
    this.host.remove(oldest);
    return true;
  }

  /** Row 37: true when every drawn, non-failed role has the strip of its wanted animation resident (start-line hold). */
  allReady(entries: readonly { roleId: string; anim: Anim }[], failed: ReadonlySet<string>): boolean {
    // A strip whose texture creation failed is excused like a failed role, or the hold never releases (RV-FE-S2-05).
    return entries.every((e) => {
      const k = keyOf(e.roleId, e.anim);
      return failed.has(e.roleId) || this.resident.has(k) || this.broken.has(k);
    });
  }

  /** AC-FE-07 c: counts a frame in which a drawn, non-failed role shows the placeholder. */
  /**
   * AC-FE-15 e: a frame with a drawn role on the placeholder counts as pop-in, except within 250 ms after that
   * runner's animation change at its crossing or at FINISHED (`msSinceFinishChange`), which counts apart.
   */
  shown(entries: readonly { roleId: string; anim: Anim; msSinceFinishChange: number | null }[], failed: ReadonlySet<string>): void {
    const popped = entries.filter((e) => !failed.has(e.roleId) && !this.resident.has(keyOf(e.roleId, e.anim)));
    if (popped.length === 0) return;
    if (popped.every((e) => e.msSinceFinishChange !== null && e.msSinceFinishChange < CUT_WAIT_MS)) this.finishPlaceholderFrames++;
    else this.popInFrames++;
  }

  /** AC-FE-07 d, f: called once per frame with that frame's duration. */
  endFrame(frameMs: number): void {
    this.peakTextureBytes = Math.max(this.peakTextureBytes, this.host.totalBytes());
    if (frameMs > 50 && this.createdSinceFrame) this.uploadLongFrames++;
    this.createdSinceFrame = false;
  }

  /** A theme pick (FR-175): drops every role strip, keeps the placeholder set, forgets broken strips; stays open. */
  reset(): void {
    this.gen++;
    for (const k of this.resident.keys()) this.host.remove(k);
    this.resident.clear();
    this.broken.clear();
  }

  /** Removes every strip this residency created (destroy). */
  clear(): void {
    this.closed = true;
    for (const k of this.resident.keys()) this.host.remove(k);
    for (const a of ANIMS) this.host.remove(keyOf(PLACEHOLDER, a));
    this.resident.clear();
  }
}
