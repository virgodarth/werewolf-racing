// Strip textures on demand (A-106, ADR-003 OPT-1): which strips each frame wants, a 48-strip cap evicted by
// last-wanted time, and the counters the Task 3.a gate reads. Phaser-free: the texture manager is injected.
import type { GameState } from '../engine';
import { ANIMS, type Anim } from './assets';

export const CAP = 48;
export const STRIP_BYTES = 1024 * 128 * 4;
export const CUT_WAIT_MS = 250;
export const PLACEHOLDER = 'PLACEHOLDER';
const TOP_N = 30; // the paced pack reshuffles ranks often: 30 run strips ahead of the drawn top 10 (A-191, Task 6.a)
const START_DRAWN = 10;

export const keyOf = (roleId: string, anim: Anim): string => `${roleId}/${anim}`;

export interface WantInput {
  state: GameState;
  participants: readonly { lane: number; roleId: string }[];
  /** Lanes by rank. */
  ranked: readonly number[];
  /** Lanes drawn this frame. */
  drawn: readonly number[];
  /** A find target. */
  target: number | null;
  /** Each drawn lane's animation this frame (RACING and after), so victory, idle and defeat load as they start. */
  drawnAnims: readonly { lane: number; anim: Anim }[];
}

/** AC-FE-07 a: the strips wanted this frame, without duplicates. */
export function wantedStrips(i: WantInput): string[] {
  const out = new Set<string>();
  const add = (lanes: readonly number[], anim: Anim) => {
    for (const l of lanes) {
      const p = i.participants[l];
      if (p) out.add(keyOf(p.roleId, anim));
    }
  };
  const top = i.ranked.slice(0, TOP_N);
  const after = i.state === 'RACING' || i.state === 'FINISHED' || i.state === 'WINNER_CELEBRATION';
  for (const d of after ? i.drawnAnims : []) add([d.lane], d.anim);
  if (i.state === 'READY') {
    add(i.participants.slice(0, START_DRAWN).map((p) => p.lane), 'idle');
    add(top, 'run');
  } else if (i.state === 'START_COUNTDOWN') {
    add(i.drawn, 'idle');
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
      const slash = k.lastIndexOf('/');
      const blob = this.blobFor(k.slice(0, slash), k.slice(slash + 1) as Anim);
      if (!blob) continue; // a failed role: drawn with the placeholder, never requested
      if (this.resident.size + this.pending.size >= CAP && !this.evictOne(now)) return;
      this.pending.add(k);
      this.host.create(k, blob).then(
        () => {
          this.pending.delete(k);
          if (this.closed) return; // destroyed while in flight (RV-FE-10)
          this.resident.set(k, now);
          this.createdSinceFrame = true;
        },
        (e: unknown) => {
          this.pending.delete(k);
          if (this.closed) return;
          this.broken.add(k);
          console.warn(`arena: texture ${k} failed: ${e instanceof Error ? e.message : String(e)}`);
        },
      );
    }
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

  /** Removes every strip this residency created (destroy). */
  clear(): void {
    this.closed = true;
    for (const k of this.resident.keys()) this.host.remove(k);
    for (const a of ANIMS) this.host.remove(keyOf(PLACEHOLDER, a));
    this.resident.clear();
  }
}
