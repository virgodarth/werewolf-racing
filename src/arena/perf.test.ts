import { describe, expect, it } from 'vitest';
import { LEAD_WINDOW_MS, LONG_FRAME_MS, perfResult, PerfRecorder, PERF_FIELDS, SLOW_FRAME_MS } from './perf';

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

  it('RV-FE-05: perfResult, which the harness publishes, carries exactly PERF_FIELDS in order, with heapBytes null when absent', () => {
    const r = new PerfRecorder();
    for (let i = 0; i < 100; i++) r.frame(1000 / 60);
    const stats = {
      uploadLongFrames: 2, peakTextureBytes: 27e6, popInFrames: 3, finishPlaceholderFrames: 1,
      racingFrames: 200, drawnSum: 1900, drawnMin: 8, visibleTagsSum: 1500, tagCollisionFrames: 0, keyTagMissingFrames: 0,
      over20Frames: 6, over50OtherFrames: 0, leaderFollowed50Frames: 2, otherFollowedFrames: 100,
      xShareFrames: 150, xShareInside: 148, longestPanMs: 390, sceneryTextureBytes: 0, drawnMax: 40, stripCap: 456, mostCoveredMaxShare: 0.1, mostCoveredMeanShare: 0.02, mostCoveredRunners: 50, visibleTagsMax: 30,
      leadChanges: 12, leadBanners: 5, packSpreadSum: 3, packSpreadFrames: 150, packSpreadAt90: 0.011,
    };
    const withHeap = perfResult('Mac', r, stats, 1036670, 20e6);
    expect(Object.keys(withHeap)).toEqual([...PERF_FIELDS]);
    expect(withHeap).toMatchObject({ device: 'Mac', uploadLongFrames: 2, peakTextureBytes: 27e6, artBytes: 1036670, popInFrames: 3, finishPlaceholderFrames: 1, heapBytes: 20e6, longFrames: 0 });
    expect(withHeap.medianFps).toBeCloseTo(60, 6);
    expect(perfResult('Safari', r, stats, 0, null).heapBytes).toBeNull();
  });

  it('AC-FE-14 b: the Task 6.a fields: drawn mean and minimum, tags, collisions, A-200 shares, x share, pan, scenery bytes', () => {
    const r = new PerfRecorder();
    r.frame(16);
    const stats = {
      uploadLongFrames: 0, peakTextureBytes: 0, popInFrames: 0, finishPlaceholderFrames: 0,
      racingFrames: 200, drawnSum: 1900, drawnMin: 8, visibleTagsSum: 1500, tagCollisionFrames: 1, keyTagMissingFrames: 0,
      over20Frames: 6, over50OtherFrames: 0, leaderFollowed50Frames: 2, otherFollowedFrames: 100,
      xShareFrames: 150, xShareInside: 147, longestPanMs: 390, sceneryTextureBytes: 0, drawnMax: 160, stripCap: 456, mostCoveredMaxShare: 0.1, mostCoveredMeanShare: 0.02, mostCoveredRunners: 50, visibleTagsMax: 30,
      leadChanges: 12, leadBanners: 5, packSpreadSum: 3, packSpreadFrames: 150, packSpreadAt90: 0.011,
    };
    expect(perfResult('Mac', r, stats, 0, null)).toMatchObject({
      drawnMean: 9.5, drawnMin: 8, visibleTagsMean: 7.5, tagCollisionFrames: 1, over20Share: 0.03, over50OtherFrames: 0,
      leaderFollowed50Share: 0.02, followedXShare: 0.98, longestPanMs: 390, sceneryTextureBytes: 0, racingFrames: 200, drawnMax: 160, stripCap: 456, mostCoveredMaxShare: 0.1, mostCoveredMeanShare: 0.02, mostCoveredRunners: 50, visibleTagsMax: 30,
      // option D (handoff row 40): lead changes, banners shown, 1st-to-10th gap before the winner and at the leader's 90%
      leadChanges: 12, leadBanners: 5, packSpreadMean: 0.02, packSpreadAt90: 0.011,
    });
  });

  it('the result carries the ten Task 3.a fields first, then the Task 6.a fields', () => {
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
      'leadWindows', // WI-20261211-01 AC-FE-20 a
    ]);
  });
});

