import { describe, expect, it } from 'vitest';
import { LONG_FRAME_MS, PerfRecorder, PERF_FIELDS } from './perf';

describe('perf recorder (AC-FE-09 b, A-110)', () => {
  it('median fps from the median frame, 1% low from the 99th-percentile frame, long frames over 50 ms', () => {
    const r = new PerfRecorder();
    for (let i = 0; i < 980; i++) r.frame(1000 / 60);
    for (let i = 0; i < 19; i++) r.frame(25);
    r.frame(80);
    const s = r.summary();
    expect(s.medianFps).toBeCloseTo(60, 6);
    expect(s.low1Fps).toBeCloseTo(40, 6); // p99 by nearest rank: the 990th of 1,000 sorted frames, 25 ms
    expect(s.longFrames).toBe(1);
    expect(LONG_FRAME_MS).toBe(50);
  });

  it('an empty run reports zeros, not NaN', () => {
    expect(new PerfRecorder().summary()).toEqual({ medianFps: 0, low1Fps: 0, longFrames: 0 });
  });

  it('the result carries exactly the ten fields the gate reads', () => {
    expect(PERF_FIELDS).toEqual([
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
    ]);
  });
});
