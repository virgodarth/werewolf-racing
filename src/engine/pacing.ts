// Pacing (FR-34, BR-09, A-194): the base crossing seconds for a clock and a runner count, one value for every
// runner of a race. Reads only the clock and the count, never a role, name or lane.
// Only + - * / and comparisons, so the value is identical across browsers (FAQ Q-12).
//
// Table: RATIOS[preset][anchor] = base / clock, fitted so the median first finish is 90% of the clock.
// Regenerate (FAQ Q-13): CALIBRATE=1 pnpm exec vitest run --config vitest.stat.config.ts src/engine/stat/calibrate.stat.test.ts
// seeds: 2,000,000,000 + i; races per cell: 2,000; tolerance 0.2 points; calibrated: 2026-12-23 (874 s, seven presets; rows 30 to 300 s reprinted unchanged from 2026-12-11, suspense option D)
// Rerun whenever a constant in race.ts changes.

export const PRESET_SECONDS: readonly number[] = [30, 60, 90, 120, 180, 300, 600];
export const ANCHOR_COUNTS: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 30, 50, 75, 100, 150, 200];

export const RATIOS: readonly (readonly number[])[] = [
  [0.900000, 0.909611, 0.914777, 0.917694, 0.919411, 0.921321, 0.922251, 0.923446, 0.924999, 0.926484, 0.928178, 0.930028, 0.932449, 0.935371, 0.938085, 0.938919, 0.941099, 0.942274], // 30 s
  [0.900551, 0.907288, 0.910213, 0.911892, 0.913676, 0.914843, 0.915645, 0.916782, 0.917521, 0.919122, 0.919986, 0.921706, 0.923340, 0.925659, 0.927331, 0.928152, 0.930205, 0.930799], // 60 s
  [0.901046, 0.906005, 0.908216, 0.909415, 0.910803, 0.912021, 0.912811, 0.913901, 0.914616, 0.915579, 0.916527, 0.917903, 0.919519, 0.921323, 0.922585, 0.923713, 0.924786, 0.925770], // 90 s
  [0.900702, 0.905038, 0.907041, 0.908718, 0.909148, 0.910305, 0.911203, 0.911779, 0.912668, 0.913410, 0.914275, 0.915240, 0.916973, 0.918416, 0.919591, 0.920321, 0.921686, 0.922250], // 120 s
  [0.900679, 0.903949, 0.905891, 0.906942, 0.908059, 0.908440, 0.909217, 0.909634, 0.910415, 0.910878, 0.911647, 0.912406, 0.913588, 0.915150, 0.916132, 0.916750, 0.917574, 0.918300], // 180 s
  [0.900000, 0.902867, 0.904468, 0.905526, 0.906128, 0.906791, 0.907163, 0.907434, 0.908042, 0.908691, 0.909040, 0.909643, 0.910722, 0.911704, 0.912490, 0.913042, 0.913743, 0.914164], // 300 s
  [0.900000, 0.902164, 0.903183, 0.903934, 0.904293, 0.904706, 0.905032, 0.905236, 0.905578, 0.906002, 0.906531, 0.906918, 0.907494, 0.908328, 0.908846, 0.909185, 0.909647, 0.910074], // 600 s
];

/** base / clock at preset row `pi`, linear in the runner count between anchors (counts above 200 use 200). */
function ratioAt(pi: number, runners: number): number {
  const row = RATIOS[pi] as readonly number[];
  const last = ANCHOR_COUNTS.length - 1;
  if (runners >= (ANCHOR_COUNTS[last] as number)) return row[last] as number;
  if (runners <= (ANCHOR_COUNTS[0] as number)) return row[0] as number;
  let ai = 0;
  while ((ANCHOR_COUNTS[ai + 1] as number) < runners) ai++;
  const n0 = ANCHOR_COUNTS[ai] as number;
  const n1 = ANCHOR_COUNTS[ai + 1] as number;
  const r0 = row[ai] as number;
  const r1 = row[ai + 1] as number;
  return r0 + ((r1 - r0) * (runners - n0)) / (n1 - n0);
}

/** Base crossing seconds: the ratio linear in clock seconds between presets, the 30 s or 600 s ratio outside them. */
export function baseCrossSeconds(clockSeconds: number, runners: number): number {
  const last = PRESET_SECONDS.length - 1;
  if (clockSeconds <= (PRESET_SECONDS[0] as number)) return ratioAt(0, runners) * clockSeconds;
  if (clockSeconds >= (PRESET_SECONDS[last] as number)) return ratioAt(last, runners) * clockSeconds;
  let pi = 0;
  while ((PRESET_SECONDS[pi + 1] as number) < clockSeconds) pi++;
  const c0 = PRESET_SECONDS[pi] as number;
  const c1 = PRESET_SECONDS[pi + 1] as number;
  const r0 = ratioAt(pi, runners);
  const r1 = ratioAt(pi + 1, runners);
  return (r0 + ((r1 - r0) * (clockSeconds - c0)) / (c1 - c0)) * clockSeconds;
}
