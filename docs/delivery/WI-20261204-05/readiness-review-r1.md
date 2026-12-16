# RR-WI-20261204-05-r1: Readiness review, round 1

**Readiness review:** RR-WI-20261204-05-r1
**Work item:** WI-20261204-05
**Round:** 1
**Date:** 2026-12-11
**Documents reviewed:** `docs/discovery/werewolf-chase/wi-20261204-05/requirements-delta.md` (requirements version 6 delta, proposed) and its two observer reports; `docs/discovery/werewolf-chase/design/wi-20261204-05/design-spec.md` (proposed), `measures.json`, `design-spec.observer.md` (Gate 2: 1 Critical, 6 Major) and the spec's revisions saved 2026-12-11 00:06 and 00:10 and the coordinator's note of 2026-12-11 on A-280, Q-32 and Q-35; `discovery-package.md` version 5; `handoff.md` (2026-12-09 and 2026-12-10 answers, rows 1 to 28); `docs/delivery/WI-20261210-01/solution-brief.md` (accepted, in build); `docs/delivery/WI-20261204-03/solution-brief.md` (A-131, A-132); ADR-003 to ADR-005; `docs/steering/` (R-001 to R-020); `index.html`, `playwright.config.ts`, `vite.config.ts`, `package.json`, `src/app/toggles.ts`, `src/app/seam.test.ts`, `src/arena/arena.ts:142` at `404ee06`.
**Run mode:** unattended. Nobody could answer during this run, so each blocking challenge is carried by an `A-nn` assumption (A-300 onward) awaiting Virgo's confirmation at G0. CodeGraph was not available; code was read with grep. `src/` is being changed by the WI-20261210-01 build in this checkout, so this review reads the code as of `404ee06` plus WI-20261210-01's task list, never as WI-05's starting state.

## 1. Verdict

**Readiness verdict:** READY-WITH-ASSUMPTIONS
The delta is well formed. Every FR is EARS, every NFR carries a number, the cue map is complete and the slicing finding holds: pace-to-clock is built in WI-20261210-01 (handoff row 12; Story 6.5), so WI-05 is sound plus phone and tablet layouts and nothing else. Seven gaps would make two builders build different things or leave an AC with no proving command. Each is closed below by an assumption. Neither the delta nor the design spec is accepted by Virgo yet (P2 and P3), and that acceptance is a blocking question in the Brief.

