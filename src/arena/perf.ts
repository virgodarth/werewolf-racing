// Frame recorder for the Task 3.a harness (A-110): each requestAnimationFrame interval; median fps, and the
// 99th-percentile frame time (nearest rank) as the 1% low.
export const LONG_FRAME_MS = 50;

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
}

/** The record the harness publishes at FINISHED as window.__arenaPerf, fields in PERF_FIELDS order (AC-FE-09 b). */
export function perfResult(
  device: string,
  recorder: PerfRecorder,
  stats: { uploadLongFrames: number; peakTextureBytes: number; popInFrames: number; finishPlaceholderFrames: number },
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
  };
}

const rank = (sorted: number[], p: number) => sorted[Math.max(0, Math.ceil(p * sorted.length) - 1)] as number;

export class PerfRecorder {
  private readonly frames: number[] = [];

  frame(ms: number): void {
    this.frames.push(ms);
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
