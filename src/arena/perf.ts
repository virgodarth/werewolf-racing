// Frame recorder for the Task 3.a harness (A-110): each requestAnimationFrame interval; median fps, and the
// 99th-percentile frame time (nearest rank) as the 1% low.
export const LONG_FRAME_MS = 50;
/** WI-20261211-01 AC-FE-20 (A-445 to A-447): the window after each lead banner, and the frame time counted as slow there. */
export const LEAD_WINDOW_MS = 500;
export const SLOW_FRAME_MS = 33;

/** One lead banner: its time, every frame time ending in the 500 ms after it, the worst, the count and longest run over 33 ms. */
export interface LeadWindow {
  atMs: number;
  frames: number[];
  worstMs: number;
  over33: number;
  longestRun33: number;
}

export const PERF_FIELDS = [
  'device',
  'medianFps',
  'low1Fps',
  'longFrames',
  'uploadLongFrames',
  'peakTextureBytes',
  'artBytes',
  'popInFrames',
  'finishPlaceholderFrames',
  'heapBytes',
  'drawnMean',
  'drawnMin',
  'visibleTagsMean',
  'tagCollisionFrames',
  'keyTagMissingFrames',
  'over20Share',
  'over50OtherFrames',
  'leaderFollowed50Share',
  'followedXShare',
  'longestPanMs',
  'sceneryTextureBytes',
  'racingFrames',
  'drawnMax',
  'stripCap',
  'mostCoveredMaxShare',
  'mostCoveredMeanShare',
  'mostCoveredRunners',
  'visibleTagsMax',
  'leadChanges',
  'leadBanners',
  'packSpreadMean',
  'packSpreadAt90',
  'leadWindows',
] as const;

export interface ArenaPerf {
  device: string;
  medianFps: number;
  low1Fps: number;
  longFrames: number;
  uploadLongFrames: number;
  peakTextureBytes: number;
  artBytes: number;
  popInFrames: number;
  finishPlaceholderFrames: number;
  heapBytes: number | null;
  /** Task 6.a (AC-FE-14 b), over RACING frames: drawn figures, visible tags, collisions and the A-200 shares. */
  drawnMean: number;
  drawnMin: number;
  visibleTagsMean: number;
  tagCollisionFrames: number;
  keyTagMissingFrames: number;
  /** A-200 (i): share of frames with a pair other than leader–followed over 20%. */
  over20Share: number;
  /** A-200 (ii): frames with a pair other than leader–followed over 50%. */
  over50OtherFrames: number;
  /** A-200 (iii, iv): share of frames with another runner followed in which leader and followed overlap over 50%. */
  leaderFollowed50Share: number;
  /** AC-FE-26 d: share of frames, from 2 s after GO until it reaches the line (row 39), with the followed runner at 35% to 45%. */
  followedXShare: number;
  longestPanMs: number;
  sceneryTextureBytes: number;
  racingFrames: number;
  /** Row 34: the most figures drawn in one RACING frame, and the strip residency cap. */
  drawnMax: number;
  stripCap: number;
  /** Row 35: of the RACING frames with any figure covered, the largest share one runner was the most covered, the mean share, and how many runners ever were. */
  mostCoveredMaxShare: number;
  mostCoveredMeanShare: number;
  mostCoveredRunners: number;
  /** Row 36: the most tags visible in one RACING frame. */
  visibleTagsMax: number;
  leadChanges: number;
  leadBanners: number;
  packSpreadMean: number;
  packSpreadAt90: number;
  leadWindows: LeadWindow[];
}

/** The arena counters perfResult reads. */
export interface ArenaCounters {
  uploadLongFrames: number;
  peakTextureBytes: number;
  popInFrames: number;
  finishPlaceholderFrames: number;
  racingFrames: number;
  drawnSum: number;
  drawnMin: number;
  visibleTagsSum: number;
  tagCollisionFrames: number;
  keyTagMissingFrames: number;
  over20Frames: number;
  over50OtherFrames: number;
  leaderFollowed50Frames: number;
  otherFollowedFrames: number;
  xShareFrames: number;
  xShareInside: number;
  longestPanMs: number;
  sceneryTextureBytes: number;
  drawnMax: number;
  stripCap: number;
  /** Row 35: of the RACING frames with any figure covered, the largest share one runner was the most covered, the mean share, and how many runners ever were. */
  mostCoveredMaxShare: number;
  mostCoveredMeanShare: number;
  mostCoveredRunners: number;
  visibleTagsMax: number;
  /** Option D (row 40): changes of leader and lead banners shown before the winner; the 1st-to-10th gap (track share). */
  leadChanges: number;
  leadBanners: number;
  packSpreadSum: number;
  packSpreadFrames: number;
  /** The gap when the leader first reaches 90% of the track; -1 if it never did before the winner. */
  packSpreadAt90: number;
}

