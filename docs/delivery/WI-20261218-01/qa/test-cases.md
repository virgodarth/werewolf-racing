# Test cases: WI-20261218-01 (Phaser 4.2.1 to 4.3.0)

Source: Brief SB-WI-20261218-01-v1 §9 (TC-01 to TC-09), its ACs, readiness review r1, journey NFR-40. No stories (debt item). No HTTP API, no accounts, so no permission cases (R-016: no request, no storage). Target: production build via `vite preview` at http://localhost:4173, Chrome on the reference Mac (A-381). Orchestrator ruling applies to TC-01 (journey folder compared with `7e9c106`).

Mode: **auto** = Playwright spec in `specs/`; **cmd** = shell command, exit code; **recompute** = QA re-reads JSON/report/shots and recomputes independent of `measure.mjs`; **manual** = human or judgment.

## Brief cases

| ID | AC | Mode | Preconditions / data | Steps | Expected |
|---|---|---|---|---|---|
| TC-01 | AC-FE-01 | cmd + recompute | HEAD is the T-FE-01 commit; Chrome closed otherwise; `caffeinate` | 1. `git diff --exit-code 3b4f32c -- src e2e package.json pnpm-lock.yaml` and `git diff --exit-code 7e9c106 -- docs/delivery/WI-20261211-01`. 2. Run `measure.mjs --full --shots --label baseline`. 3. Read `measure-baseline.json`: count races, views, Chrome version, boot time, JS base source. | Both diffs exit 0; 12 races; 4 views (`shadows`,`ring`,`trees`,`bar`) each recorded stable; JSON and report exist only in `spike/`; Chrome version and boot time present; JS base read from `merge-base-js-8c2f911.json` |
| TC-02 | AC-FE-02 | auto `arena-hide-show.spec.ts` (the real one is added to `arena-race-reset.spec.ts`) | `arena.html?n=20&seed=1&clock=60`, race In progress | hidden + visibilitychange; visible + visibilitychange; blur; focus; after each step read trace | `phaserHidden/Visible/Blur/Focus` = 1 each; `phaserLoopRunning` false at every step; `ticks` increase at every step; 0 page errors |
| TC-03 | AC-FE-03 | cmd | 4.3.0 installed | Run the AC-FE-03 command line | exit 0 |
| TC-04 | AC-FE-04 | auto `arena-handlers.spec.ts` + cmd | host sets `onblur`,`onfocus` before mount | mount, race, set second pair mid-race, destroy; mount, destroy again; grep ESM bundle and arena.ts | after each destroy handlers are the latest host functions; greps exit as AC says (0 assignments in bundle, 0 `onblur`/`onfocus` in arena.ts) |
| TC-05 | AC-FE-05 | recompute + cmd | after run done | `pnpm typecheck && grep -nE 'sdfShapes:\s*false' src/arena/arena.ts && grep -nE 'miterLimit:\s*1' src/arena/arena.ts`; decode the 8 PNGs myself, compare RGBA | greps exit 0; 4 pixel counts all 0 (Q-90 answer is (b)) |
| TC-06 | AC-FE-06 | auto (existing specs) | `pnpm build` done | run `journey-budget` and `audio-budget` | both pass; added gz JS ≤ 40 KB over 411,341 B |
| TC-07 | AC-FE-07 | recompute | baseline and after in one sitting | Compare Chrome version and boot time in both JSONs; recompute each A-460..A-463 row from per-race data; read the verdict line | same sitting; my recomputed rows agree with the report; `NOT-WORSE: PASS` |
| TC-08 | AC-FE-08 | cmd + auto | upgrade head | Run the AC-FE-08 command line; list guard specs by name | every command exit 0; guards `journey-follow`, `audio-unlock` (+ unit test), `arena-cycles`, `arena-race-reset`, `app-cycles`, `journey-scenery`, `race-layout`, `journey-budget`, `audio-budget` pass |
| TC-09 | AC-DC-01 | cmd | docs edited | Run the AC-DC-01 command line | exit 0 |

## Cases the Brief lacks

