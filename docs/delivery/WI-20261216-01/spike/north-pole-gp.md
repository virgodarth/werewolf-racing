# North Pole GP: build measurement (T-FE-09), 2026-12-16

Measured by the FE lane (WI-20261216-01, attempt 1, resumed on Brief v2) through the Web Audio API, as AC-FE-11 asks. It re-measures the orchestrator's pre-measurement (`north-pole-gp-premeasure.md`) and sets the gain stored in `src/app/audio/tunes.ts`.

**File:** `public/music/north-pole-gp.mp3`, 3,073,329 bytes, byte-identical to the copy Virgo placed in the main checkout (`cmp`). The lane copied it into its worktree and never edited it. It is not committed (Virgo's separate go).

**Method:** `audio.html` (`src/app/audio/harness.ts`) fetches the file through the app's own loader (`src/app/audio/loader.ts`, the one `fetch(` in the audio module) and decodes it with `OfflineAudioContext.decodeAudioData` at 48 kHz. The raw measures use the mono sum, (L + R) / 2, which is how the mono render downmixes. The bed is then rendered through the real mixer with the prepared buffer: the stored gain, plus a 10 ms fade at both ends of the decoded buffer. The figures come from `pnpm exec playwright test e2e/audio-levels.spec.ts` (exit 0), which writes them to `test-results/north-pole-gp.measure.json`.

## Raw file

| Measure | Value |
|---|---|
| Decoded length | 128.000 s, 6,144,000 frames at 48 kHz |
| Channels | 2 |
| RMS, mono sum | −13.00 dBFS |
| Sample peak, both channels | −1.25 dBFS |
| First and last sample above −60 dBFS | 0.000 s and 128.000 s: no silent edge |
| Edge samples, mono sum | first −0.0177, last −0.0247 |
| Gain to −21 dBFS RMS | −7.997 dB |

## Stored entry and the bed at that gain

| Item | Value |
|---|---|
| `gainDb` | −8.0, the measured −7.997 rounded to 0.1 dB |
| Loop points | `loopStart` 0, `loopEnd` 0 (the end of the decoded buffer): the whole file loops (A-452) |
| End fades | 10 ms at both ends of the decoded buffer, applied once after decode (`prepareFile`); the file itself is untouched |
| Bed RMS over one loop | −21.00 dBFS (AC-FE-11: −24 to −18) |
| Master peak, busiest permitted mix (the file, the crowd, C3 and three C7) | −2.65 dBFS (≤ −1) |
| Duck, 1.05 to 1.5 s after a C7 at 1.0 s | −6.00 dB (6 ± 1) |
| Step across the loop seam | 0.000, against a largest step of 0.314 inside the loop |

The seam is silent for 10 ms on each side of the join. Whether that join sounds right musically is for Task 8.a, the listening check.