## 2. Challenge log

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | Story 5.2 "Locked until the first gesture" | feasibility | The scenario needs "WebKit emulation of iPhone Safari". The suite runs only the Chrome installed on this Mac and downloads no browser (A-113). A WebKit run needs a browser download, which Virgo must approve | `playwright.config.ts` `channel: 'chrome'`, comment "no browser is downloaded" | Prove the unlock in Chrome launched with `--autoplay-policy=user-gesture-required`, which applies the same rule (no audio before a gesture). WebKit only if Virgo approves the download (Brief §12 decision 14). Chrome device emulation is layout evidence, never Safari evidence | A-300 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-02 | NFR-26, NFR-27, NFR-28 | feasibility | Vitest runs in Node, which has no Web Audio API. An `OfflineAudioContext` render and a real context's timing cannot run under `pnpm test`. Without a named runner the three NFRs have no proving command | `vite.config.ts` `test.include: src/**/*.test.ts`, no browser environment; `package.json` has no `@vitest/browser` | Split by what needs a real audio graph. The cue map, the mixer's voice and duck rules and INV-1 run in Node against an injected fake sink. Levels (NFR-26) render in Chrome through a harness page `audio.html`, the way `arena.html` serves Task 3.a. Latency (NFR-27) reads the cue log in a Chrome e2e run. No dependency is added | A-301 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-03 | NFR-27 | nfr | "A cue starts ≤ 100 ms after the frame that shows its event" names no clock. The device's output latency varies by hardware and cannot be asserted in CI | `AudioContext.outputLatency` is device-reported; no reference speaker chain | The cue log records `eventAt`, the `performance.now()` of the shell sync that shows the event, and `startAt`, the `performance.now()` when the source is started at `ctx.currentTime`. The AC asserts `startAt − eventAt ≤ 100 ms` and the ramp end for mutes and cuts. `outputLatency` is logged and reported, not asserted | A-302 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-04 | the whole delta, header "written against the version 5 flow as WI-20261210-01 builds it" | conflict | The delta and the design cite WI-20261210-01's planned files (`flow.ts`, `draw.ts`, `board.ts`, `screens/*`) and HTML tags. That build is running now. Its §13 As built may rename a module or change the snapshot, and its Task 6.a gate may move tags to the canvas under R-020, which changes how phone tag sizes and the hide rule are built | WI-20261210-01 Brief §3 step 2, AC-FE-14; R-020 active since 2026-12-10 (handoff row 28) | WI-05 starts only after WI-20261210-01 merges. Before T-FE-01 the strategist re-checks this Brief against WI-20261210-01 §13 and its Task 6.a answer; any changed file, API or tag medium means a new Brief version, not a lane ruling | A-303 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-05 | FR-80, A-280, Q-32; design-spec observer C-01 | consistency | FR-80 says every drawn character has its tag. The renders show fewer tags than figures in every class: over the race states, phone portrait 2–5 tags of 3–5 drawn, phone landscape 5–8 of 8–10, tablet portrait 6–9 of 9–10, tablet landscape 7–9 of 9–10 (design A-280, revision of 2026-12-11 00:10). One builder hides by FR-52, another shrinks the draw count to keep every tag | `measures.json`; design-spec "Measured" table; observer C-01; coordinator note 2026-12-11 | FR-80's tag clause reads "subject to FR-52's hide rule" in every class. The leader's and the followed runner's tags never hide. The AC tests that reading and hangs on Q-32 | A-305 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-06 | FR-71 C7, FR-73 | edge-case | C7 fires on the 1st, 2nd and 3rd crossing. The version 5 engine emits `winner` once and `places` only at FINISHED (WI-20261210-01 AC-FE-01), so no event marks the 2nd or 3rd crossing. FR-73 says no one-shot plays "during the catch-up" but does not say which sync that is | WI-20261210-01 AC-FE-01 (g), (h); A-16 catch-up capped at 5 s | C7 reads `snapshot().finishedCount`: each rise through 1 to P plays that ordinal's chime, two in one sync are spaced 150 ms apart. The catch-up is the first sync after `visibilitychange` to visible: its one-shots are dropped, only the current flow state's beds resume | A-306, A-307 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-07 | NFR-25 | nfr | "Audio adds ≤ 30 KB gzipped to the initial download" needs a baseline or a separable file, or nobody can check it | `vite.config.ts` builds two entries into shared chunks | The audio module loads by dynamic `import()` after the first paint, so Vite emits it as its own chunk. The check gzips that chunk (≤ 30 KB) and finds no audio file in `dist/`. The initial download then grows by the import stub only | A-308 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-08 | A-267, FR-80; WI-20261210-01 AC-FE-09 (a) | conflict | WI-20261210-01 fixes track rows at lane mod 10. The design gives phones lane mod 5. Row choice reads the lane, which is the fairness boundary of R-001 | AC-FE-09 (a), (e) of WI-20261210-01; design A-267 | The row is `lane mod rowCount`, rowCount 5 on the phone class and 10 elsewhere, given to the arena by a handle method. It reads only the lane and changes no draw, speed or place; the existing draw-rule test gains the phone case | A-309 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-09 | NFR-31, A-265, Q-35 | nfr | NFR-31 does not say whether it holds with the phone list expanded. Expanded, it fails in phone portrait and phone landscape: net 39.8% at 360x640 and 41.9% at 360x800, 59.7% at 800x360 (design A-265) | design-spec observer M-04; `measures.json` `pl-boardopen` | NFR-31 is judged with the list collapsed, the state every load starts in (A-265). Expanding is the host's choice. Q-35 asks Virgo | A-310 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-10 | Design rows for the standings at stop and tablet-landscape Final results; Verification, Podium, Reveal, Cancelled | completeness | The first two are marked "not rendered, unverified" in the revised spec; the others were rendered once at one seed. NFR-14 and NFR-30 are not proven on them | design-spec observer M-05; revised design-spec "Screens and states" | The fit spec runs every one of the 12 screens and the standings at all five sizes in both languages; RV-ux reviews their screenshots. A misfit goes back to the design step | A-311 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-11 | FR-83 | value | The wake lock appears in no handoff row and no question (requirements observer). It is cheap and guards RK-19, but it is Virgo's scope | requirements-delta observer, "Open for the owner" (3) | Build it (about 20 lines, no prompt, silent on failure) and ask Virgo (Brief §12 decision 13) | Virgo | open | no |
| CH-12 | NFR-02, Task 5.a | feasibility | No iPhone exists (handoff rows 27 and 2026-12-09). Sound adds CPU on the phone | handoff row 27 | NFR-02 stays NOT PROVEN unless Virgo names an iPhone (Q-28). Chrome CPU throttling is reported as indicative only. The desktop frame rate with sound on is measured (NFR-01 kept) | A-245 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-13 | NFR-31, A-241; steering R-018 | conflict | R-018 is active and binds race screens "on desktop" only. Phone and tablet figures would exist only in this delta, so a later work item could ignore them | `docs/steering/conventions.md` R-018 | Keep the figures in NFR-31 and the ACs. Propose SR-5, extending R-018 to phone and tablet, as a governance item for Virgo apart from this Brief | Virgo | open | no |
| CH-14 | A-288, A-289, Q-34 | consistency | The design drops two visible strings and the visible find chip on phones, which departs from FR-78's "every string reachable" if reachable means visible | design-spec A-288, A-289 | The AC checks each string is present in the accessibility tree on phones and visible on tablets and desktop. Q-34 asks Virgo | A-289 (awaiting Virgo confirmation) | accepted-risk | no |

