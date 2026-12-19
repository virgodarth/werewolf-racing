# SB-WI-20261218-01-v1: Solution brief

## 1. Header

**Brief:** SB-WI-20261218-01-v1
**Work item:** WI-20261218-01
**Type:** debt
**Version:** 1
**Status:** accepted
**Accepted:** v1 by Virgo on 2026-12-18, "Accept as recommended", typed in the WI-20261218-01 shape session; Q-90 (b), Q-91 accept (lead-window bound 1, decision 40), Q-92 no, Q-102 (b), all as recommended. Confirmed again in the parent session (MaSoi Racing), relayed verbatim: "go ahead with your recommed, but still upgrade Phaser 4.3"
**Readiness:** RR-WI-20261218-01-r1 (READY-WITH-ASSUMPTIONS; its challenges are CH-01 to CH-06)
**ADR:** none (a dependency upgrade inside ADR-001's and ADR-003's choice of Phaser 4; the analysis is kept in §3)
**Analysis record:** AR-WI-20261218-01 (§3)
**Date:** 2026-12-18
**Source:** Virgo, 2026-12-18: "upgrade to Phaser 4.3 after the journey merges" (the journey, WI-20261211-01, merged at `3b4f32c`)
**Risk tier:** trunk (it changes build configuration, `package.json` and `pnpm-lock.yaml`, and the renderer every race screen runs on; undone by a revert; trunk paths in §10)

**In one line:** move the arena's renderer from Phaser 4.2.1 to 4.3.0, pinned exactly. Delete the window-handler save that 4.3 makes dead, and prove with a same-sitting before-and-after measurement that the race is not slower, stays within peak texture ≤ 62 MB and adds at most 40 KB of gzipped JS over `8c2f911` (about 29 KB expected from 4.3's World3D), and is expected to keep today's look unless Virgo picks otherwise.

**The bar today:** journey decision 40, accepted by Virgo on 2026-12-18. Task 7.b on `bdb979a` had one frame of 33.2 ms in 1 of 378 lead windows; NFR-40 passed (median 120.5 fps, 1% low 106.4 fps lowest, 54.4 MB texture).
**The target:** NFR-40 holds; median within 1 fps and 1% low within 3 fps of a same-sitting baseline; at most 1 lead window in total with a frame ≥ 33 ms, as decision 40 accepted (Q-91 offers a looser baseline + 1, never more than 2); peak texture ≤ 62 MB; added JS ≤ 40 KB over `8c2f911` (A-460 to A-463).

**Decisions for Virgo at G0** (§12):

- Blocking: **Q-90**, the shape look. Recommended: (b) `render: { sdfShapes: false }` plus `miterLimit: 1` on the progress-bar Graphics, expected to keep today's look (a 0-pixel diff proves it). **Q-91**, the figures above. Recommended: accept, with the lead-window bound at decision 40's 1 window.
- Non-blocking: **Q-92**, wait for a 4.3.1 patch? Recommended: no. **Q-102**, JS headroom after this item: about 3 KB is left under the journey's 40 KB line (estimate). Recommended: a new base at this item's merge, with its own bound.

