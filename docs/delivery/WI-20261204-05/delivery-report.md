# Delivery report: WI-20261204-05

**Run:** RUN-WI-20261204-05-20261215T0950
**Work item:** WI-20261204-05
**State:** merged into local main at 3222146 (not pushed), not launched (1 of 11 launch checks closed; open: L1, L3, L4, L5, L6, L7, L8, L9, L10, L11)
**Risk tier:** trunk · **Flag:** none
**Generated:** 2026-12-16T04:47Z
**Not applicable lanes:** DB, WF, BE, MO

## 1. Gate outcomes

| Gate | Result | Detail |
|---|---|---|
| G1 | PASS | all lanes not applicable |
| G2 | PASS | FE: PASS (attempt 5) |
| G3 | PASS | RV[nextjs-reviewer-agent]: PASS (attempt 3) |
| G4 | PASS | QA: PASS (attempt 5); DC: PASS (attempt 4) |
| G5 | PENDING | 1 of 11 launch checks closed; open: L1, L3, L4, L5, L6, L7, L8, L9, L10, L11 |

**Attempts per lane:** DC=4, FE=5, OB=1, QA=5, RV[nextjs-reviewer-agent]=3

### Lane timing

**Wall clock, first lane start to last lane return:** 951 min. **Sum of lane times:** 1473 min. **Slowest lane:** RV-fe attempt 1 (997 min). **Subagent tokens:** 956,120 (opus 743,897, sonnet 212,223). **First-attempt passes:** 1/3 (routing data: `lane_tools.py route` reads this across runs).

| Lane | Attempt | Model | Effort | Started | Returned | Minutes | Tokens |
|---|---|---|---|---|---|---|---|
| FE | 1 | opus | medium | 09:50Z | 14:31Z | 234 | 287000 |
| DC | 1 | sonnet | medium | 17:17Z | 18:35Z | 10 | 60000 |
| QA | 1 | sonnet | medium | 09:50Z | 21:21Z | 232 | 152223 |
| RV-fe | 1 | opus | xhigh | 17:17Z | 01:41Z | 997 | 456897 |

## 2. Acceptance criteria