Lenses applied and found clean: security-compliance (audio and layout add no request, no storage and no new sink for names; the cue log holds cue IDs and times only, R-016); simpler-alternative for the audio source (ADR-006 compares four options, OPT-0 included).

## 3. Lens scorecard

| Requirement | clarity | completeness | consistency | conflict | feasibility | value | simpler-alternative | edge-case | nfr | security-compliance |
|---|---|---|---|---|---|---|---|---|---|---|
| FR-71, cue map C1 to C15 | clean | clean | clean | clean | clean | clean | ADR-006 | CH-06 | clean | clean |
| FR-72 unlock | clean | clean | clean | clean | CH-01 | clean | clean | clean | clean | clean |
| FR-73 hidden tab | clean | clean | clean | clean | clean | clean | clean | CH-06 | clean | clean |
| FR-74, FR-75 mute | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| FR-76 mixer | clean | clean | clean | clean | CH-02 | clean | clean | clean | clean | clean |
| FR-77 not by sound alone | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| FR-78, FR-79 layouts, rotation | clean | CH-10 | CH-14 | CH-04 | clean | clean | clean | clean | clean | clean |
| FR-80, restated FR-17 | clean | clean | CH-05 | CH-08 | clean | clean | clean | clean | clean | clean |
| FR-81, FR-82 safe area, fullscreen | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| FR-83 wake lock | clean | clean | clean | clean | clean | CH-11 | clean | clean | clean | clean |
| BR-11 | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| NFR-25 | clean | clean | clean | clean | clean | clean | clean | clean | CH-07 | clean |
| NFR-26, NFR-27 | CH-03 | clean | clean | clean | CH-02 | clean | clean | clean | CH-03 | clean |
| NFR-28 (INV-1) | clean | clean | clean | clean | CH-02 | clean | clean | clean | clean | clean |
| NFR-29, NFR-30, NFR-14 | clean | CH-10 | clean | clean | clean | clean | clean | clean | clean | clean |
| NFR-31 | clean | clean | clean | CH-13 | clean | clean | clean | clean | CH-09 | clean |
| NFR-32 | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| NFR-02, Task 5.a | clean | clean | clean | clean | CH-12 | clean | clean | clean | clean | clean |

## 4. Definition of Ready scorecard

| # | Criterion | Status | Note |
|---|---|---|---|
| DoR-01 | INCOSE C1–C15 pass | met | every FR is one EARS statement; NFR-28 and NFR-31 bundle checks (observer m-05), which the Brief splits into AC clauses |
| DoR-02 | Testable behaviour (EARS / Gherkin) | met with assumptions | Stories 5.2 and 5.3 in Gherkin; runners named by CH-01, CH-02 |
| DoR-03 | Measurable NFRs | met with assumptions | NFR-25 and NFR-27 measured as CH-03 and CH-07 define |
| DoR-04 | Glossary, one meaning per term | met | cue and device class (delta D5) |
| DoR-05 | No conflict with ADRs or invariants | met with assumptions | R-001, R-003, R-004 held by BR-11 and NFR-28; CH-08 rows; CH-13 R-018 scope |
| DoR-06 | Data known at field level | met | nothing stored; the cue log's fields in Brief §6 |
| DoR-07 | Dependencies and owners named | met with assumptions | after the WI-20261210-01 merge and its re-check (CH-04) |
| DoR-08 | Out of scope listed | met | NG-09 to NG-13; pace-to-clock in WI-20261210-01 |
| DoR-09 | Blocking challenges closed | met with assumptions | CH-01 to CH-07 accepted-risk under A-300 to A-308 |

## 5. Requirement rewrites

**FR-80 (CH-05).** Current: "draw at most 5 characters … each with its floating name tag". Proposed: "WHILE the arena shows on a phone in portrait, THE SYSTEM SHALL draw at most 5 characters, with the leader and the followed runner always drawn; in every class each drawn character SHALL have a floating name tag subject to FR-52's hide rule, and the leader's and the followed runner's tags SHALL never hide."

```gherkin
Scenario: Tags on a portrait phone follow the hide rule
  Given 200 runners in FinalStretch at 360x640
  Then at most 5 figures are drawn
  And no two visible tags overlap
  And the leader's and the followed runner's tags are visible
```

