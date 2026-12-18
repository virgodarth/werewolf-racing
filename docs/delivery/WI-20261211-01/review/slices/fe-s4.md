## RV fe slice 4 (find, follow, bar, shell, engine): WI-20261211-01

**Reviewer:** RV-fe (nextjs-reviewer-agent rubric, read only) · **Date:** 2026-12-18 · **Code:** `feat/WI-20261211-01` @ `af5e4e0` against `main` · **Slice:** `src/arena/find.ts`, `follow-status.ts`, `progress.ts`, `strings.ts` and their tests; `src/app/` (shell, strings, results-text, the six screens' toggle removals, seam and other tests); `src/engine/types.ts`, `game.ts`, `game.test.ts` · **Tier:** trunk

**Slice read:** find by number or name, the persistent follow, the follow status, the bar's crown and triangle, the race-only toggles and the read-only `crossedAtMs` are built as AC-FE-09 to AC-FE-12 and AC-FE-19 say. Fairness holds: a caller writing into `crossedAtMs` changes no place or time. There are no open S1 or S2 findings. There are five S4 items, one of them cross-slice, plus one pre-existing S4 flake.

### Findings

| ID (RV-FE-S4-nn) | Severity | Location | Finding | Owning lane | Fix |
|---|---|---|---|---|---|
| RV-FE-S4-01 | S4-low | `src/arena/follow-status.ts:30-33` | The follow status ranks k by crossing time, then lane, as AC-FE-12 (a) says. The engine breaks an exact crossing tie for a place with the random `tieBreak` stream (`src/engine/places.ts:24`, `game.ts:144-157`), not by lane. On an exact tie, the runner the Podium names as winner (place 1) can read "Finished 2nd" in the follow status. Reproduced with a hand-built FINISHED snapshot (scratch test H3). An exact tie needs two equal floats from `race.ts:82`; how often that happens was not measured. The code does what AC-FE-12 (a) says, so this is S4: the gap is in the AC wording as much as in the code. | FE (AC wording: SA) | When `snap.places` (or `snap.winner`) holds a `finish` entry for the lane, use its `place` as k. Otherwise keep time then lane. Add a tie case to `follow-status.test.ts`. |
| RV-FE-S4-02 | S4-low | `src/app/seam.test.ts:133` | The AC-FE-19 (a) seam skips any file whose source contains `placeToggles(host`. A screen that calls `ctx.placeToggles(host)` with a variable named `host` would pass the check (shown by reading the regex). The definition in `shell.ts:342` (`placeToggles: (host) =>`) doesn't match `placeToggles\(` anyway, and `context.ts` is already skipped by path. | FE | Match `/\bctx\.placeToggles\(/` and drop the `placeToggles\(host` exclusion. |
| RV-FE-S4-03 | S4-low | `src/app/screens/setup.ts:24`, `rules.ts:32`, `reveal.ts:33`, `podium.ts:49`, `results.ts:16`, `cancelled.ts:16` | Each screen still builds and appends an `app-controls` div that nothing fills now that only the race screen places the toggles. It is empty DOM. | FE | Remove the six `controls` elements and their `append` slots. If one holds layout (for example `margin-left: auto`), keep it with a one-line comment. |
| RV-FE-S4-04 | S4-low | `src/app/toggles.ts:1-2` | The header comment still says the shell moves the toggles "into each screen's header and into the arena's controlsSlot". Since AC-FE-19, only `screens/arena.ts` places them. | FE | Change the comment to say the arena's controls slot only (AC-FE-19, A-444). |
| RV-FE-S4-05 | S4-low (pre-existing) | `src/app/audio/inv1.test.ts:117` | The INV-1 suite has a 90 s wall-clock bound. Run alongside this slice's 28 other files, it took 103.4 s and failed. Run alone, it passed in 80.3 s, 10 s under the bound. This work item doesn't change the file, so it is marked pre-existing, but it was not compared against `main`. A test that fails on a normal parallel `pnpm test` run touches R-015, so S3 is arguable if it fails in CI. | QA | Run INV-1 in its own `vitest` project or with `--no-file-parallelism`, or measure per-race time instead of the suite's wall time. |
| RV-FE-S4-06 | S4-low (cross-slice; the condition predates this work item) | `src/arena/arena.ts:358` | `newRace` is true on any change into READY. "Đếm lại" (`shell.ts:182-189`, `restartStep`) goes START_COUNTDOWN to READY with the same seed and the same names, so a runner selected on the start line loses its follow. AC-FE-11 (d) lists only a new race, Race again and New race as clearing the follow. Whether a restarted countdown counts as a new race is not stated anywhere. | FE (decision: SA or Virgo) | Either keep the follow when the seed is unchanged and `prevState` is START_COUNTDOWN, or state in the Brief that "Đếm lại" clears it. Add a unit or e2e case either way. |

### Break-it (trunk)

The break-it file was run from a `git archive` copy of `af5e4e0` at `/private/tmp/claude-502/s/159076886364/scratchpad/fe-s4-copy`, with `node_modules` linked from the main checkout. The worktree was not touched. The scratch tests H3 and H6 were also run. They confirm RV-FE-S4-01 and RV-FE-S4-02, so they are findings, not rows here. The test file is kept at `/private/tmp/claude-502/s/159076886364/scratchpad/fe-s4-breakit-src/fe-s4.test.ts`. Nothing was committed.

| Check | Command | Exit code | Result |
|---|---|---|---|
| slice unit tests | `vitest run src/arena/{find,follow-status,progress,strings}.test.ts src/app src/engine/game.test.ts --exclude src/app/audio/inv1.test.ts` | 0 | 28 files, 286 tests passed |
| INV-1 alone | `vitest run src/app/audio/inv1.test.ts` | 0 | 3 passed. Run inside the full slice it failed the 90 s bound at 103.4 s (RV-FE-S4-05) |
| typecheck | `tsc --noEmit -p .`, the same as `pnpm typecheck` (`tsc --noEmit`), with `include: ["src", …]` | 0 | clean. The moved `picked` key resolves through the app table's `...arenaStrings` spread (`verification.ts:36`, `results-text.ts:30,56`) |
| break-it: a caller writing into `snapshot().crossedAtMs` every frame changes places, rankings or the winner (200 runners, seed 77, both runs asserted to reach FINISHED) | `vitest run src/__breakit__/fe-s4.test.ts -t H1` | 0 | held: `game.ts:256` builds a fresh `Array.from` per call, and the engine reads only `race.crossedAt`. With and without the writes, the results are identical. `game.test.ts` AC-FE-01 (d) also pins a 20-seed digest from the merge base |
| break-it: find misses "Người chạy 7" typed as NFD (macOS input) or with a no-break space | `… -t H2` | 0 | held: `foldName` folds NFD, and `\s+` covers U+00A0. Full-width "７" is not a number, which is acceptable for Vietnamese and English keyboards |
| break-it: a fast reselection A, B, A drops the camera to null or the leader | `… -t H4` | 0 | held: `cam` keeps A while B waits, and the A request resolves at once |
| break-it: a followed lane left over from a bigger race draws a triangle off the bar | `… -t H5` | 0 | held: `progress.ts:37` checks `followed < positions.length`. `arena.ts:362` also resets the follow on a new race or seed |

### AC notes

- **AC-FE-09:** met in this slice.
  - (a) `combined` is set when the followed runner leads, with no separate triangle.
  - (b) `pin` is gone and `followed` gives the triangle.
  - (d) `barName` gives "… Nửa đường 50%, Đích 100%" (unit test).
  - (c) the label placement and drawing are outside this slice (overlay, FE slice 2).
- **AC-FE-10 (a):** met. Digits, "Người chạy {n}" or "Runner {n}" match in either language. The number match comes first, then name matches, at most 10. "201" of 200 gives name matches or none. Reveal's call (`reveal.ts:206`) gets number search too, as "in every caller" asks.
  - Extra, harmless: leading zeros ("007") and no space ("runner7") also match.
  - (b) to (d) are rendered by the overlay, outside this slice. The strings `find_runner` and `find_rank` exist and are used.
- **AC-FE-11:** met in `FollowState`.
  - (b) no end time, and `CUT_MS` is gone (source assertion in the test).
  - (c) `following` is `lane === null`.
  - (d) `reset` runs on a new race (`arena.ts:358-362`). It also runs on "Đếm lại" (RV-FE-S4-06).
  - (e) `select` sends no engine command. The seeded same-run check is `e2e/journey-follow.spec.ts:143`, which was not run (no e2e in this review).
- **AC-FE-12:** met.
  - (a) "Về đích thứ {k} · {t} giây" and the English ordinals are covered (tie gap: RV-FE-S4-01).
  - (c) DNF and "Hạng {p} · Chọn ngẫu nhiên" from FINISHED.
  - (e) `results-text.timeText === follow-status.timeText` (identity test).
  - (d), the polite live region, is in `overlay.ts:221`, outside this slice.
- **Envelope's out-of-list edits:** both verified.
  - `timeText` moved into `src/arena/follow-status.ts`, and `results-text.ts:3-7` re-exports it. `screens/arena.ts:10` still imports it from `results-text`.
  - `picked` moved from the app table to the arena table. The app table spreads `arenaStrings` (`app/strings.ts:9,95`), so `ctx.strings.picked` still resolves, and no key collides between the two tables (checked with a script).
- **AC-FE-19 (a):** met for this slice. The six `ctx.placeToggles(controls)` calls are gone, and `screens/arena.ts:157` is the only caller.
  - The Verification hide is the CSS rule `.ar-root[data-still] .toggles` in `src/styles/arena.css`, outside this slice.
  - (b) to (e) are e2e-only and were not run.
  - The seam test is weaker than it reads (RV-FE-S4-02).
- **Engine (`Snapshot.crossedAtMs`):** read-only and display-only. `git diff --stat main...HEAD -- src/engine` shows only `game.ts` (+1, the `snapshot()` line), `types.ts` (+2, the field) and `game.test.ts`.
  - It is a fresh copy per call, `null` until crossed, and `[]` with no race.
  - At FINISHED it equals `rankings[].crossedAtMs` (20 seeds).
  - It draws no time or randomness (R-003), and only `src/engine/index.ts` is imported from outside (R-004).
- **Fairness (R-001, BR-15):** intact. No path from role, name, lane, selection or `crossedAtMs` reaches the winner or the places. Follow-status ranking by lane is display only.

SLICE fe-s4 S1/S2=0
