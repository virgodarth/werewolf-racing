**Observer report: solution-brief.md (with ADR-014), Gate 2, round 6** · 6 findings: 0 Critical, 3 Major, 3 Minor · Verdict: fix then ship

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-01 | Major | AC-FE-03, AC-FE-04, AC-FE-05; T-FE-03, T-FE-04, T-FE-06 | O2, proof fails if unbuilt | `vitest run <file> -t AC-FE-0x` exits 0 when no title matches (run on main: camera.test `-t AC-FE-03` and journey.test `-t AC-FE-05` give 8 skipped, exit 0). camera, journey and decor tests on main have no AC-FE-03 or AC-FE-04 titles, so AC-FE-03 and AC-FE-04 are green with nothing built. The `shownLabel` source guard added for r5 C-01 is in AC-FE-05's vitest half; if it is not written the command still passes (`-g tighten` does not check the label), so r5 C-01 is not closed by a command | Run the files without `-t`, plus a `grep -q` for each new title in its file |
| M-02 | Major | AC-FE-06; T-FE-05 | O2 | Every part passes on the unchanged base: the options.test title already says "six presets", `-g presets` matches the existing describe "Rules card and clock presets", `TC-Q02` exists, and strings.test has nothing to fail. Marathon button, label, window 510 to 570 s and harness range (FR-243, FR-244, FR-248) can be absent and the AC green | Add assertions on the source state to the command, for example `grep -q 600 src/app/options.ts`, `grep -q Marathon` in `src/app/strings.ts`, app-setup.spec and qa-harness.spec |
| M-03 | Major | AC-FE-11; T-FE-09; launch L1 | O2 | If `PERF_CLOCK` is never implemented, `app-perf.spec.ts` runs 60 s races twice, passes, and writes them to `frame-rate-600.md` and `frame-rate-30.md`. The command never reads the header the AC requires, so NFR-122 and L1 can close on 60 s figures | Append `grep` of each report for its own clock ("600 s", "30 s") |
| m-01 | Minor | AC-FE-05, "k once per race at READY" | correctness of wording | Harness races without `hold=1` call `startRace` before the first frame (`harness.ts`), as do `newRace` and `raceAgain`; the arena sees no READY frame there | Say k is read at the first frame of each race (the `raceChange` point) |
| m-02 | Minor | AC-FE-09; T-FE-06 whole-suite run | O2 | AC-FE-09's command passes without switching `BASE_DIR` to `$D`. Between the rebase and T-FE-07, the T-FE-06 suite run measures v13 plus this item against v13's base and one 10,240 B allowance | `grep -q WI-20261223-03 e2e/journey-budget.spec.ts`; move the switch to T-FE-06 |
| m-03 | Minor | AC-FE-14 | fairness guard | It re-checks only the 3-line count, not AC-FE-02's engine file list, so an engine test edited after T-FE-02 passes | Repeat AC-FE-02's `--name-only` test in AC-FE-14 |

**Checked and holding:** r5 M-01, m-01 to m-03 and the ADR r5 findings are closed by the current text. Fairness guard: diff limit plus merge-base replay record are real. Kill switch: true as worded (`courseK` returning 1 restores span, blend, label and snow; the 85% hold stays). Wave-1 files are disjoint from the three named branches, committed and uncommitted.

**Fix first:** M-01.
**Open for the owner:** none beyond the G0 decisions.

VERDICT FAIL Critical=0 Major=3