**NFR-27 (CH-03).** Proposed: "In the cue log, `startAt − eventAt` ≤ 100 ms for every cue, where `eventAt` is the `performance.now()` of the sync that shows the event; a mute, a cut or a hide reaches −60 dB ≤ 100 ms after its trigger (200 ms for C13 and C15). `outputLatency` is reported, not asserted."

**C7 (CH-06).** Proposed: "WHEN `finishedCount` rises to k for k from 1 to P, THE SYSTEM SHALL play the chime for crossing k once; two or more in one sync SHALL play in order, 150 ms apart."

## 6. Assumptions

| ID | Assumption | Accepted by |
|---|---|---|
| A-300 | The unlock is proven in Chrome with `--autoplay-policy=user-gesture-required`; no WebKit download | awaiting confirmation |
| A-301 | Node tests with a fake sink for the cue map, mixer and INV-1; Chrome for levels (`audio.html`) and latency (cue log) | awaiting confirmation |
| A-302 | NFR-27 measured as `startAt − eventAt` in the cue log; `outputLatency` reported only | awaiting confirmation |
| A-304 | No flag: no flag client; the mute toggle is the runtime off switch for sound | awaiting confirmation |
| A-319 | This Mac is the reference MacBook Pro M4 Pro; the frame-rate spec runs there only | awaiting confirmation |
| A-303 | WI-05 starts after WI-20261210-01 merges and after the Brief is re-checked against its §13 and Task 6.a answer | awaiting confirmation |
| A-305 | FR-80's tags are subject to FR-52 in every class | awaiting confirmation (Q-32) |
| A-306 | The first sync after the tab becomes visible plays no one-shot | awaiting confirmation |
| A-307 | C7 reads `finishedCount`; chimes in one sync are 150 ms apart | awaiting confirmation |
| A-308 | The audio module is a dynamic-import chunk, gzipped ≤ 30 KB | awaiting confirmation |
| A-309 | Rows are lane mod 5 on phones, lane mod 10 elsewhere | awaiting confirmation (design A-267) |
| A-310 | NFR-31 is judged with the list collapsed | awaiting confirmation (Q-35) |
| A-311 | The fit spec covers the unrendered screens | awaiting confirmation |

The Brief's §12 carries the full text and A-312 onward.

## 7. Next step

READY-WITH-ASSUMPTIONS: hand off to AR-WI-20261204-05, kept in ADR-006 section "Evaluation", and to the Brief. Virgo confirms A-300 to A-311 (and the Brief's A-312 to A-318) at G0, after he accepts the requirements delta (P2) and the design spec (P3).

## 8. Addendum of 2026-12-15 (Brief v2)

Brief v2 adds AC-FE-20 to AC-FE-22 for Virgo's small-screen amendment (requirements delta v2: FR-84 to FR-86, NFR-33, NFR-34; design spec v2 of 2026-12-15) and re-bases the arena on WI-20261210-01's build rows 33 to 37, which Virgo confirmed in that build session. The ten lenses were applied to the new items; the four that found something are below. The verdict stays **READY-WITH-ASSUMPTIONS**.

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-15 | NFR-34, A-331, FR-86 | feasibility | A 300 px simulated keyboard at 800x360 leaves 14 px of race and hides the search field, Đóng and the ID, so NFR-34 cannot pass in phone landscape | design spec v2 "Sheet and panel open" table, Q-42 | Simulate 300 px in portrait and 180 px in landscape (134 px, 74.4%, everything visible); Virgo decides as Brief decision 8 | A-353 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-16 | NFR-34 | nfr | "100% of frames" needs a sampler and a keyboard model, or two builders measure differently | delta NFR-34 | A test-only `requestAnimationFrame` sampler compares the clock's and the ID line's boxes with `visualViewport`; failures counted, must be 0 | A-353 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-17 | FR-80 v2, NFR-33 | conflict | Rows 33 to 37 exist only on `feat/WI-20261210-01`; its As built may differ at merge | handoff.md on `feat/WI-20261210-01`, rows 33 to 37 | The A-303 re-check at merge compares them with the As built; a difference means a new Brief version | A-356 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-18 | AC-FE-12 (b) to (d) | completeness | The race-screen layout check measures the leader row and the ID line, which later tasks build, so its spec could not pass in task order | Brief v2 first draft, task order | Build the leader row, the search panel and the ID line (T-FE-18 to T-FE-20) before the race-screen layout task (T-FE-10) | strategist | answered | no |

Lenses clean on the new items: clarity, value, simpler-alternative, edge-case (Brief FAQ Q-18 to Q-20), security-compliance (no new sink, request or storage; BR-11 checked by AC-FE-20 (e) and AC-FE-21 (f)).