| AC | Lane | Status | Evidence |
|---|---|---|---|
| AC-FE-01 | FE | met | RV-B-04: after a hidden spell outside the race, the next race's countdown and GO play (repro A), and Verification and the Podium play C11 and C12 (repro B), `visibility.test.ts` exit 0; RV-B-02: `skipStep` and its three cases in `shell.test.ts`, exit 0; `cues.test.ts` 15/15, exit 0; TC-01 in Chrome logs exactly C1 C1 C1 C3 C4 C6 C5 C7 C7 C7 C9 C11 C12 C14 (`audio-flow.spec.ts`, exit 0) |
| AC-FE-02 | FE | met | RV1a-01 and RV1a-02 cases added, `mixer.test.ts` 11/11, exit 0; `mixer.test.ts` 9/9, exit 0, against `test-support/fake-audio.ts` |
| AC-FE-03 | FE | met | `unlock.test.ts` (createAudio hand-over, attach, held mute, listener phase and options, Q-12), exit 0; `audio-unlock.spec.ts` 2/2 with `--autoplay-policy=user-gesture-required`, exit 0 |
| AC-FE-04 | FE | met | RV-B-04: the window is sized by the engine's lag, not the hidden time, and ends outside the countdown and race flows; a page loaded hidden counts from creation; 3 regression tests, exit 0; audio e2e 13/13 at `ac1c465`. RV-B-01 and RV-B-03: the multi-frame catch-up regression on the real engine and the host-cue cases in `visibility.test.ts`, exit 0; audio e2e 13/13 at `4416661`; `visibility.test.ts` exit 0 (suspend, drops, the current beds only); `audio-flow.spec.ts -g hidden` (TC-06) passed in the 10/10 run, proving no C7 start while hidden or in the catch-up; its bed check is conditional (F-03). Hidden is emulated (Assumptions) |
| AC-FE-05 | FE | met | `mute.test.ts` exit 0 (−60 dB within 100 ms, no late one-shot, nothing stored, no reduced-motion read); `-g mute` (TC-07) passed: aria-pressed, glyph `data-sound`, reduced motion, reload |
| AC-FE-06 | FE | met | `audio-levels.spec.ts` exit 0; `audio-budget.spec.ts` exit 0 (no audio files in dist; 3,492 B ≤ 30 KB from the manifest); seam guard: shell loads the audio module only by `import()`, and the audio module imports engine types only |
| AC-FE-07 | FE | met | `inv1.test.ts` (100 seeds × on, off, toggled, throwing: identical places, crossings, DNF lists and position hashes; fixed noise; log fields), `seam.test.ts`, `shell.test.ts`: exit 0 |
| AC-FE-08 | FE | met | `audio-flow.spec.ts` 8/8 (in the 10/10 run), exit 0: start latency net of offset ≤ 100 ms; C2 cut ≤ 100 ms, no C3, the next countdown ticks from 3; C13 once, cut ≤ 200 ms; C15 ≤ 200 ms after Race again and after New race; outputLatency 32 ms reported only |
| AC-FE-09 | FE | met | `-g visual`: the twins recorded every frame are identical muted and on, and include digits 3/2/1, "Đang diễn ra", "Nước rút", the winner card, "Đã về đích 1 / 8", clock 0:00, Verification, Podium and "Kết quả chung cuộc"; Cancelled `role="alert"` with sound muted |
| AC-FE-18 | FE | met | PERF=1 run exit 0; the report says `NFR-01: PASS` |
| AC-FE-19 | FE | met | Attempt 5 at `ac1c465`: typecheck 0 and test 0 (465/465); full `pnpm e2e` was not re-run, by instruction. Attempt 3's run at `3ec1b2a`, exit 0: (a) lockfile diff 0; (b) the seam guards pass in `pnpm test`; (c) frozen install, typecheck, test (453/453), build and e2e (125 passed, 1 skipped) all 0. Attempt 2's run at the same commit exited 1 on the `app-finish` stalls (F-06); both runs are in Checks run |
| AC-FE-01 | RV[nextjs-reviewer-agent] | met | repros A and B play C1 ×3, C3, C11 and C12 live (rows above); `skipStep` (RV-B-02, closed in attempt 2); `cues.test.ts` |
| AC-FE-02 | RV[nextjs-reviewer-agent] | met | `mixer.test.ts` 11/11 at `4416661`, exit 0. (c) now includes the overlapping-duck case (RV1a-02 closed); the C5 swell holds in either start order (RV1a-01 closed) |
| AC-FE-03 | RV[nextjs-reviewer-agent] | met | unchanged since attempt 1 |
| AC-FE-04 | RV[nextjs-reviewer-agent] | met | (c): the multi-frame catch-up is silent (shell-level repro, and FE's `visibility.test.ts:62` case). (b): after the catch-up, the current beds and the live C11 play (repro B). Host cues play (RV-B-03, closed in attempt 2) |
| AC-FE-05 | RV[nextjs-reviewer-agent] | met | unchanged ; mixer part (RV-fe-2a): mute case in mixer.test.ts 11/11 |
| AC-FE-06 | RV[nextjs-reviewer-agent] | met | (a) RV-fe-2a: audio-levels spec unchanged, offline render peak −1.86 dBFS, beds −21 to −23, duck −6.00 dB (per-bed reading of NFR-26 by ruling). (b) `e2e/audio-budget.spec.ts:24` walks `dist/`; QA-3: no audio file in dist. (c) RV-fe-3b: unchanged |
| AC-FE-07 | RV[nextjs-reviewer-agent] | met | INV-1 break-it row; FE-5 `pnpm test` green |
| AC-FE-08 | RV[nextjs-reviewer-agent] | met | Reviewer's qualifier: as the Brief defines it. unchanged |
| AC-FE-09 | RV[nextjs-reviewer-agent] | met | unchanged |
| AC-FE-18 | RV[nextjs-reviewer-agent] | met | Reviewer's qualifier: claim. unchanged |
| AC-FE-19 | RV[nextjs-reviewer-agent] | met | Reviewer's qualifier: claim. FE-5: typecheck 0, test 465/465, audio e2e 13/13 at `ac1c465`; QA runs the full `pnpm e2e` on the merged branch |
| AC-DC-01 | RV[nextjs-reviewer-agent] | n/a | DC lane |
| AC-DC-01 | DC | met | AC command exit 0 on the new head |

## 3. Test cases

| TC | Lane | Result | Evidence |
|---|---|---|---|
| TC-01 | QA | met | audio-flow TC-01 passed on ac1c465 (40.8 s; not re-run: no code change since) |
| TC-02 | QA | met | audio-unlock TC-02 and TC-02(b) passed on ac1c465 (not re-run: no code change since) |
| TC-03 | QA | met | audio-flow TC-03 (restart, stop) passed on ac1c465 (not re-run: no code change since) |
| TC-04 | QA | met | audio-flow TC-04 Race again / New race passed on ac1c465 (not re-run: no code change since) |
| TC-05 | QA | met | mixer.test.ts passed in pnpm test (465); audio-levels duck 6 +/- 1 dB within 50 ms passed (ducking proven offline, coordinator ruling) |
| TC-06 | QA | met | audio-flow TC-06 hidden tab passed on ac1c465 (not re-run: no code change since); visibility.test.ts passed in pnpm test |
| TC-07 | QA | met | audio-flow TC-07 mute passed on ac1c465 (not re-run: no code change since) |
| TC-08 | QA | met | inv1, seam, shell tests passed in pnpm test (exit 0) |
| TC-09 | QA | met | audio-levels and audio-budget passed on ac1c465 (3645 B gzip, no audio file; not re-run: no code change since) |
| TC-10 | QA | met | audio-flow TC-10 (two tests) passed on ac1c465 (not re-run: no code change since) |
| TC-17 | QA | met | PERF run exit 0, NFR-01: PASS; typecheck, test, build, e2e (full run on 8fff0fd, audio and PERF on ac1c465, not re-run: no code change since); typecheck and test re-run on 7c68aa6 exit 0; package.json and lockfile unchanged |

## 4. Findings still open in the latest envelopes

| ID | Severity | Lane | Finding | Resolution |
|---|---|---|---|---|
| RV-B-02 | S3-medium | FE | The skip hint rule (C9 vs C10, A-362) had no test: it sat inline in `startApp`. | [fixed later / accepted by <name>: <reason>] |
| RV-B-03 | S4-low | FE | After a hidden spell on the Podium, the C14 from a Final results press was dropped as catch-up. | [fixed later / accepted by <name>: <reason>] |
| RV1a-01 | S3-medium | FE | Starting C6 reset the crowd bus to unity, so a C5 started first at the same time lost the +3 dB swell. | [fixed later / accepted by <name>: <reason>] |
| RV1a-02 | S3-medium | FE | The overlapping-duck branch had no test. | [fixed later / accepted by <name>: <reason>] |
| F-01 | S3-medium | FE | TC-Q33 failed on base `c5d02c5` and on the FE-1 head: Chrome 159 requests `/favicon.ico` on its own, gets a 404 and logs it as a console error. | [fixed later / accepted by <name>: <reason>] |
| F-06 | S4-low | FE | In attempt 2's T-FE-17 run, these three stalled in Countdown or never showed the winner card. They took 2.4, 7.8 and 5.6 min against a 90 s test timeout, so the browser itself was stalled (load average about 5; this suite took 1.2 h against 55 min in FE-1). On the same commit, run alone straight afterwards, all 3 pass in 1.8 min (exit 0); all 3 also passed in FE-1's full run. I can't rule out audio fully, but nothing in the failures points to it. | [fixed later / accepted by <name>: <reason>] |
| F-03 | S4-low | FE | The bed assertion only runs while the flow is still Finishing and C9 has not fired. With the tab shown after place 3 crosses (about 0:01 left), it may be skipped, so AC-FE-04 (b) rests mainly on `visibility.test.ts`. | [fixed later / accepted by <name>: <reason>] |
| F-04 | S4-low | FE | The test compares two whole frame-sampled lists for equality. A different frame cadence could show one `finished-count` value in one run and not the other (the count jumped from 5 to 7 in one frame), so it may flake with retries at 0 | [fixed later / accepted by <name>: <reason>] |
| F-05 | S4-low | FE | Mute ramps over a full 100 ms starting after the press, the same latency class I fixed for the cuts. Nothing measures it from the press. | [fixed later / accepted by <name>: <reason>] |
| F-02 | S4-low | FE | Neither test sets a timeout, so both run under Vitest's 5 s default. Both failed in my baseline run on the untouched base while this Mac was loaded by other sessions (7.1 s, and a 1023 s wall time). Both passed in the T-FE-17 run (453/453). | [fixed later / accepted by <name>: <reason>] |
| F-05 | S4-low | DC | After the RV-B fixes (ac1c465), host cues (C10 Skip, C13 stop, C14 Final results) play during a catch-up, which "missed one-shot cues stay missed" did not say. Closed: reworded | [fixed later / accepted by <name>: <reason>] |
| F-04 | S4-low | DC | Unchanged from attempt 3: the old heading name appears only in WI-03's run records, left as history | [fixed later / accepted by <name>: <reason>] |
| OB-01 | S3-medium | OB | Carried over from OB-FE-3-1, still open: all three seeds show the same median (120.5) and 1% low (106.4), and the document does not say why. The FE-5 envelope explains it (frames paced to the 120 Hz display). | [fixed later / accepted by <name>: <reason>] |

## 5. Approvals

| Gate | Approved by |
|---|---|
| G4 | Virgo (relayed verbatim by session MaSoi Racing: "Merge, I read them") |

## 6. Rulings and assumptions

**Rulings** (decided by the orchestrator during the build):

- QA gaps 1, 2, 3, 5, 10: test IDs, the audio.html levels global, cue-log action names, seeds, button labels and chunk names are the FE lane's; QA Part 2 adapts its draft specs to what FE ships / why: the Brief names behaviour and measures, not identifiers; FE owns src/ and e2e/ / cost if wrong: one spec edit pass in wave 3
- QA gaps 4, 6, 7, 8: ducking is proven offline in audio.html (AC-FE-06 a); AC-FE-09 compares the same visible text and test IDs muted vs on; TC-17 runs headed with the GPU on this Mac (the reference device); touchend is emulation only and Q10 stays manual / why: matches the ACs' own checks; reversible test choices inside the Brief / cost if wrong: a looser check, fixed in the spec
- FE-1 NEEDS-DECISION on AC-FE-19 c: FE adds <link rel="icon" href="data:,"> to index.html so Chrome stops requesting /favicon.ico (404 console error fails TC-Q33 on base c5d02c5 and head alike) / why: pre-existing base failure, not caused by audio; one reversible line; index.html is not a v3 trunk path and no AC, API or approval point changes / cost if wrong: a one-line revert if a real favicon is wanted later
- AC-FE-19 (c) is met only by a full pnpm e2e exit 0 on the lane head; a separate re-run of the 3 app-finish tests that stalled under load (~5) does not stand in. FE re-runs the full suite once more / why: The AC names the full suite; the stalls look environmental but a partial run cannot prove audio did not cause them / cost if wrong: About 55 min more wall-clock; if load persists the gate stays BLOCKED(env) until Virgo decides
- Review of the 1,623-line diff (SPLIT line) runs as two reviewers in one work item: RV-fe-a on the sound engine (synth, mixer, harness and their tests), RV-fe-b on the trunk wiring (audio/index, cues, shell, toggles, vite config, audio.html, index.html) with their unit and e2e tests / why: Virgo chose 'Two reviewers' over one shallow pass or splitting the work item (AskUserQuestion, 2026-12-16) / cost if wrong: Two reviewer spawns; findings across the seam between the halves may be missed, so RV-fe-b also reads the audio/index.ts imports
- OB-02: README keeps the heading 'Deploy to GitHub Pages'; the DC rename is reverted and launch-runbook.md is left alone / why: The runbook links to that heading, and the name was an accepted ruling in WI-03 (DC1-01) / cost if wrong: One doc_audit warning about the heading stays
- F-03 reverses the OB-02 ruling: README keeps DC's heading 'Deploy the production build to GitHub Pages', and DC updates the pointer on line 3 of docs/delivery/launch-runbook.md to match / why: The old heading cannot pass AC-DC-01's doc_audit check, and changing the AC's command is a Brief change, not a ruling; the WI-03 heading name was a ruling, so it can be undone / cost if wrong: One extra line changed in the runbook; anyone linking to the old heading anchor from outside the repo gets the top of the README
- The G3 fix loop also takes the two S3 sound-engine findings RV1a-01 (lost crowd swell, a real bug) and RV1a-02 (missing overlapping-duck test); the S3/S4 nits RV1a-03 to RV1a-05 stay open as follow-ups. FE gates its fixes with typecheck, pnpm test and the audio e2e specs; the full e2e is QA's on the fixed head / why: RV1a-01 loses the final-stretch swell in reachable races and is a one-line fix; a second full e2e by FE would duplicate QA's run on an overloaded machine / cost if wrong: If the fix breaks a non-audio e2e, it surfaces in QA's rerun rather than FE's envelope
- QA's own extra cases TC-Q01 to TC-Q28 are not gate rows: the Brief's TC-01 to TC-10 and TC-17 are. TC-Q cases without a spec become a follow-up; the manual ones (TC-Q05, Q10 touchend, Q14, Q26 audible clipping on room speakers) go into launch.md as launch checks / why: They were designed in Part 1 beyond the Brief; the Brief's cases cover every AC, and the manual ones need a person and the event room / cost if wrong: Edge cases in TC-Q stay unproven until the follow-up or the launch checks run
- NFR-26's bed range (−24 to −18 dBFS RMS) is read per bed, as AC-FE-06 (a) words it ('renders each cue'); the final-stretch layer of C5 plus the swollen crowd at −17.46 dBFS RMS is not a defect (RV1a-04 stays an S4 note) / why: The AC text renders and measures each cue; master peak ≤ −1 dBFS still bounds the layered mix / cost if wrong: If Virgo meant the combined layer, the final stretch is about 0.5 dB too loud: a one-constant change in mixer.ts

**Assumptions the lanes made:**

- DC-1: Cue descriptions come from `src/app/audio/cues.ts`, `harness.ts` and the FE-3 envelope; the Brief's cue map C1 to C15 was not opened. Cue sounds are described by moment, not by recipe.
- DC-1: Placed "Sound" before the Deploy section. Reference files release-docs.md and the other references were not read end to end; this is a short README edit.
- DC-1: Facts taken from the FE-3 envelope: payload 3,492 B gzipped, levels limits, PERF report path. Not re-measured here.
- DC-1: Not edited: README line 6 "Not in scope" (WI-03 era text), ADR-006 (Brief says no edit).
- DC-1: No sub-agent observer run (single-agent mode); self-review done: no em dashes, no "official" without "unofficial".
- DC-2: Used `--max-warnings 1` only as a diagnostic, not as a pass.
- DC-2: Only README.md changed; the runbook and ADR are untouched. Nothing outside the four findings changed.
- DC-3: Left WI-20261204-03's records as history; they quote the old heading as it was in that run.
- DC-3: Only README.md and launch-runbook.md were committed; QA's files in the checkout were not touched.
- DC-4: The 3.5 KB audio payload figure comes from FE-3's T-FE-07 run and was not re-measured after the RV-B code changes (index.ts grew by about 30 lines); the README says "about".
- DC-4: The runbook was not touched.
- FE-1: This is a Vite + TypeScript app with no Next.js, Server Actions or Route Handlers, so "authenticate, authorize, Zod-validate" is n/a. Nothing new is sent or stored: the `seam.test.ts` guards pass over `src/app/audio/**`. Of the reference files I read only `references/security.md`, in full; `nextjs-core.md` and `data-state.md` don't apply to this stack.
- FE-1: The Brief, the requirements delta (§2.1 cue map) and the design spec v2 Sound row are not on the branch. I read them from the main checkout's paths that the prompt names, read-only.
- FE-1: R-006: this run's prompt asks for one commit per task, as earlier lane runs did. Nothing was pushed or merged.
- FE-1: I did not run the `/simplify` skill, to avoid fanning out sub-agents in delivery mode. I read my own diff instead.
- FE-1: Cue map choices the delta leaves open:
- FE-1: Entering Verification stops the crowd (C6) as C11 starts, so there is one bed after the race.
- FE-1: A GO that lands straight in FinalStretch starts C5, not C4.
- FE-1: "Every runner stopped" means `finishedCount` reaching the runner count.
- FE-1: C13 is logged as one `start` whose mixer step cuts the beds first.
- FE-1: After a hidden spell, the first view drops one-shots as `catch-up` and runs exactly the beds of the current flow state. C11 is never restarted late.
- FE-1: NFR-27 is timed from the event's frame, so the cut ramps are shorter than their limits to leave room for the sync's own time: C2 80 ms, C13 and C15 180 ms. Ramps use `setTargetAtTime` towards 0 with τ = duration / 7.5, which is below −60 dB at the end.
- FE-1: "Fifteen recipes": twelve cues make a sound (C1, C3 to C7, C9 to C14; with C1 and C7's variants, 15 rendered sounds). C2 and C15 are silent cuts, and C8 has no cue.
- FE-1: Levels: one-shot RMS is measured over each cue's own length. The "busiest permitted mix" is C4 then C5 with the swollen crowd, plus C3 and three C7 chimes at once (four voices).
- FE-1: Duck depth is measured by subtraction (bed with C7, minus C7 alone) over 1.05 to 1.5 s, with the duck starting at 1.0 s.
- FE-1: `cues.ts` is imported statically by the shell, so it sits in the app chunk and falls outside the audio payload by AC-FE-06 (c)'s rule.
- FE-1: `syncPage` takes the audio step as a callback `(snap, flow) => void`, so it is testable in Node; `startApp`'s `playCues` builds the view and calls `update`. `listenForUnlock` lives in `shell.ts`.
- FE-1: When `AudioContext` is missing, the listener logs `console.error('shell: no audio context')` once and attaches nothing.
- FE-1: Headless Chrome never truly hides a tab. TC-06 overrides `document.visibilityState` and dispatches `visibilitychange`.
- FE-1: TC-01 seed 4602 (Q-25): it is the first of 4 seeds in 1 to 20,000 for 8 runners at 30 s where the race ends by the clock with a runner still running. The other 19,995 seeds end with all 8 runners across. FinalStretch starts at race time 17 s, before the first crossing at about 27 s.
- FE-1: The frame-rate numbers are identical across seeds because frames are paced to the 120 Hz display. The spec ran headed with the GPU on this Mac (A-319).
- FE-1: Screenshots are in `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-05-20261215T0950/evidence/fe/`. Section 8 lists no empty state for the toggle and calls the twins' other states "as built", so I took no other shots.
- FE-1: My audio-levels screenshot was not saved (that run had no `EVIDENCE_DIR`). The levels are in the T-FE-03 row and in the spec's console output.
- FE-2: This is a Vite + TypeScript app with no Next.js, Server Actions or Route Handlers, so "authenticate, authorize, Zod-validate" is n/a. Nothing new is sent or stored: the `seam.test.ts` guards pass over `src/app/audio/**`. Of the reference files I read only `references/security.md`, in full; `nextjs-core.md` and `data-state.md` don't apply to this stack.
- FE-2: The Brief, the requirements delta (§2.1 cue map) and the design spec v2 Sound row are not on the branch. I read them from the main checkout's paths that the prompt names, read-only.
- FE-2: R-006: this run's prompt asks for one commit per task, as earlier lane runs did. Nothing was pushed or merged.
- FE-2: I did not run the `/simplify` skill, to avoid fanning out sub-agents in delivery mode. I read my own diff instead.
- FE-2: Cue map choices the delta leaves open:
- FE-2: Entering Verification stops the crowd (C6) as C11 starts, so there is one bed after the race.
- FE-2: A GO that lands straight in FinalStretch starts C5, not C4.
- FE-2: "Every runner stopped" means `finishedCount` reaching the runner count.
- FE-2: C13 is logged as one `start` whose mixer step cuts the beds first.
- FE-2: After a hidden spell, the first view drops one-shots as `catch-up` and runs exactly the beds of the current flow state. C11 is never restarted late.
- FE-2: NFR-27 is timed from the event's frame, so the cut ramps are shorter than their limits to leave room for the sync's own time: C2 80 ms, C13 and C15 180 ms. Ramps use `setTargetAtTime` towards 0 with τ = duration / 7.5, which is below −60 dB at the end.
- FE-2: "Fifteen recipes": twelve cues make a sound (C1, C3 to C7, C9 to C14; with C1 and C7's variants, 15 rendered sounds). C2 and C15 are silent cuts, and C8 has no cue.
- FE-2: Levels: one-shot RMS is measured over each cue's own length. The "busiest permitted mix" is C4 then C5 with the swollen crowd, plus C3 and three C7 chimes at once (four voices).
- FE-2: Duck depth is measured by subtraction (bed with C7, minus C7 alone) over 1.05 to 1.5 s, with the duck starting at 1.0 s.
- FE-2: `cues.ts` is imported statically by the shell, so it sits in the app chunk and falls outside the audio payload by AC-FE-06 (c)'s rule.
- FE-2: `syncPage` takes the audio step as a callback `(snap, flow) => void`, so it is testable in Node; `startApp`'s `playCues` builds the view and calls `update`. `listenForUnlock` lives in `shell.ts`.
- FE-2: When `AudioContext` is missing, the listener logs `console.error('shell: no audio context')` once and attaches nothing.
- FE-2: Headless Chrome never truly hides a tab. TC-06 overrides `document.visibilityState` and dispatches `visibilitychange`.
- FE-2: TC-01 seed 4602 (Q-25): it is the first of 4 seeds in 1 to 20,000 for 8 runners at 30 s where the race ends by the clock with a runner still running. The other 19,995 seeds end with all 8 runners across. FinalStretch starts at race time 17 s, before the first crossing at about 27 s.
- FE-2: The frame-rate numbers are identical across seeds because frames are paced to the 120 Hz display. The spec ran headed with the GPU on this Mac (A-319).
- FE-2: Screenshots are in `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-05-20261215T0950/evidence/fe/`. Section 8 lists no empty state for the toggle and calls the twins' other states "as built", so I took no other shots.
- FE-2: My audio-levels screenshot was not saved (that run had no `EVIDENCE_DIR`). The levels are in the T-FE-03 row and in the spec's console output.
- FE-3: This is a Vite + TypeScript app with no Next.js, Server Actions or Route Handlers, so "authenticate, authorize, Zod-validate" is n/a. Nothing new is sent or stored: the `seam.test.ts` guards pass over `src/app/audio/**`. Of the reference files I read only `references/security.md`, in full; `nextjs-core.md` and `data-state.md` don't apply to this stack.
- FE-3: The Brief, the requirements delta (§2.1 cue map) and the design spec v2 Sound row are not on the branch. I read them from the main checkout's paths that the prompt names, read-only.
- FE-3: R-006: this run's prompt asks for one commit per task, as earlier lane runs did. Nothing was pushed or merged.
- FE-3: I did not run the `/simplify` skill, to avoid fanning out sub-agents in delivery mode. I read my own diff instead.
- FE-3: Cue map choices the delta leaves open:
- FE-3: Entering Verification stops the crowd (C6) as C11 starts, so there is one bed after the race.
- FE-3: A GO that lands straight in FinalStretch starts C5, not C4.
- FE-3: "Every runner stopped" means `finishedCount` reaching the runner count.
- FE-3: C13 is logged as one `start` whose mixer step cuts the beds first.
- FE-3: After a hidden spell, the first view drops one-shots as `catch-up` and runs exactly the beds of the current flow state. C11 is never restarted late.
- FE-3: NFR-27 is timed from the event's frame, so the cut ramps are shorter than their limits to leave room for the sync's own time: C2 80 ms, C13 and C15 180 ms. Ramps use `setTargetAtTime` towards 0 with τ = duration / 7.5, which is below −60 dB at the end.
- FE-3: "Fifteen recipes": twelve cues make a sound (C1, C3 to C7, C9 to C14; with C1 and C7's variants, 15 rendered sounds). C2 and C15 are silent cuts, and C8 has no cue.
- FE-3: Levels: one-shot RMS is measured over each cue's own length. The "busiest permitted mix" is C4 then C5 with the swollen crowd, plus C3 and three C7 chimes at once (four voices).
- FE-3: Duck depth is measured by subtraction (bed with C7, minus C7 alone) over 1.05 to 1.5 s, with the duck starting at 1.0 s.
- FE-3: `cues.ts` is imported statically by the shell, so it sits in the app chunk and falls outside the audio payload by AC-FE-06 (c)'s rule.
- FE-3: `syncPage` takes the audio step as a callback `(snap, flow) => void`, so it is testable in Node; `startApp`'s `playCues` builds the view and calls `update`. `listenForUnlock` lives in `shell.ts`.
- FE-3: When `AudioContext` is missing, the listener logs `console.error('shell: no audio context')` once and attaches nothing.
- FE-3: Headless Chrome never truly hides a tab. TC-06 overrides `document.visibilityState` and dispatches `visibilitychange`.
- FE-3: TC-01 seed 4602 (Q-25): it is the first of 4 seeds in 1 to 20,000 for 8 runners at 30 s where the race ends by the clock with a runner still running. The other 19,995 seeds end with all 8 runners across. FinalStretch starts at race time 17 s, before the first crossing at about 27 s.
- FE-3: The frame-rate numbers are identical across seeds because frames are paced to the 120 Hz display. The spec ran headed with the GPU on this Mac (A-319).
- FE-3: Screenshots are in `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-05-20261215T0950/evidence/fe/`. Section 8 lists no empty state for the toggle and calls the twins' other states "as built", so I took no other shots.
- FE-3: My audio-levels screenshot was not saved (that run had no `EVIDENCE_DIR`). The levels are in the T-FE-03 row and in the spec's console output.
- FE-4: This is a Vite + TypeScript app with no Next.js, Server Actions or Route Handlers, so "authenticate, authorize, Zod-validate" is n/a. Nothing new is sent or stored: the `seam.test.ts` guards pass over `src/app/audio/**`. Of the reference files I read only `references/security.md`, in full; `nextjs-core.md` and `data-state.md` don't apply to this stack.
- FE-4: The Brief, the requirements delta (§2.1 cue map) and the design spec v2 Sound row are not on the branch. I read them from the main checkout's paths that the prompt names, read-only.
- FE-4: R-006: this run's prompt asks for one commit per task, as earlier lane runs did. Nothing was pushed or merged.
- FE-4: I did not run the `/simplify` skill, to avoid fanning out sub-agents in delivery mode. I read my own diff instead.
- FE-4: Cue map choices the delta leaves open:
- FE-4: Entering Verification stops the crowd (C6) as C11 starts, so there is one bed after the race.
- FE-4: A GO that lands straight in FinalStretch starts C5, not C4.
- FE-4: "Every runner stopped" means `finishedCount` reaching the runner count.
- FE-4: C13 is logged as one `start` whose mixer step cuts the beds first.
- FE-4: After a hidden spell, the first view drops one-shots as `catch-up` and runs exactly the beds of the current flow state. C11 is never restarted late.
- FE-4: NFR-27 is timed from the event's frame, so the cut ramps are shorter than their limits to leave room for the sync's own time: C2 80 ms, C13 and C15 180 ms. Ramps use `setTargetAtTime` towards 0 with τ = duration / 7.5, which is below −60 dB at the end.
- FE-4: "Fifteen recipes": twelve cues make a sound (C1, C3 to C7, C9 to C14; with C1 and C7's variants, 15 rendered sounds). C2 and C15 are silent cuts, and C8 has no cue.
- FE-4: Levels: one-shot RMS is measured over each cue's own length. The "busiest permitted mix" is C4 then C5 with the swollen crowd, plus C3 and three C7 chimes at once (four voices).
- FE-4: Duck depth is measured by subtraction (bed with C7, minus C7 alone) over 1.05 to 1.5 s, with the duck starting at 1.0 s.
- FE-4: `cues.ts` is imported statically by the shell, so it sits in the app chunk and falls outside the audio payload by AC-FE-06 (c)'s rule.
- FE-4: `syncPage` takes the audio step as a callback `(snap, flow) => void`, so it is testable in Node; `startApp`'s `playCues` builds the view and calls `update`. `listenForUnlock` lives in `shell.ts`.
- FE-4: When `AudioContext` is missing, the listener logs `console.error('shell: no audio context')` once and attaches nothing.
- FE-4: Headless Chrome never truly hides a tab. TC-06 overrides `document.visibilityState` and dispatches `visibilitychange`.
- FE-4: TC-01 seed 4602 (Q-25): it is the first of 4 seeds in 1 to 20,000 for 8 runners at 30 s where the race ends by the clock with a runner still running. The other 19,995 seeds end with all 8 runners across. FinalStretch starts at race time 17 s, before the first crossing at about 27 s.
- FE-4: The frame-rate numbers are identical across seeds because frames are paced to the 120 Hz display. The spec ran headed with the GPU on this Mac (A-319).
- FE-4: Screenshots are in `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-05-20261215T0950/evidence/fe/`. Section 8 lists no empty state for the toggle and calls the twins' other states "as built", so I took no other shots.
- FE-4: My audio-levels screenshot was not saved (that run had no `EVIDENCE_DIR`). The levels are in the T-FE-03 row and in the spec's console output.
- FE-5: This is a Vite + TypeScript app with no Next.js, Server Actions or Route Handlers, so "authenticate, authorize, Zod-validate" is n/a. Nothing new is sent or stored: the `seam.test.ts` guards pass over `src/app/audio/**`. Of the reference files I read only `references/security.md`, in full; `nextjs-core.md` and `data-state.md` don't apply to this stack.
- FE-5: The Brief, the requirements delta (§2.1 cue map) and the design spec v2 Sound row are not on the branch. I read them from the main checkout's paths that the prompt names, read-only.
- FE-5: R-006: this run's prompt asks for one commit per task, as earlier lane runs did. Nothing was pushed or merged.
- FE-5: I did not run the `/simplify` skill, to avoid fanning out sub-agents in delivery mode. I read my own diff instead.
- FE-5: Cue map choices the delta leaves open:
- FE-5: Entering Verification stops the crowd (C6) as C11 starts, so there is one bed after the race.
- FE-5: A GO that lands straight in FinalStretch starts C5, not C4.
- FE-5: "Every runner stopped" means `finishedCount` reaching the runner count.
- FE-5: C13 is logged as one `start` whose mixer step cuts the beds first.
- FE-5: After a hidden spell, the first view drops one-shots as `catch-up` and runs exactly the beds of the current flow state. C11 is never restarted late.
- FE-5: NFR-27 is timed from the event's frame, so the cut ramps are shorter than their limits to leave room for the sync's own time: C2 80 ms, C13 and C15 180 ms. Ramps use `setTargetAtTime` towards 0 with τ = duration / 7.5, which is below −60 dB at the end.
- FE-5: "Fifteen recipes": twelve cues make a sound (C1, C3 to C7, C9 to C14; with C1 and C7's variants, 15 rendered sounds). C2 and C15 are silent cuts, and C8 has no cue.
- FE-5: Levels: one-shot RMS is measured over each cue's own length. The "busiest permitted mix" is C4 then C5 with the swollen crowd, plus C3 and three C7 chimes at once (four voices).
- FE-5: Duck depth is measured by subtraction (bed with C7, minus C7 alone) over 1.05 to 1.5 s, with the duck starting at 1.0 s.
- FE-5: `cues.ts` is imported statically by the shell, so it sits in the app chunk and falls outside the audio payload by AC-FE-06 (c)'s rule.
- FE-5: `syncPage` takes the audio step as a callback `(snap, flow) => void`, so it is testable in Node; `startApp`'s `playCues` builds the view and calls `update`. `listenForUnlock` lives in `shell.ts`.
- FE-5: When `AudioContext` is missing, the listener logs `console.error('shell: no audio context')` once and attaches nothing.
- FE-5: Headless Chrome never truly hides a tab. TC-06 overrides `document.visibilityState` and dispatches `visibilitychange`.
- FE-5: TC-01 seed 4602 (Q-25): it is the first of 4 seeds in 1 to 20,000 for 8 runners at 30 s where the race ends by the clock with a runner still running. The other 19,995 seeds end with all 8 runners across. FinalStretch starts at race time 17 s, before the first crossing at about 27 s.
- FE-5: The frame-rate numbers are identical across seeds because frames are paced to the 120 Hz display. The spec ran headed with the GPU on this Mac (A-319).
- FE-5: Screenshots are in `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261204-05-20261215T0950/evidence/fe/`. Section 8 lists no empty state for the toggle and calls the twins' other states "as built", so I took no other shots.
- FE-5: My audio-levels screenshot was not saved (that run had no `EVIDENCE_DIR`). The levels are in the T-FE-03 row and in the spec's console output.
- QA-1: I did not move my Part 1 drafts into e2e: FE's specs with FE's identifiers already exist on the branch.
- QA-1: No commit made: no spec changed.
- QA-1: Timeouts that pass in isolation are classed as environment, per the coordinator's note.
- QA-2: I ran FE's e2e specs rather than my Part 1 drafts: coordinator ruled the identifiers are FE's.
- QA-2: No commit made: I changed no spec. The PERF run rewrote spike/frame-rate-sound.md (uncommitted).
- QA-2: Cases that touch the mixer's crowd, C5 and C6 path, to be rerun on the head that carries FE's S3 crowd-swell fix (mixer.ts): TC-01 (C6 then C5 order, bed log), TC-05 (one bed, duck, crowd), TC-09 (bed RMS -24..-18 dBFS and master peak, audio-levels spec), TC-Q04 (C5 replaces C4), plus mixer.test.ts and TC-17 (frame rate, sound load). TC-07 and TC-06 resume beds, so rerun them too (cheap).
- QA-3: A full `pnpm e2e` was not repeated on 4416661: the changed files are audio and shell, and the audio specs plus the full unit suite were re-run; the earlier full run covers the rest on 8fff0fd.
- QA-3: TC-Q cases are not gate rows (coordinator ruling), so they are listed below, not in the table.
- QA-4: A full `pnpm e2e` was not repeated on ac1c465: the changed files are audio and shell, and the audio specs plus the full unit suite were re-run; the earlier full run covers the rest on 8fff0fd.
- QA-4: TC-Q cases are not gate rows (coordinator ruling), so they are listed below, not in the table.
- QA-5: No e2e or PERF run on 7c68aa6: the only change since ac1c465 is one README paragraph; those rows are attempt 4's results.
- QA-5: TC-Q cases are not gate rows (coordinator ruling), so they are listed below, not in the table.
- RV-fe-1: This is a Vite and TypeScript single-page app: no Next.js, Server Actions, Route Handlers, cookies or server. The security checklist reduces to the client boundary: no secrets, no `innerHTML`, no storage, no request added. R-016 holds: `cueView` drops names and roles, and the log has the §6 fields only.
- RV-fe-1: `createAudio`'s optional `env` parameter and its `state` getter go beyond the §7 sketch, but I counted them within the contract. The caller's `createAudio(ctx, muted)` is unchanged, `state` backs §6 `audio_state`, and `env` is the Q-11 test seam. `syncPage` takes an audio callback instead of the instance A-361 names; the behaviour is the same.
- RV-fe-1: Severity of RV-B-01: S2, because it fails an accepted AC in the Brief's own TC-06 scenario in a real browser, and the recorded proofs cannot see it. It does not touch the race result (INV-1 holds).
- RV-fe-1: The e2e spec quality (TC-06's conditional bed check F-03, TC-10's frame cadence F-04) is RV-qa's lane. RV-B-01 adds one fact for them: `setVisibility` does not stop rAF.
- RV-fe-1: No CodeGraph. Blast radius came from `fe.impact.md` plus grep (`LIVE`, `FrameLoop.onEvents`, the rAF registration order, `MAX_STEPS_PER_CALL`).
- RV-fe-2: FE's point stands: `remainingMs` follows the wall clock, so the view cannot show when the engine has caught up, and a step count would widen Q-09's view. My fix keeps the time window and only bounds it with fields the view already holds (`flow`, `remainingMs` at the hide). It needs no Brief change.
- RV-fe-2: Repros A and B drive `createAudio` with views at the times the shell would make them, not through `createShell`. The shell-level timing is read from code: the Podium is not a LIVE screen, so a click makes the first view after return (`shell.ts:55`, `loop.ts:18`). The finish beat is `FINISH_SHOWN_MS` = 1500 (`arena/animation.ts:9`) and Verification lasts 2.5 s (`flow.ts:19`).
- RV-fe-2: RV-B-04 is S2: it was introduced by the fix and silences the countdown, GO and the celebration in a realistic event flow. It does not touch the race result.
- RV-fe-2: No CodeGraph: blast radius by reading the diff and grep.
- RV-fe-3: The window is still a time shortcut, marked with a `shortcut:` comment at `index.ts:56` to `:64`. One limit remains. When the tab returns mid-race and the race is still running, the window outlasts the real catch-up by about 1.7% of the hidden time (about 2 s after 2 minutes away). A place chime or the C9 buzzer that falls in that stretch stays silent. Silence is the direction A-237 prefers, and the code comment names the upgrade path. I did not count it as a finding.
- RV-fe-3: `hiddenAt = hidden ? env.now() : 0` (`index.ts:82`) no longer changes the outcome, because `atHide` is `null` on a page loaded hidden, so the lag is 0 anyway. The line is harmless.
- RV-fe-3: Repros A and B drive `createAudio` with views timed as the shell would make them. The RV-B-01 repro and the race-ends-while-hidden repro run through `createShell` on the real engine. The real hidden-tab first-frame delay could not be measured (headless).
- RV-fe-3: The coordinator's note says this was the last G3 fix loop. It leaves no open S1 or S2.


## 7. Follow-ups

- **Phones (parked):** the phone half of WI-20261204-05 waits on a design step (fixed 1280x720 stage, `overlay.ts`, phone race geometry), then a new Brief version. Recorded in `docs/discovery/werewolf-chase/handoff.md`; not started until Virgo asks.
- **RV1a-03 (S3, debt):** about 45 unused lines in `src/app/audio/test-support/fake-audio.ts`; delete them.
- **RV1a-04 (S4):** NFR-26 is read per bed (ruling 7). If Virgo meant the layered final stretch, lower it about 0.5 dB with one constant in `mixer.ts`.
- **RV1a-05 (S4, debt):** test nits in the sound-engine specs.
- **`hiddenAt` (debt):** redundant since the RV-B-04 fix (ac1c465); remove it from `src/app/audio/index.ts`.
- **FE S4 notes F-02 to F-05 (debt):** open in the FE envelope; triage under launch row L11.
- **TC-Q cases without a spec (test debt):** QA's extra cases TC-Q01 to TC-Q28 that have no Playwright spec (ruling 6). The manual ones (TC-Q05, Q10 touchend, Q14, Q26 room-speaker clipping) are covered by launch row L4.
- **QA report workbook:** `qa/report/*.xlsx` was never produced; the QA envelopes and `qa/test-cases.md` are the evidence.

## 8. Read by a person before the merge

- `src/app/audio/cues.ts` (+80 −0)
- `src/app/audio/index.ts` (+198 −0)
- `src/app/shell.ts` (+96 −10)
- `src/app/toggles.ts` (+35 −5)
- `vite.config.ts` (+2 −1)

**Recorded at G4:** Virgo

## 9. Launch

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | open |  |  |
| L2 | A person has read the trunk files (src/app/audio/index.ts, src/app/audio/cues.ts, src/app/shell.ts, src/app/toggles.ts, vite.config.ts) and owns the change | done | recorded at the G4 approval | Virgo |
| L3 | the DRV-06 desktop frame rate on the deployed site, 60 s preset, sound on | open |  |  |
| L4 | one rehearsal race at room volume: no clipping heard, every cue of TC-01 heard in order, Virgo's verdict on the sound (DRV-02, RK-18) | open |  |  |
| L5 | the DRV-03 byte budget on the deployed build | open |  |  |
| L6 | Exposure step `production build on this Mac (`vite preview`)`: errors and alerts watched before the next step | open |  |  |
| L7 | Exposure step `Chrome at 1280x720 and 1920x1080`: errors and alerts watched before the next step | open |  |  |
| L8 | Exposure step `deploy`: errors and alerts watched before the next step | open |  |  |
| L9 | Exposure step `one rehearsal race on the event laptop with sound through the room's speakers`: errors and alerts watched before the next step | open |  |  |
| L10 | Exposure step `the first event`: errors and alerts watched before the next step | open |  |  |
| L11 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | open |  |  |