describe('Task 6.a counters stay in the harness (RV-FE-S2-06, RV-FE-S2-07)', () => {
  const sources = import.meta.glob<string>(['/src/arena/arena.ts', '/src/arena/harness.ts', '/src/app/shell.ts'], { query: '?raw', import: 'default', eager: true });
  it('the O(n²) measure runs only when the harness asks; the app never does', () => {
    expect(sources['/src/arena/arena.ts']).toMatch(/if \(options\.measure && state === 'RACING' && !still\) measure\(/);
    expect(sources['/src/arena/harness.ts']).toMatch(/measure: true/);
    expect(sources['/src/app/shell.ts']).not.toMatch(/measure:/);
  });
  it('find=<rank> follows any rank 1 to 200, not only the top 10', () => {
    expect(sources['/src/arena/harness.ts']).toMatch(/rankOrder\(snap\.top10, snap\.positions\)\[findRank - 1\]/);
  });
});

describe('lead-change frame guard (WI-20261211-01 AC-FE-20 a, A-445 to A-447)', () => {
  it('keeps every frame time in the 500 ms after each lead banner, with the worst frame, frames over 33 ms and the longest run over 33 ms', () => {
    const r = new PerfRecorder();
    let t = 0;
    const step = (ms: number) => r.frame(ms, (t += ms));
    for (let i = 0; i < 10; i++) step(16);
    r.banner(t); // banner at 160 ms
    step(16);
    step(40);
    step(35);
    step(16);
    step(50);
    for (let i = 0; i < 30; i++) step(16); // past the 500 ms window
    step(90); // outside every window
    r.banner(t);
    step(16);
    const w = r.leadWindows();
    expect(w).toHaveLength(2);
    expect(w[0]!.atMs).toBe(160);
    expect(w[0]!.frames.slice(0, 5)).toEqual([16, 40, 35, 16, 50]);
    expect(w[0]).toMatchObject({ worstMs: 50, over33: 3, longestRun33: 2 });
    expect(w[1]).toMatchObject({ frames: [16], worstMs: 16, over33: 0, longestRun33: 0 });
    expect(LEAD_WINDOW_MS).toBe(500);
    expect(SLOW_FRAME_MS).toBe(33);
  });

  it('publishes leadWindows last in __arenaPerf; no banner gives an empty list', () => {
    const r = new PerfRecorder();
    r.frame(16, 16);
    expect(r.leadWindows()).toEqual([]);
    r.banner(32);
    r.frame(45, 32); // the frame at the banner's own tick is in its window (the harness opens it before recording)
    expect(r.leadWindows()[0]).toMatchObject({ frames: [45], worstMs: 45, over33: 1, longestRun33: 1 });
    expect(PERF_FIELDS[PERF_FIELDS.length - 1]).toBe('leadWindows');
  });

  it('RV-FE-S5-01: a frame that straddles the window end, and one freeze longer than 500 ms, are both kept', () => {
    const freeze = new PerfRecorder();
    freeze.banner(100);
    freeze.frame(16, 100);
    freeze.frame(600, 700); // starts at 100, inside; ends 100 ms past the window
    expect(freeze.leadWindows()[0]).toMatchObject({ frames: [16, 600], worstMs: 600, over33: 1 });
    let t = 0;
    const inside = new PerfRecorder();
    inside.banner(0);
    for (; t < 480; ) inside.frame(16, (t += 16));
    inside.frame(80, t + 80); // starts at 480, inside the window; ends at 560, after it
    expect(inside.leadWindows()[0]).toMatchObject({ worstMs: 80, over33: 1 });
    inside.frame(16, t + 96); // starts at 560: outside
    expect(inside.leadWindows()[0]!.frames.at(-1)).toBe(80);
  });

  it('RV-FE-S5-02: __arenaPerf publishes the recorder\'s own lead windows', () => {
    const r = new PerfRecorder();
    r.banner(0);
    r.frame(16, 16);
    r.frame(48, 64);
    r.banner(1000);
    r.frame(20, 1020);
    const stats = {
      uploadLongFrames: 0, peakTextureBytes: 0, popInFrames: 0, finishPlaceholderFrames: 0,
      racingFrames: 1, drawnSum: 0, drawnMin: 0, visibleTagsSum: 0, tagCollisionFrames: 0, keyTagMissingFrames: 0,
      over20Frames: 0, over50OtherFrames: 0, leaderFollowed50Frames: 0, otherFollowedFrames: 0,
      xShareFrames: 0, xShareInside: 0, longestPanMs: 0, sceneryTextureBytes: 0, drawnMax: 0, stripCap: 0, mostCoveredMaxShare: 0, mostCoveredMeanShare: 0, mostCoveredRunners: 0, visibleTagsMax: 0,
      leadChanges: 2, leadBanners: 2, packSpreadSum: 0, packSpreadFrames: 0, packSpreadAt90: 0,
    };
    const out = perfResult('Mac', r, stats, 0, null);
    expect(out.leadWindows).toHaveLength(2);
    expect(out.leadWindows).toEqual(r.leadWindows());
    expect(out.leadWindows.length).toBe(out.leadBanners);
  });
});