| ID | AC | Mode | Steps | Expected |
|---|---|---|---|---|
| TC-Q01 | AC-FE-02 d | auto (in TC-02 spec) | `setActive(false)`, 5 frames, count GL draws, 60 more frames | draw count unchanged (0 added) |
| TC-Q02 | AC-FE-02 b boundary | auto | Before any event, read counters; after the full sequence read again | all four counters start at 0 and end at exactly 1 (a double dispatch would show 2) |
| TC-Q03 | AC-FE-02 e | auto | listen `pageerror` and console errors across TC-02 | 0 |
| TC-Q04 | AC-FE-02 a | auto | Restore `document.hidden`/`visibilityState` by deleting the override, not by leaving a stub | afterwards `document.hidden` is the real value (false) |
| TC-Q05 | AC-FE-03 b | cmd | `git diff 3b4f32c -- pnpm-lock.yaml`; list changed package entries | only `phaser` and its own dependency entries changed; any other is NEEDS-DECISION |
| TC-Q06 | AC-FE-03 a | cmd | `grep '"phaser"' package.json` | `"phaser": "4.3.0"`, no `^` or `~` |
| TC-Q07 | AC-FE-03 c | cmd | grep added lines for `@ts-ignore`, `@ts-expect-error`, `: any`, `as any`; typecheck errors outside `src/arena/` | none; none (else NEEDS-DECISION DRV-05) |
| TC-Q08 | AC-FE-04 c | auto | Same-function check by identity (store function refs on window before mount, compare `===` after) not just not-null | identical references after destroy, after second mount+destroy |
| TC-Q09 | AC-FE-04 a | cmd | grep installed bundle for `window.onblur =` | 0; if not 0, stop NEEDS-DECISION |
| TC-Q10 | AC-FE-05 a,b | cmd | greps for `sdfShapes: false` and `miterLimit: 1`; confirm `miterLimit` sits on the `bar` Graphics | present and on `bar` |
| TC-Q11 | AC-FE-05 c / AC-FE-01 b | recompute | Each view's two shots: compare bytes | byte-equal, else report says unstable |
| TC-Q12 | AC-FE-01 b | recompute | Open `bar` shot | progress-bar window rectangle is visible in the clipped bottom band |
| TC-Q13 | AC-FE-01 b | recompute | JSON | `reducedMotion: reduce`, 1920x1080, headed Chrome, `hold=1` recorded |
| TC-Q14 | AC-FE-06 a | auto/cmd | Read `journey-budget.spec.ts` | reads `merge-base-js-8c2f911.json` regardless of merge-base; one-line comment cites this Brief |
| TC-Q15 | AC-FE-06 b boundary | cmd | Compute gz JS sum of `dist/assets/*.js` independently | within 411,341 + 40,960 = 452,301 B |
| TC-Q16 | AC-FE-07 a | cmd | If Chrome version or boot time differ between JSONs | baseline re-run from T-FE-01 worktree; no cross-sitting comparison; otherwise n/a |
| TC-Q17 | AC-FE-07 b | recompute | Read report | one row per bound A-460..A-463 (baseline, after, bound); four pixel counts; JS growth over `3b4f32c` and `8c2f911`; exactly one NOT-WORSE line |
| TC-Q18 | AC-FE-07 c / A-466 | manual | If FAIL | no code changed to pass; NEEDS-DECISION with failing rows and worst-window trace; at most one re-run, only with a named outside cause |
| TC-Q19 | A-460 | recompute | Per race of after run | median ≥ 108, 1% low ≥ 86, peak texture ≤ 62 MB |
| TC-Q20 | A-461 | recompute | Per setting (clock x follow) | lowest median ≥ baseline − 1; lowest 1% low ≥ baseline − 3 |
| TC-Q21 | A-462 | recompute | Lead windows | ≤ 1 window with worst frame ≥ 33 ms; no 3 consecutive frames > 33 ms; every frame < 50 ms |
| TC-Q22 | AC-FE-08 a | cmd | `git diff --exit-code 3b4f32c -- src/engine src/app` | exit 0 |
| TC-Q23 | AC-FE-08 b | cmd | `audit_project.py .` | exit 0 |
| TC-Q24 | WEBGL_UNAVAILABLE | auto | Launch Chromium with `--disable-gpu --disable-webgl` style block (override `getContext` to null via init script), load `arena.html` | arena reports `WEBGL_UNAVAILABLE` as today; no uncaught error |
| TC-Q25 | AC-DC-01 | cmd | `grep -n '4\.2\.1'` README; confirm dated history elsewhere left as written | none in README current-version statements |
| TC-Q26 | DRV-04 (launch check) | manual | event laptop: switch tab mid-race, return | race continues on time (Launch check, post-merge, outside this lane) |
| TC-Q27 | Q-90 / DRV-02 | manual | Look at before/after pair of `bar` and `ring` at 4x | no visible difference (0 pixels proves it) |
| TC-Q28 | R-001, R-016 | auto | During TC-02 sequence, `localStorage`/`sessionStorage` length 0 and no network request beyond assets | unchanged from today |

## Gaps

1. **AC-FE-02 c wording**: "after each step `ticks` keep advancing" is ambiguous for the hidden step: does the arena keep stepping on its own rAF while `document.hidden` is only overridden? Assumed yes (override is synthetic, rAF still runs in headless/headed). Needs confirmation by running.
2. **TC-05 / AC-FE-05**: Brief TC-05 says "matches Q-90's answer"; the answer is (b) so expected is 0 pixels. Under a (b) failure there is no tolerance defined; assumed none.
3. **A-462 "run of 3 or more frames over 33 ms"** — frames over 33 ms inside or outside lead windows? Assumed whole race, since window-only counting would hide them.
4. **A-461 "per setting"**: the number of settings (clock x follow mode) is not enumerated in the Brief; I derive it from the baseline JSON.
5. **AC-FE-07 "outside cause"**: no list of accepted causes beyond "an update dialog"; judged case by case.
6. **TC-Q26 / launch checks** (DRV-04 on event laptop, 200-runner rehearsal) are not in any AC and cannot run in this lane.
7. **TC-Q24**: WEBGL_UNAVAILABLE is mentioned (API sketch) but no AC covers it; case added as a regression guard, expected result taken from today's behaviour, not a requirement.
8. **AC-FE-04 a** greps `phaser.esm.js`; if 4.3.0 ships no such file name the grep is vacuous (exit 0 on a missing file prints an error and `!` turns it into pass). The case requires the file to exist first.
9. **AC-FE-03 b** "its own dependencies" is not defined; I read it as the transitive closure of phaser in the lockfile.