**Terms:**
- **SDF:** a shape drawn as one quad with a signed distance field in the fragment shader; 4.2.1 drew triangles. 4.3 makes it the default for Graphics circles, ellipses and stroked rectangles.
- **Lead window:** the 500 ms after each lead-change banner, in which the arena records every frame time (the journey Brief's criterion for lead-change frames).
- **Baseline / after run:** `measure.mjs` (AC-FE-01) on `3b4f32c`'s code with 4.2.1, and on the upgrade head.
- **Same sitting:** A-464.
- **Held view:** AC-FE-01 b.
- From the journey Brief (`docs/delivery/WI-20261211-01/solution-brief.md`): **NFR-40** is the 200-runner frame-rate bound (median ≥ 108 fps, 1% low ≥ 86 fps); **A-381** names this MacBook Pro M4 Pro as the reference machine.
- Gates: **G0** is Virgo's acceptance of the Brief, **G3** the end of the build lanes, **G4** his merge approval.

**What 4.3 does not touch here** (read on `3b4f32c`): the arena uses no Phaser camera (our follow camera is `src/arena/camera.ts`); Phaser runs with `audio: { noAudio: true }` (`arena.ts:220`) and our sound is our own Web Audio code (ADR-006); we ask for `Phaser.WEBGL` (`arena.ts:213`), not `AUTO`, so 4.3's Canvas fallback never applies. Their guards stay: `journey-follow` for the follow camera, `audio-unlock` and `src/app/audio/unlock.test.ts` for the unlock (AC-FE-08). The frame rate is gated only by `measure.mjs` on the reference Mac (§5).

**What it does touch:** the SDF shapes (runner shadows, the followed runner's ring, the scenery circles and the progress-bar window, CH-03); miter joins, a separate 4.3 change: stroked joins are now pointed in WebGL and lines 2 px or thinner get joins, which reaches the bar window's 1.5 px `strokeRect` (`arena.ts:676`, on the `bar` Graphics created at `arena.ts:183`); the old look is `miterLimit: 1`, set per Graphics, with no game-wide setting; the removed VisibilityHandler (CH-04); boot order and destroy; TypeScript typings; about 29 KB of gzipped JS for World3D (changelog figure), which the package exports no build without.

**Not in scope:** any other dependency; Phaser's camera, Loader or audio; `Phaser.AUTO`; a no-3D build through a Vite alias; changes under `src/engine` or `src/app`; the phone half of WI-05.

## 2. Goal

The race runs on Phaser 4.3.0 with no loss of frame rate, memory headroom or lifecycle behaviour, and with the look Virgo chose. **Done when:** AC-FE-01 to AC-FE-08 and AC-DC-01 are met on the upgrade head, and Virgo approves G4.

## 3. Chosen approach

**Figure: the baseline is taken on unchanged code, and a miss goes to Virgo with the trace**

```mermaid
flowchart LR
    B["T-FE-01 baseline, code = 3b4f32c"] --> H["T-FE-02 hide-and-show guard on 4.2.1"]
    H --> C["T-FE-03 to T-FE-06: bump, dead code, sdfShapes, budget spec"]
    C --> A["T-FE-07 after run, same sitting"]
    A -->|"NOT-WORSE: PASS"| F["T-FE-08 full suite"]
    A -->|"NOT-WORSE: FAIL"| V["NEEDS-DECISION to Virgo with the trace (A-466)"]
```

**Options.** The weights were set before scoring: DRV-01 frames 0.25, DRV-02 look 0.20, DRV-03 JS 0.15, DRV-04 lifecycle 0.15, currency 0.25 (the request, and the project's Phaser skills, which are pinned to 4.3.0).

| Option | DRV-01 frames | DRV-02 look | DRV-03 JS | DRV-04 lifecycle | Currency | Weighted |
|---|---|---|---|---|---|---|
| OPT-0 stay on 4.2.1 | 5: measured in Task 7.b | 5: unchanged | 5: +0 KB | 5: unchanged | 1: ignores the request; the skills describe 4.3 APIs we would not have | 4.00 |
| OPT-1 4.3.0, SDF on (the default) | 3: unknown. The changelog's mock-GL figures make `fillEllipse` about 6× cheaper, but the vertex grew from 60 to 116 bytes and SDF needs `highp` | 3: true ellipses with hard edges under `pixelArt: true`, miter corners on the bar; Virgo must judge | 3: about +29 KB, near the 40 KB line | 4: dead code removed; the new listener wiring is guarded | 5: the library's default path | 3.65 |
| OPT-2 4.3.0, `sdfShapes: false` and `miterLimit: 1` on the bar | 4: today's triangle path; 4.3's other renderer changes are still measured | 5: expected identical, proven by a 0-pixel diff | 3: about +29 KB | 4: as OPT-1 | 4: current, but opts out of 4.3's new shape path | 4.05 |

**Recommendation:** OPT-2. It is close to OPT-0; Virgo's request and the skills' pin tip it. Under OPT-2 the gate measures the library change alone. SDF can come later as its own item, for example with the art pilot, where it gets a design review. **We accept** about 29 KB more gzipped JS, two runs of 12 races on the reference Mac (about 36 minutes of race time each, plus builds), and staying on the triangle path 4.3 no longer defaults to, **because** Virgo asked for the upgrade and OPT-2 changes nothing anyone can see or time.

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | The Task 7.b settings (headed Chrome 1920×1080, 200 runners, 60 s and 300 s, seeds 1 to 3, the leader and a found runner followed), baseline and after run in one sitting | A-460 to A-462 |
| DRV-02 | The four held views (AC-FE-01 b) | Q-90 (b): 0 differing pixels per view; (a): Virgo's ruling |
| DRV-03 | `pnpm build` | A-463 |
| DRV-04 | Mount, race, reset, destroy, remount, and a tab hide and show mid-race | Phaser's own loop never runs; the lifecycle specs of AC-FE-08 pass |
| DRV-05 | Change radius | only `package.json`, `pnpm-lock.yaml`, files under `src/arena/`, `e2e/`, the DC row's docs and this WI's folder change |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no database | - | - | - |
| WF | camunda-senior-agent | not applicable: no process engine | - | - | - |
| BE | backend-principal-agent | not applicable: no server; a static site | - | - | - |
| FE | nextjs-principal-agent, the TypeScript lane as in WI-01 to WI-05 | `package.json`, `pnpm-lock.yaml`; `src/arena/arena.ts` (dead save, `sdfShapes`, four trace counters) and typing fixes under `src/arena/`; `e2e/arena-race-reset.spec.ts`, `e2e/arena-cycles.spec.ts`, `e2e/journey-budget.spec.ts`; new `docs/delivery/WI-20261218-01/spike/measure.mjs` and its outputs; screenshots in `docs/delivery/WI-20261218-01/evidence/fe/` | AC-FE-01 to AC-FE-08 | G0 | code, tests, measurement reports, screenshots, audit report |
| MO | mobile-principal-agent | not applicable: no native app | - | - | - |
| RV | nextjs-reviewer-agent (RV-fe) + engineering:code-review (RV-cr) | the diff, with break-it passes (trunk): the lockfile changing anything outside `phaser`'s tree; Phaser's loop restarting after a hide, show, blur or focus; a destroy before READY leaving 4.3's new listeners attached across remounts; a typing fix that silences a now-nullable value with `!` or `as`; a misspelt `sdfShapes` key that Phaser ignores silently; `measure.mjs` writing into WI-20261211-01's folder; the budget spec passing on a missing file | each reviewer PASS; no open S1 or S2; at least three `break-it:` rows per code reviewer | FE | one review envelope per reviewer |
| QA | qa-manual-agent (case design), then playwright-qa-agent (execution) | Chrome on the production build served by `vite preview` on this Mac: TC-02, TC-04, TC-06, TC-08; TC-03 as commands; TC-01, TC-05 and TC-07 by re-reading the JSON, report and shots and recomputing the comparison independently of `measure.mjs` | all TC pass | G3 | test cases, run report, JUnit, traces |
| DC | technical-writer-agent | `README.md:34` (version table: `phaser` 4.3.0); `CLAUDE.md:95` (the `context-scan.md` row) and `:54` (decision 9: add "4.3.0 since WI-20261218-01"); `docs/discovery/werewolf-chase/context-scan.md:20` (a dated note under the 4.2.1 row); `docs/architecture/adr/ADR-001-framework-free-fixed-step-race-engine.md` (a dated note after line 36). The dated context scans in ADR-003 to ADR-007 and `handoff.md` stay as history | AC-DC-01 | G3 | doc diffs, doc_audit report |

**Which checks gate the frame rate:** only `measure.mjs`'s `NOT-WORSE` line, run on the reference Mac (AC-FE-07). `e2e/lead-frames.spec.ts` prints lead-window figures and asserts no bound, and `e2e/app-perf.spec.ts` runs only with `PERF=1`; neither gates this item.

**Acceptance criteria:**

| AC | Statement | Check |
|---|---|---|
| AC-FE-01 | Baseline (DRV-01 to DRV-03, CH-06). (a) `docs/delivery/WI-20261218-01/spike/measure.mjs` is a copy of WI-20261211-01's `measure-7a.mjs`. It takes `--label <name>`, writes `measure-<label>.json` and `measure-<label>-report.md` in its own folder only, records the Chrome version and the Mac's boot time, and reads the journey's JS base from `docs/delivery/WI-20261211-01/spike/merge-base-js-8c2f911.json` instead of building a merge base. (b) With `--shots` it takes four **held views** in headed Chrome at 1920×1080 on the production build: `arena.html?n=40&seed=7&clock=60&lang=en&hold=1` (the runners stay on the start line, READY), with `page.emulateMedia({ reducedMotion: 'reduce' })` so ambient details and run frames hold their still poses, and the camera set by `window.__arenaTest.viewAt(center)`: `shadows` at 0.02; `ring` at 0.02 after typing the 5th runner's name into the find field; `trees` at 0.3; `bar` at 0.5, clipped to the bottom band, so the progress-bar window rectangle sits mid-bar; the report confirms the rectangle is in the shot. Each view is shot twice, 2 frames apart; the two must be byte-equal, or the view is unstable and the report says so. Shots go to `evidence/fe/shapes-<label>-<view>.png`. (c) The run is on the T-FE-01 commit, whose `src`, `e2e`, `package.json` and `pnpm-lock.yaml` equal `3b4f32c`'s. (d) WI-20261211-01's folder is unchanged | `git diff --exit-code 3b4f32c -- src e2e package.json pnpm-lock.yaml docs/delivery/WI-20261211-01 && caffeinate -dimsu node docs/delivery/WI-20261218-01/spike/measure.mjs --full --shots --label baseline && test -f docs/delivery/WI-20261218-01/spike/measure-baseline.json` |
| AC-FE-02 | Hide and show (CH-05), added on 4.2.1. In `e2e/arena-race-reset.spec.ts`, mid-race at `arena.html?n=20&seed=1&clock=60`: (a) the test sets `document.hidden` and `visibilityState` to hidden and dispatches `visibilitychange`, sets them back and dispatches again, then dispatches `blur` and `focus` on `window`; (b) new trace counters `phaserHidden`, `phaserVisible`, `phaserBlur` and `phaserFocus`, fed by `Phaser.Core.Events.HIDDEN`, `VISIBLE`, `BLUR` and `FOCUS`, read 1 each, so all four events reached Phaser; (c) after each step `phaserLoopRunning` is `false` and the trace's `ticks` keep advancing; (d) after `setActive(false)`, 60 frames add 0 GL draws; (e) 0 page errors | `pnpm typecheck && pnpm exec playwright test e2e/arena-race-reset.spec.ts` |
| AC-FE-03 | The bump (R-015). (a) `package.json` has `"phaser": "4.3.0"`, exact. (b) In `pnpm-lock.yaml` only `phaser`'s entries and its own dependencies' change; the envelope lists each changed entry, and one outside that tree is NEEDS-DECISION. (c) Typecheck errors are fixed without `any`, `@ts-ignore` or `@ts-expect-error`; a `!` or `as` on a value 4.3 made nullable carries a one-line reason (an RV review item, not in the command). An error outside `src/arena/` is NEEDS-DECISION (DRV-05) | `grep -q '"phaser": "4.3.0"' package.json && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && ! git diff 3b4f32c -- src \| grep -E '^\+.*(@ts-ignore\|@ts-expect-error\|: any\b\|as any)'` |
| AC-FE-04 | Dead visibility code (CH-04). (a) Before deleting, the lane greps the installed 4.3.0 ESM bundle for assignments to `window.onblur` or `window.onfocus` and finds 0; if it finds any, it stops with NEEDS-DECISION. (b) `arena.ts:207-209` (the comment and the two saves) and `:733-734` (the restore) are deleted. (c) `arena-cycles.spec.ts:68`, the journey review's `null` check, is replaced: a host `onblur` and `onfocus` set before mount, and a second pair set mid-race, are the same functions after destroy and after a second mount and destroy | `! grep -nE 'window\.on(blur\|focus)\s*=' node_modules/phaser/dist/phaser.esm.js && ! grep -nE 'onblur\|onfocus' src/arena/arena.ts && pnpm exec playwright test e2e/arena-cycles.spec.ts e2e/arena-race-reset.spec.ts e2e/app-cycles.spec.ts` |
| AC-FE-05 | Shapes (Q-90). Under (b), two levers: (a) the game config sets `sdfShapes: false` under `render`, or at the top level if that is where 4.3.0's `GameConfig` type takes it, with a one-line comment naming Q-90; (b) the `bar` Graphics (`arena.ts:183`) is created with `miterLimit: 1`, the pre-4.3 joins, since `sdfShapes` does not cover miter joins; (c) in the after run each held view differs from its baseline in 0 pixels, counted by `measure.mjs` decoding both PNGs and comparing RGBA bytes. This also proves both settings took effect, since a misspelt key is ignored silently. A non-zero count is NEEDS-DECISION to Virgo with the before, after and diff PNGs, and the lane makes no further code change for it. Under (a): no key (check: `pnpm typecheck && ! grep -n 'sdfShapes' src/arena/arena.ts`); the four pairs go to Virgo side by side with a 4× crop, and G4 waits for his ruling; on a gate miss or a rejected look, (b) is the agreed fallback and the after run is repeated | (b): `pnpm typecheck && grep -nE 'sdfShapes:\s*false' src/arena/arena.ts && grep -nE 'miterLimit:\s*1' src/arena/arena.ts`; the pixel counts are checked by AC-FE-07 |
| AC-FE-06 | JS budget (CH-01, A-463). (a) `e2e/journey-budget.spec.ts` reads `merge-base-js-8c2f911.json` whatever the merge base, with a one-line comment citing this Brief; (b) added gzipped JS ≤ 40 KB over 411,341 B; (c) `audio-budget.spec.ts` still passes. A miss of (b) is NEEDS-DECISION | `pnpm build && pnpm exec playwright test e2e/journey-budget.spec.ts e2e/audio-budget.spec.ts` |
| AC-FE-07 | After run (A-460 to A-464, A-466). (a) On the upgrade head, in the same sitting as the baseline; if the Chrome version or boot time differs from the baseline's, the lane first re-runs the baseline from a worktree at the T-FE-01 commit, and never compares across sittings. (b) The report has one row per bound of A-460 to A-463 (baseline, after, bound), the four pixel counts, the JS growth over `3b4f32c` and over `8c2f911`, and one line `NOT-WORSE: PASS` or `NOT-WORSE: FAIL`. (c) On FAIL no code changes to pass: NEEDS-DECISION with the failing rows and the worst window's trace. One re-run in the sitting is allowed only when the report names an outside cause, such as an update dialog | `caffeinate -dimsu node docs/delivery/WI-20261218-01/spike/measure.mjs --full --shots --label after --compare baseline && grep -qF 'NOT-WORSE: PASS' docs/delivery/WI-20261218-01/spike/measure-after-report.md` |
| AC-FE-08 | Whole suite and guards (DRV-04, DRV-05). (a) `src/engine` and `src/app` unchanged since `3b4f32c`; (b) the whole suite and `audit_project.py` exit 0; (c) the envelope names these guards as passing: follow camera `journey-follow`; audio unlock `audio-unlock` and `src/app/audio/unlock.test.ts`; renderer and lifecycle `arena-cycles`, `arena-race-reset`, `app-cycles`; scenery `journey-scenery` (its colour check at `:92` covers y 263 to 563, where no SDF shape is drawn, RR §2) and `race-layout`; budget `journey-budget`, `audio-budget` | `git diff --exit-code 3b4f32c -- src/engine src/app && pnpm install --frozen-lockfile && pnpm typecheck && pnpm test && pnpm build && pnpm e2e && python3 <nextjs-principal-agent>/scripts/audit_project.py .` |
| AC-DC-01 | Each file in the DC row names `phaser` 4.3.0 where it states the current version; dated history in those files stays as written (an RV review item) | `python3 <technical-writer-agent>/scripts/doc_audit.py README.md && ! grep -n '4\.2\.1' README.md && grep -q '4\.3\.0' README.md && grep -q '4\.3\.0' CLAUDE.md && grep -q '4\.3\.0' docs/discovery/werewolf-chase/context-scan.md && grep -q 'WI-20261218-01' docs/architecture/adr/ADR-001-framework-free-fixed-step-race-engine.md` |

**Tasks:** in this order, each committed on its own with its ID on the lane branch (R-021). T-FE-02 comes before the bump so a fault already on 4.2.1 is found there. T-DC-01 runs after G3.

| Task | Lane | AC | Files or area | Proving command |
|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-01 | `spike/measure.mjs`, baseline outputs, `evidence/fe/shapes-baseline-*.png` | AC-FE-01's check |
| T-FE-02 | FE | AC-FE-02 | `src/arena/arena.ts` (trace counters), `e2e/arena-race-reset.spec.ts` | AC-FE-02's check |
| T-FE-03 | FE | AC-FE-03 | `package.json`, `pnpm-lock.yaml`, typing fixes under `src/arena/` | AC-FE-03's check |
| T-FE-04 | FE | AC-FE-04 | `src/arena/arena.ts`, `e2e/arena-cycles.spec.ts` | AC-FE-04's check |
| T-FE-05 | FE | AC-FE-05 | `src/arena/arena.ts` (game config; `miterLimit: 1` on the `bar` Graphics) | AC-FE-05's check |
| T-FE-06 | FE | AC-FE-06 | `e2e/journey-budget.spec.ts` | AC-FE-06's check |
| T-FE-07 | FE | AC-FE-07 | `spike/measure.mjs` (`--compare`, pixel counts), after outputs, `evidence/fe/shapes-after-*.png` | AC-FE-07's check |
| T-FE-08 | FE | AC-FE-08 | the whole suite, last | AC-FE-08's check |
| T-DC-01 | DC | AC-DC-01 | the DC row's files | AC-DC-01's check |

## 6. Data delta

**Migration intent:** not applicable: nothing is stored. The arena trace, a test hook, gains four counters.

```dbml
// In memory only (window.__arenaTest trace); no table is stored.
Table ArenaTrace {
  phaserLoopRunning bool [note: 'existing']
  phaserHidden int [note: 'new; count of Phaser.Core.Events.HIDDEN']
  phaserVisible int [note: 'new; count of Phaser.Core.Events.VISIBLE']
  phaserBlur int [note: 'new; count of Phaser.Core.Events.BLUR']
  phaserFocus int [note: 'new; count of Phaser.Core.Events.FOCUS']
}
```

### Process delta

not applicable

## 7. API sketch

No HTTP API.

| Method | Path | Request | Response | Errors |
|---|---|---|---|---|
| `new Phaser.Game` config | `src/arena/arena.ts` | `sdfShapes: false` under Q-90 (b) | unchanged | `WEBGL_UNAVAILABLE` as today |
| `arenaTrace` | `src/arena/arena.ts` | - | adds `phaserHidden`, `phaserVisible`, `phaserBlur`, `phaserFocus` | - |
| `measure.mjs` | `docs/delivery/WI-20261218-01/spike/` | `--full`, `--shots`, `--label <name>`, `--compare <label>` | JSON, report, shots (AC-FE-01, AC-FE-07) | always exits 0; the `NOT-WORSE` line is the verdict |

## 8. UI states

No screen or component changes; loading, empty and error states are as today, `WEBGL_UNAVAILABLE` included. The arena's look is DRV-02's.

## 9. Test cases

The figures are those of the AC each case covers.

TC-01 covers: AC-FE-01

```gherkin
Scenario: The baseline is recorded on 4.2.1 without touching the journey's evidence
  When measure.mjs runs with the label baseline on code equal to 3b4f32c
  Then 12 races and 4 stable held views are recorded, and WI-20261211-01's folder is unchanged
```

TC-02 covers: AC-FE-02

```gherkin
Scenario: Hiding and showing the tab never restarts Phaser's own loop
  When a race in progress is hidden, shown, blurred and focused
  Then Phaser received each event, its loop stays stopped and the arena keeps stepping
```

TC-03 covers: AC-FE-03

```gherkin
Scenario: The version is pinned exactly and the types hold
  When the frozen install, typecheck and unit tests run on 4.3.0
  Then each exits 0 with no type escape hatch added
```

TC-04 covers: AC-FE-04

```gherkin
Scenario: The host's window handlers survive the arena
  When the arena mounts, races, is destroyed, mounts again and is destroyed
  Then onblur and onfocus are the host's latest functions
```

TC-05 covers: AC-FE-05

```gherkin
Scenario: The shapes look as Virgo chose
  When each after view is compared with its baseline
  Then the result matches Q-90's answer
```

TC-06 covers: AC-FE-06

```gherkin
Scenario: The bundle stays inside the journey's budget
  When journey-budget and audio-budget run on the production build
  Then both pass against the 8c2f911 figure
```

TC-07 covers: AC-FE-07

```gherkin
Scenario: The race is not slower on 4.3.0
  When measure.mjs compares the after run with the same-sitting baseline
  Then the report says NOT-WORSE: PASS
```

TC-08 covers: AC-FE-08

```gherkin
Scenario: The whole suite and the named guards pass
  When the full suite runs with src/engine and src/app unchanged
  Then every command exits 0
```

TC-09 covers: AC-DC-01

```gherkin
Scenario: The docs name the version in use
  When doc_audit and the version greps run
  Then each exits 0
```

## 10. Risks and irreversible steps

| ID | Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|---|
| RK-36 | A 4.3 renderer change costs frame time at 200 runners | medium | lag at lead changes, what decision 40 was about | Q-90 (b); the same-sitting gate; a miss goes to Virgo (A-466) | FE |
| RK-37 | 4.3's new `visibilitychange`, `blur` and `focus` listeners restart Phaser's loop or leak across remounts | low | two loops: double steps | AC-FE-02, AC-FE-04; an RV break-it row | FE, RV |
| RK-38 | Added JS passes 40 KB over `8c2f911` (estimate about 37 KB: +8.1 KB measured at `bdb979a`, before the `a1a2b24` cleanup, plus the changelog's about 29 KB; T-FE-01 re-measures the base) | medium | a budget miss | AC-FE-06; NEEDS-DECISION. No Vite alias to `phaser-no-3d.js` without a new Brief version | FE, Virgo |
| RK-39 | Measurement noise decides the verdict; one chance 33 ms frame can fail the 1-window bound | medium | a false FAIL | A-464; a miss goes to Virgo with the trace (A-466), who can take Q-91's looser bound | FE |
| RK-40 | `journey-budget.spec.ts` already fails on `main` (no `merge-base-js-3b4f32c.json`; by reading, not run) | high | `pnpm e2e` red before any change | AC-FE-06; the delivery report says it was pre-existing | FE, orchestrator |
| RK-41 | A changelog claim relied on is wrong (VisibilityHandler removed, `WEBGL` still throws, about +29 KB, SDF by default) | low | a wrong deletion or a wasted task | AC-FE-04 a; the JS is measured; AC-FE-05 b's pixel diff | FE |

**Irreversible steps:** none. Push, merge and deploy happen only when Virgo asks (R-006).

**Trunk paths:** `package.json`, `pnpm-lock.yaml` (the phaser entries only), `src/arena/arena.ts`, `e2e/journey-budget.spec.ts`

### Rollout

**Flag:** none: the repository has no flag client, and a dependency version cannot be switched at runtime
**Kill switch:** take the README's rollback step, which reverts the last `gh-pages` commit (about 2 minutes, an estimate), then revert the merge commit on `main`; Pages takes a few minutes (an estimate) to serve the old build
**Exposure steps:** production build on this Mac (`vite preview`) → the same-sitting gate → deploy → one rehearsal race at 200 runners on the event laptop → the first event
**Launch checks:**
- the deployed build's gzipped JS: ≤ 40 KB added over 411,341 B at `8c2f911` (DRV-03)
- on the event laptop, one 200-runner race on the 60 s clock with the leader followed: no visible hitch at lead changes; shapes as Virgo ruled (DRV-01, DRV-02)
- on the event laptop, switch tabs mid-race and come back: the race continues on time (DRV-04)
**Flag cleanup:** n/a

## 11. Traceability

| Source (request / DRV) | AC | TC |
|---|---|---|
| CH-06, DRV-01 to DRV-03 | AC-FE-01 | TC-01 |
| CH-05, DRV-04 | AC-FE-02 | TC-02 |
| Virgo's request, R-015 | AC-FE-03 | TC-03 |
| CH-04, DRV-04 | AC-FE-04 | TC-04 |
| CH-03, Q-90, DRV-02 | AC-FE-05 | TC-05 |
| CH-01, A-463, DRV-03 | AC-FE-06 | TC-06 |
| CH-02, A-460 to A-462, DRV-01 | AC-FE-07 | TC-07 |
| DRV-04, DRV-05 | AC-FE-08 | TC-08 |
| DRV-05 (docs) | AC-DC-01 | TC-09 |

## 12. Open questions and assumptions

1. **Q-90, the shape look** (blocking; answered: (b), accepted: Virgo, "Accept as recommended", 2026-12-18).
   - (a) Keep 4.3's default. You judge the four held views before and after; the frame gate must pass; (b) is the agreed fallback.
   - (b) Set `render: { sdfShapes: false }` and create the progress-bar Graphics with `miterLimit: 1`: two levers, because 4.3's miter joins are a separate change from SDF and would still reach the bar window's 1.5 px outline. Expected to keep today's look; a 0-pixel diff proves it, and any difference goes to you with the before and after shots.
   - Recommended: (b). This is a dependency bump; under (b) the gate measures the library alone and nobody has to rule on looks mid-build. The runner shadow is `8 × scale` px high, at most 8 px, where a 32-sided ellipse and a true one are hard to tell apart. The speed gain is about 0.2 ms per frame for 200 ellipses in the changelog's mock-GL figures; the net cost on a real GPU is unmeasured. SDF can come with the art pilot and a design review.
   - Either way the shots are in `docs/delivery/WI-20261218-01/evidence/fe/`, linked from the FE envelope.
2. **Q-91, the "not worse" figures** (blocking; answered: accept, bound 1 window, accepted: Virgo, "Accept as recommended", 2026-12-18). Accept A-460 to A-464 and A-466 as the gate. Recommended: accept. The figures rest on the Task 7.b table in `docs/delivery/WI-20261211-01/spike/task-7b-report.md`:
   - The median was 120.5 fps in all 12 races. That may be the display's refresh ceiling (not in the sources), so the median may show only a large slowdown; the 1% low and the lead windows below are the finer signals.
   - The 1% low was 106.4 or 107.5 fps per race, a spread of 1.1 fps between runs of the same code, so −3 fps allows for spread and stays far above NFR-40's 86.
   - Lead frames: 377 of 378 windows had a worst frame ≤ 16.4 ms, and one had 33.2 ms. Recommended (A-462): at most 1 window in total with a frame ≥ 33 ms, what decision 40 accepted. The looser alternative is the baseline count plus 1, never more than 2, which treats one more slow window as noise; say so if you prefer it.
   - The JS line keeps the journey's 40 KB over `8c2f911` (A-463), the only JS budget you have accepted.
3. **Q-92, wait for a 4.3.1 patch?** (non-blocking; answered: no, accepted: Virgo, "Accept as recommended", 2026-12-18). Recommended: no. As of 2026-12-18, npm lists 4.3.0 (2026-12-10) as `latest` with no 4.3.x patch, and the 4.3.0 changelog read has no regression note. Its tail, the TypeScript list, was read only as a summary, and no issue tracker was searched. A later 4.3.x is a one-line follow-up with the same gate.

4. **Q-102, JS headroom after this item** (non-blocking; answered: (b), accepted: Virgo, "Accept as recommended", 2026-12-18). T-FE-06 fixes `journey-budget` at `8c2f911` (411,341 B). With about +37 KB estimated after 4.3 (RK-38), every later work item would have roughly 3 KB of gzipped JS before that spec fails.
   - (a) Keep 40 KB over `8c2f911` and accept the small headroom.
   - (b) After this item merges, record a new base at its merge commit, and let each later Brief set its own bound against it. The journey's 40 KB line closes with this item.
   - (c) Raise the 40 KB bound.
   - Recommended: (b). The journey's budget was for the journey; a fresh base keeps each later item's growth visible on its own. It changes nothing in this item's ACs: the next Brief records the base.

Accepting the Brief is G0 itself and is not listed as a question.

| ID | Assumption | Status |
|---|---|---|
| A-460 | NFR-40 in every race of the after run: median ≥ 108 fps, 1% low ≥ 86 fps, peak texture ≤ 62 MB | confirmed by Virgo, 2026-12-18 |
| A-461 | Per setting (clock × follow mode): lowest median ≥ baseline − 1 fps; lowest 1% low ≥ baseline − 3 fps | confirmed by Virgo, 2026-12-18 |
| A-462 | Lead windows whose worst frame is ≥ 33 ms: ≤ 1 in total (decision 40); no run of 3 or more frames over 33 ms; every frame < 50 ms | confirmed by Virgo, 2026-12-18 |
| A-463 | `journey-budget.spec.ts` reads the `8c2f911` figure whatever the merge base; ≤ 40 KB added over 411,341 B; growth over `3b4f32c` reported, not bounded | confirmed by Virgo, 2026-12-18 |
| A-464 | Same sitting: the reference Mac (A-381), the same Chrome version, no reboot, OS or Chrome update between the runs, `caffeinate -dimsu`, nothing else running | confirmed by Virgo, 2026-12-18 |
| A-465 | `render: { sdfShapes: false }` and `miterLimit: 1` on the `bar` Graphics | confirmed by Virgo, 2026-12-18 |
| A-466 | A miss of A-460 to A-463 is NEEDS-DECISION to Virgo with the trace; no code is changed to pass | confirmed by Virgo, 2026-12-18 |
| A-467 | The hide-and-show check is built as AC-FE-02 a and b describe | lane detail; not a question for Virgo |

### Implementation FAQ

IDs skip Q-93, Q-97 and Q-99, which round 1 removed. The access-control edge is not applicable: no accounts, no server and no new request (R-016).

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-94 | Deletion cascade: what else goes with the `onblur` and `onfocus` save? | Only those 5 lines and the `null` check AC-FE-04 c replaces. Nothing else reads them (`grep -rn "onblur\|onfocus" src e2e`: `arena.ts` and `arena-cycles.spec.ts:68` only) | answered |
| Q-95 | Conflicting state: the sitting breaks between T-FE-01 and T-FE-07 | AC-FE-07 a: re-run the baseline first | answered |
| Q-98 | `pnpm install` brings a new `eventemitter3` or another transitive change? | AC-FE-03 b | answered |
| Q-100 | The after run misses by one window or 0.5 fps: re-run until it passes? | No: AC-FE-07 c | answered |