/** The record the harness publishes at FINISHED as window.__arenaPerf, fields in PERF_FIELDS order (AC-FE-09 b). */
export function perfResult(
  device: string,
  recorder: PerfRecorder,
  stats: ArenaCounters,
  artBytes: number,
  heapBytes: number | null,
): ArenaPerf {
  const s = recorder.summary();
  return {
    device,
    medianFps: s.medianFps,
    low1Fps: s.low1Fps,
    longFrames: s.longFrames,
    uploadLongFrames: stats.uploadLongFrames,
    peakTextureBytes: stats.peakTextureBytes,
    artBytes,
    popInFrames: stats.popInFrames,
    finishPlaceholderFrames: stats.finishPlaceholderFrames,
    heapBytes,
    drawnMean: ratio(stats.drawnSum, stats.racingFrames),
    drawnMin: stats.drawnMin,
    visibleTagsMean: ratio(stats.visibleTagsSum, stats.racingFrames),
    tagCollisionFrames: stats.tagCollisionFrames,
    keyTagMissingFrames: stats.keyTagMissingFrames,
    over20Share: ratio(stats.over20Frames, stats.racingFrames),
    over50OtherFrames: stats.over50OtherFrames,
    leaderFollowed50Share: ratio(stats.leaderFollowed50Frames, stats.otherFollowedFrames),
    followedXShare: ratio(stats.xShareInside, stats.xShareFrames),
    longestPanMs: stats.longestPanMs,
    sceneryTextureBytes: stats.sceneryTextureBytes,
    racingFrames: stats.racingFrames,
    drawnMax: stats.drawnMax,
    stripCap: stats.stripCap,
    mostCoveredMaxShare: stats.mostCoveredMaxShare,
    mostCoveredMeanShare: stats.mostCoveredMeanShare,
    mostCoveredRunners: stats.mostCoveredRunners,
    visibleTagsMax: stats.visibleTagsMax,
    leadChanges: stats.leadChanges,
    leadBanners: stats.leadBanners,
    packSpreadMean: ratio(stats.packSpreadSum, stats.packSpreadFrames),
    packSpreadAt90: stats.packSpreadAt90,
    leadWindows: recorder.leadWindows(),
  };
}

const ratio = (a: number, b: number) => (b > 0 ? a / b : 0);

const rank = (sorted: number[], p: number) => sorted[Math.max(0, Math.ceil(p * sorted.length) - 1)] as number;

export class PerfRecorder {
  private readonly frames: number[] = [];
  private readonly windows: { atMs: number; frames: number[] }[] = [];

  /**
   * ms: the frame interval; at: the frame's end timestamp. A frame whose interval overlaps a lead window counts in it,
   * so a slow frame that starts inside the 500 ms and ends after it, or one freeze longer than 500 ms, is kept (RV-FE-S5-01).
   */
  frame(ms: number, at = -Infinity): void {
    this.frames.push(ms);
    const w = this.windows[this.windows.length - 1];
    if (w && at >= w.atMs && at - ms <= w.atMs + LEAD_WINDOW_MS) w.frames.push(ms);
  }

  banner(atMs: number): void {
    this.windows.push({ atMs, frames: [] });
  }

  leadWindows(): LeadWindow[] {
    return this.windows.map(({ atMs, frames }) => {
      let run = 0;
      let longestRun33 = 0;
      for (const f of frames) longestRun33 = Math.max(longestRun33, (run = f > SLOW_FRAME_MS ? run + 1 : 0));
      return { atMs, frames: [...frames], worstMs: Math.max(0, ...frames), over33: frames.filter((f) => f > SLOW_FRAME_MS).length, longestRun33 };
    });
  }

  get count(): number {
    return this.frames.length;
  }

  summary(): { medianFps: number; low1Fps: number; longFrames: number } {
    if (this.frames.length === 0) return { medianFps: 0, low1Fps: 0, longFrames: 0 };
    const sorted = [...this.frames].sort((a, b) => a - b);
    return {
      medianFps: 1000 / rank(sorted, 0.5),
      low1Fps: 1000 / rank(sorted, 0.99),
      longFrames: this.frames.filter((f) => f > LONG_FRAME_MS).length,
    };
  }
}
