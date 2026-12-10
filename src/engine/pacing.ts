// Pacing (FR-34, BR-09, A-194): the base crossing seconds for a clock and a runner count, one value for every
// runner of a race. Reads only the clock and the count, never a role, name or lane.
// Only + - * / and comparisons, so the value is identical across browsers (FAQ Q-12).
//
// Table: RATIOS[preset][anchor] = base / clock, fitted so the median first finish is 90% of the clock.
// Regenerate (FAQ Q-13): CALIBRATE=1 pnpm exec vitest run --config vitest.stat.config.ts src/engine/stat/calibrate.stat.test.ts
// seeds: 2,000,000,000 + i; races per cell: 2,000; tolerance 0.2 points; calibrated: 2026-12-10 (401 s on the lane's Mac)
// Rerun whenever a constant in race.ts changes.

export const PRESET_SECONDS: readonly number[] = [30, 60, 90, 120, 180, 300];
export const ANCHOR_COUNTS: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 15, 20, 30, 50, 75, 100, 150, 200];

export const RATIOS: readonly (readonly number[])[] = [
  [0.900000, 0.909800, 0.915392, 0.918419, 0.920901, 0.922167, 0.924035, 0.924700, 0.927446, 0.929009, 0.930402, 0.932208, 0.935672, 0.939128, 0.941535, 0.943626, 0.946261, 0.947607], // 30 s
  [0.900000, 0.907356, 0.910448, 0.913036, 0.914643, 0.915821, 0.916410, 0.917763, 0.918918, 0.920358, 0.921332, 0.923444, 0.925717, 0.927587, 0.930418, 0.930987, 0.932634, 0.933850], // 60 s
  [0.900641, 0.905881, 0.908444, 0.910496, 0.911733, 0.912837, 0.913611, 0.914740, 0.915290, 0.916748, 0.917561, 0.918950, 0.921180, 0.923023, 0.924701, 0.925628, 0.927174, 0.928093], // 90 s
  [0.900000, 0.905047, 0.907410, 0.909222, 0.910070, 0.911112, 0.911829, 0.912402, 0.913309, 0.914241, 0.915438, 0.916409, 0.918117, 0.919799, 0.921319, 0.922090, 0.923501, 0.924267], // 120 s
  [0.900000, 0.904064, 0.906324, 0.907450, 0.908319, 0.908937, 0.909597, 0.910376, 0.910991, 0.911713, 0.912491, 0.913437, 0.914734, 0.916121, 0.917290, 0.918062, 0.919132, 0.919850], // 180 s
  [0.900000, 0.903210, 0.904606, 0.905752, 0.906582, 0.907029, 0.907734, 0.907980, 0.908561, 0.909034, 0.909610, 0.910312, 0.911309, 0.912527, 0.913433, 0.914014, 0.914685, 0.915339], // 300 s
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

/** Base crossing seconds: the ratio linear in clock seconds between presets, the 30 s or 300 s ratio outside them. */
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
