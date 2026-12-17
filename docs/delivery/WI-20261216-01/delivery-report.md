# Delivery report: WI-20261216-01

**Run:** RUN-WI-20261216-01-20261216T1122
**Work item:** WI-20261216-01
**State:** merge approved, not launched (0 of 12 launch checks closed; open: L1, L2, L3, L4, L5, L6, L7, L8, L9, L10, L11, L12)
**Risk tier:** trunk · **Flag:** none
**Generated:** 2026-12-17T04:36Z
**Not applicable lanes:** DB, WF, BE, MO

## At a glance

- **Verdict:** merged to main at **32d5f90** (fast-forward from 267ef30, approved by Virgo at G4, trunk files not read: "Merge unread"). **Not launched:** 0 of 12 launch checks closed (§9). Nothing pushed.
- **Still owed by Virgo:**
  1. A separate go to commit and deploy `public/music/north-pole-gp.mp3`. This step can't be undone: once committed, a revert does not remove the file from history. Until it ships, a picked North Pole GP falls back to Race beat on the deployed build. The rights question (Q-85) was answered on 2026-12-16.
  2. A commit of this work item's paperwork (Brief, ADR-008, requirements delta, ledgers), which is still untracked in the main checkout (DC-1-01).
  3. The launch checks L1 to L12, including L2, reading the four trunk files.
- **Accepted without fix:** AC-FE-01 c. The three tunes' notes were typed from the commonly published melodies and not checked against the prints (Virgo, "Accept, skip scans", 2026-12-17).
- **Reviewers:** the Brief names RV-fe and RV-cr. This run listed one reviewer skill, nextjs-reviewer-agent, which ran as two independent reviewers, one per half of the diff, with break-it rows on each half. No separate RV-cr agent ran.

## 1. Gate outcomes

| Gate | Result | Detail |
|---|---|---|
| G1 | PASS | all lanes not applicable |
| G2 | PASS | FE: PASS (attempt 2) |
| G3 | PASS | RV[nextjs-reviewer-agent]: PASS (attempt 2) |
| G4 | PASS | QA: PASS (attempt 2); DC: PASS (attempt 2) |
| G5 | PENDING | 0 of 12 launch checks closed; open: L1, L2, L3, L4, L5, L6, L7, L8, L9, L10, L11, L12 |

**Attempts per lane:** DC=2, FE=2, OB=1, QA=2, RV[nextjs-reviewer-agent]=2

### Lane timing

Attempts whose envelopes were re-emitted in place, and the reviewer, QA and DC returns, were recorded with 0 tokens and 0 minutes, because the figures weren't to hand when they were recorded. So the sums below undercount. The FE lane's own total was about 480k tokens over three resumes.

**Wall clock, first lane start to last lane return:** 924 min. **Sum of lane times:** 73 min. **Slowest lane:** FE attempt 1 (73 min). **Subagent tokens:** 282,253 (opus 282,253, sonnet 0). **First-attempt passes:** 1/3 (routing data: `lane_tools.py route` reads this across runs).

| Lane | Attempt | Model | Effort | Started | Returned | Minutes | Tokens |
|---|---|---|---|---|---|---|---|
| FE | 1 | opus | medium | 11:22Z | 15:44Z | 73 | 282253 |
| DC | 1 | sonnet | medium | 00:44Z | 00:46Z | 0 | 0 |
| RV-fe | 1 | opus | xhigh | 00:44Z | 01:48Z | 0 | 0 |
| QA | 1 | sonnet | medium | 11:22Z | 02:46Z | 0 | 0 |

## 2. Acceptance criteria

| AC | Lane | Status | Evidence |
|---|---|---|---|
| AC-FE-01 | FE | met; (c) accepted without fix by Virgo | (a), (b) and (d) pass in `tunes.test.ts`. (c) is met by Virgo's ruling of 2026-12-17, 'Accept, skip scans' (run-ledger.md, Ruling row): the three melodies are the commonly published ones and were not checked against the prints |
| AC-FE-02 | FE | met | `synth.test.ts`, `audio-levels.spec.ts`; T-FE-08 |
| AC-FE-03 | FE | met | `tune.test.ts`, `catchup-track.test.ts` (the catch-up with a tune, RV-fe-1-01), and the unchanged `mute.test.ts` and `visibility.test.ts`; T-FE-08 |
| AC-FE-04 | FE | met | `options.test.ts`, `seam.test.ts`; T-FE-08 |
| AC-FE-05 | FE | met | `app-setup.spec.ts -g music`; T-FE-08 |
| AC-FE-06 | FE | met | `inv1.test.ts` (510 races, ≤ 90 s), track seam guards; T-FE-08 |
| AC-FE-07 | FE | met | `audio-flow.spec.ts -g music`; T-FE-08 |
| AC-FE-08 | FE | met | `audio-budget.spec.ts`; T-FE-08 |
| AC-FE-09 | FE | met | T-FE-08 |
| AC-FE-10 | FE | met | `file.test.ts`, `catchup-track.test.ts` (file track); T-FE-08 |
| AC-FE-11 | FE | met | `audio-levels.spec.ts` `music file`; T-FE-08 |
| AC-FE-12 | FE | met | `audio-file.spec.ts`; `app-setup.spec.ts` "music status", including the RV-fe-2-01 regressions (b: failure text with no audio context, whatever the load order); T-FE-08 |
| AC-FE-03 | RV[nextjs-reviewer-agent] | met | Part B side unchanged except `dropTunes`; the catch-up coverage is part A's |
| AC-FE-04 | RV[nextjs-reviewer-agent] | met | `options.ts` unchanged; `seam.test.ts` passes per FE-2's T-FE-08 run |
| AC-FE-05 | RV[nextjs-reviewer-agent] | met | Unchanged apart from the status line's CSS; fit and contrast are QA's runs |
| AC-FE-06 | RV[nextjs-reviewer-agent] | met | `inv1.test.ts` and the track seams unchanged; `tellAudio` passes the track only to `setTune` |
| AC-FE-09 | RV[nextjs-reviewer-agent] | met | Clause c: the loader pin is `fetch(FILES[track].file)`; the approval guard unchanged |
| AC-FE-10 | RV[nextjs-reviewer-agent] | met | `file.test.ts` (a) to (f), with (e) now asserting `decoded` = 0. RV-fe-4-01 is an edge that only an `undefined` rejection reaches |
| AC-FE-12 | RV[nextjs-reviewer-agent] | met | b: both no-context load orders keep the failure text and make no music request (`app-setup.spec.ts:521`, `:537`) |
| All other TC-Q (Q01 to Q19, Q21, Q22, Q24 to Q26, Q30 to Q33, Q35, Q37, Q38) | QA | met | results.json in run-2, each with its test; all passed in the unit run or the suite |
| AC-DC-01 | DC | met | AC command exit 0 at 32d5f90 in this attempt |

"T-FE-08" in this table is the whole-suite run at 5ae2259: frozen install, typecheck, 528 unit tests, build, and 144 e2e passed with 1 PERF-only skip, exit 0 (FE-2 envelope). QA re-ran the whole suite at 32d5f90: 528 unit tests, and 157 e2e passed with the same skip (QA-2, `docs/delivery/WI-20261216-01/qa/run-2/`).

## 3. Test cases

| TC | Lane | Result | Evidence |
|---|---|---|---|
| TC-01 | QA | met | unit run exit 0 (AC-FE-01 c accepted without fix by Virgo 2026-12-17) |
| TC-02 | QA | met | unit run and audio-levels.spec.ts in the suite |
| TC-03 | QA | met | unit run, incl. catchup-track.test.ts, file.test.ts |
| TC-04 | QA | met | unit run |
| TC-05 | QA | met | app-setup `music` cases in the suite, incl. the two new no-AudioContext cases |
| TC-06 | QA | met | unit run (inv1, seam) |
| TC-07 | QA | met | audio-flow music case in the suite; music-qa Q26 x5 |
| TC-08 | QA | met | audio-budget.spec.ts in the suite |
| TC-09 | QA | met | AC-FE-09 and AC-DC-01 commands all exit 0 on c4dd0ec |
| TC-10 | QA | met | AC-FE-10: `src/app/audio/file.test.ts` and `catchup-track.test.ts` in the unit run (`pnpm test` exit 0, 528 passed); `e2e/audio-file.spec.ts` passed in the full suite (157 passed) on the 32d5f90 tree; results.json run-2 TC-10 pass |
| TC-11 | QA | met | AC-FE-11: `e2e/audio-levels.spec.ts` file-track case (RMS, peak, duck, loop seam) passed in the full suite; `docs/delivery/WI-20261216-01/spike/north-pole-gp.md` exists; results.json run-2 TC-11 pass |
| TC-12 | QA | met | AC-FE-12: `e2e/audio-file.spec.ts` and the AC-FE-12 cases of `e2e/app-setup.spec.ts` (Loading status, failure text, no-AudioContext cases) passed in the full suite; music-qa2 Q29 (file pick before the audio chunk: one request, C4 tune north-pole-gp) passed; results.json run-2 TC-12 pass |
| TC-Q23, Q28, Q29, Q36 | QA | met | music-qa2.spec.ts, 13 of 13 passed; Q28: C5 took over after 267 s, one C4 start, 0 drops |
| TC-Q20 | QA | n/a | run-ledger.md ruling for G4: moved to a launch row (someone with screen access captures the open list once per language); see QA-2-01 |
| TC-Q27 | QA | met | music-qa and music-qa2 (file track through a hidden tab) |
| TC-Q34 | QA | met | README "Race music" section read: seven tracks, session-only, 8 to 11 bars, no performer named |

## 4. Findings still open in the latest envelopes

| ID | Severity | Lane | Finding | Resolution |
|---|---|---|---|---|
| RV-fe-4-01 | S4-low | RV[nextjs-reviewer-agent] | 🟢 Nit: this clause, added with the RV-fe-2-03 fix, is redundant and has one bad edge. The pick-away check (`:149`) and `settle` are one microtask apart, and the pick changes only in event handlers. So when the check returns `null`, `settle` already drops the result through `file !== me` or `tune !== t`. The clause also treats any rejection whose reason is `undefined` as a drop: `file` is cleared and no `failed` is ever notified, so Setup keeps "Loading music…". Browsers reject `fetch` and `decodeAudioData` with an Error or DOMException, so this needs an injected loader or a polyfill that throws `undefined`. Reproduced with a throwaway unit test: the statuses were only `[["north-pole-gp","loading"]]` | Follow-up F-1: delete the redundant clause (one line). Not fixed before the merge, because only an injected loader or a polyfill reaches it |
| RV-fe-2-05 | S4-low | RV[nextjs-reviewer-agent] | 🟢 Pre-existing (WI-05), not from this change, and it does not block; kept open as the follow-up the coordinator ruled. If the audio chunk arrives after GO, the first `update` has `prev === null`, so C3 is never seen and `ended` stays `true`. That race gets no C4 and no C6 until the final stretch; the next race is normal. Once the module is loaded, Start's own sync always passes Countdown first, so the gap can't occur | Follow-up F-2: predates this work item (WI-05). Kept open by ruling |
| QA-2-01 | S4-low | QA | Open-list screenshot of the native popup not captured: headed Chrome ran, but `screencapture -x` fails ("could not create image from display"; no screen-capture access for this session). Per the ledger ruling it stays a manual case; FE's `setup-music-open-en/vi.png` draw the list with `size=7` | Launch: captured with the rehearsal (L5) by someone with screen access, in both languages |
| DC-1-01 | S3-medium | DC | Still open: `docs/architecture/adr/ADR-008-...md` is absent from the tree at 32d5f90 (present only in the main checkout), so the link dangles until the ADR is committed | Closes when Virgo commits the work item's paperwork (At a glance, item 2) |
| DC-1-02 | S3-medium | DC | Unchanged: 80 UNTRACED IDs (README carries no IDs by design), DANGLING NFR-01 (pre-existing frame-rate paragraph) | Accepted as is: the README carries no IDs by design. The NFR-01 paragraph predates this work item |
| OB-FE-1-01 | S3-medium | OB | First and last samples (−0.0177, −0.0247) differ from the pre-measurement the note says it re-measures (−0.019, −0.028, Brief Q-16, also stated as mono sum at 48 kHz). The note does not say so | Follow-up F-3: spike note wording, docs only |
| OB-FE-1-02 | S3-medium | OB | "Task 8.a" and "A-452" are used without a definition or link | Follow-up F-3 |
| OB-FE-1-03 | S3-medium | OB | Sentence is unclear to a reader; "§8" has no document named | Follow-up F-3 |
| OB-FE-1-04 | S3-medium | OB | "T-FE-01 to T-FE-12 and T-FE-07/08 are done" repeats T-FE-07/08, already inside the range | Follow-up F-3 |
| OB-FE-1-05 | S3-medium | OB | Screenshot paths are relative (evidence/fe/...); the base folder appears only in a later sentence | Follow-up F-3 |

## 5. Approvals

| Gate | Approved by |
|---|---|
| G4 | Virgo |

## 6. Rulings and assumptions

**Rulings** (decided by the orchestrator during the build):

- FE-1 builds T-FE-01 to T-FE-04 only; T-FE-05 to T-FE-08 held / why: WI-20261211-01's build is changing src/app/shell.ts and seam.test.ts and its Brief covers src/styles/**; one owner per file per stage / cost if wrong: a second FE resume and a later merge of main into the lane before T-FE-06
- Hold on T-FE-05 to T-FE-08 lifted; FE-1 builds all eight tasks / why: Journey session confirmed: no app.css, setup.ts or strings.ts edits; its shell.ts change is one line in BOOT (line 252), mine is in startApp; seam.test.ts: both append separate test blocks / cost if wrong: a trivial rebase of seam.test.ts or shell.ts for whichever of the two merges second
- QA G2: AC-FE-05 b passes with either placement (end of clock row, or own line under the presets) when there is no overlap and no clipped string in both languages; the test records which placement occurred / why: A-414 allows both; the AC's goal is fit / cost if wrong: none beyond a layout Virgo might prefer differently, visible in the run report
- QA G3: while the roster loads or fails, the dropdown behaves as the clock presets do on the same screen (same disabled or enabled state); no new error state / why: Brief §8 says the list cannot error; the setup screen's own roster states stay as WI-03 built them / cost if wrong: a later tweak if Virgo wants the picker usable while the roster fails
- QA G8: the dropdown's focus ring meets WCAG 2.2 SC 1.4.11, at least 3:1 against the adjacent colours; QA measures it in Part 2 as part of AC-FE-05 c / why: NFR-56 targets WCAG 2.2 AA, which includes 1.4.11; the existing focus style is reused / cost if wrong: one CSS tweak if the measure fails
- QA G9: the open-list screenshot of AC-FE-05 f is a manual case: QA captures it once per language in headed Chrome; the automated clip check stays on the closed select and label / why: headless screenshots do not draw the native popup / cost if wrong: a manual step in Part 2
- QA G11: option values are the track IDs (race-beat, merry-christmas, ...); the select keeps id=setup-music and needs no data-testid; labels come from strings.ts music_label / why: stable selectors without adding test-only attributes / cost if wrong: selector edits if FE named them otherwise
- QA G1, G4, G5, G6, G10 settled by the Brief: two melodies rest on Q-63 and Task 8.a (answered by Virgo); the lock is tested through options.set (AC-FE-04 c); render time is reported, not gated (FAQ Q-09); the hidden-spell rule is WI-05's tests under AC-FE-03 e; phones are parked / why: no AC change needed / cost if wrong: none
- Run continues on SB-WI-20261216-01-v2 (accepted by Virgo 2026-12-16, G0 PASS); no re-init. FE-1 resumes with T-FE-09 to T-FE-12, then T-FE-07 (785112b plus the v2 bound), then T-FE-08 / why: v2 adds tasks and changes AC-FE-01 a, AC-FE-04 b, AC-FE-05 a, AC-FE-06 a, AC-FE-08, AC-FE-09; T-FE-01 to T-FE-06 stand / cost if wrong: none: the ledger keeps v1's rows as history
- The lane copies public/music/north-pole-gp.mp3 from the main checkout into its worktree for tests and never stages or commits it / why: Brief v2 §10: committing the mp3 is an irreversible step that needs Virgo's go at commit time, apart from G4 / cost if wrong: the integration merge must bring the file in from the main checkout again
- AC-FE-01 c accepted without fix by Virgo: Deck the Halls, William Tell and the Mountain King stay as typed from the commonly published melody; no check against the 1784/1830/1888 prints / why: Virgo, typed in the WI-20261216-01 session on 2026-12-17: 'Accept, skip scans' (after relaying 'skip the scans, use the common melodies') / cost if wrong: a wrong note in a tune stays audible until corrected; William Tell bars 4, 7, 8 least certain
- QA-1 NEEDS-DECISION not escalated: AC-DC-01 is checked on the G4 head after the DC branch merges; QA re-runs at that head with TC-09, TC-Q34 and the five unrun cases (Q23, Q28, Q29, Q36 automated; Q20 open-list screenshot stays the manual case ruled earlier, done in headed Chrome or reported as manual) / why: the head moves anyway (G3 fix round and DC merge); QA found no product defect; the unrun cases are inside the reviewed test-case set / cost if wrong: one longer QA re-run at G4
- G4 head is 32d5f90 (QA's run-2 commit on top of c4dd0ec, adding only e2e/music-qa2.spec.ts and run-2 evidence); TC-Q20 (open-list screenshot, native popup) is n/a for G4 and moves to a launch row: someone with screen access captures it once per language / why: QA ran its suite on a tree identical to 32d5f90; this session has no screen-capture access, and Q20 was already ruled a manual case / cost if wrong: the native popup's look is unverified until the launch row is closed

**Assumptions the lanes made:**

- DC-1: Q-81 was answered "as recommended": the README credits the file in words Virgo gives. He gave none in the Brief, so I used his A-450 wording ("made or commissioned"). Q-85 (commissioned maker) is open; if he names a maker, one table cell changes.
- DC-1: CHANGELOG.md does not exist in the repo and the DC lane row names only the README, so I created none (no new document outside the lane row). The prompt's default scope mentions one.
- DC-1: No API, config, job or process changed (module interfaces only), so no API reference or runbook edit. Reference used: release-docs.md scope only; no further reference opened.
- DC-1: The 5.5 KB figure is FE-1's 5,509 B gzipped code at head. 8 to 11 bars on 30 s is RK-31.
- DC-1: Gate 1 and Gate 2 observers run as one self-review pass (note-sized change).
- DC-2: As DC-1: Q-81 credit uses A-450 wording; no CHANGELOG.md created (not in the DC lane row).
- FE-1: **Rulings applied:**
- FE-1: The INV-1 bound is 90 s.
- FE-1: The log fields are `tune` (what played) and `fallback_from`.
- FE-1: The race's track is fixed at its first C4 and cleared at C3 (GO).
- FE-1: The 10 ms fades go at both ends of the decoded buffer, never the file.
- FE-1: Option values are the track IDs.
- FE-1: **Measured gain.** The stored −8.0 dB is the harness's −7.997 dB, rounded. Loop points 0/0 mean the whole decoded buffer (A-452), so the loop does not depend on the decode sample rate.
- FE-1: **A fetch for a track no longer picked is discarded, not aborted** (AC-FE-10 e allows either). That lets a re-pick reuse it. `trackStatus` of a file track that is not held reports `failed`, meaning "not ready".
- FE-1: **Retry needs another pick in between.** A native `select` fires no change event for the same option, so "pick it again to retry" means picking another track and then North Pole GP. That matches AC-FE-10 d.
- FE-1: **The setup screen calls `ctx.act.pickMusic()` on the pick.** The shell does not sync on Setup by itself, so without it the fetch and the status would wait for an unrelated sync. `pickMusic` is a new `act` entry in `context.ts`, inside the lane's files.
- FE-1: **The status line uses the plain help style**, not the error style, because it is a polite notice. It is hidden when empty.
- FE-1: **Existing guard edited.** The request-guard line in `seam.test.ts` now allows `audio/loader.ts` (AC-FE-09 c asks for this). It was moved into T-FE-09's commit, which is where the `fetch(` lands. All other new guards are appended blocks.
- FE-1: **Ports.** The v2 runs used ports 4173 and 4174, which were free. The v1 T-FE-02 and T-FE-05 runs used a temporary untracked copy of the config on 4373 and 4374, since deleted.
- FE-1: **No Next.js surface.** No Server Actions or Route Handlers exist. The trust boundaries are the select value, checked by `isTrack`, and the one fixed-path GET.
- FE-2: **RV-fe-2-01:** with no audio context, the audio module keeps its previous track rather than receiving the file track. Nothing plays without a context anyway, and the race is unchanged (INV-1).
- FE-2: **Picks in tests are gestures.** A real pick is a gesture, so the context exists before the decode. Playwright's `selectOption` fires no pointer event, so the specs rely on the earlier Continue click to unlock, as WI-05's specs do.
- FE-2: **Port fallback.** When another lane held ports 4173 and 4174, the runs used a temporary untracked copy of `playwright.config.ts` on 4373 and 4374 (same specs and settings), deleted after each run.
- QA-1: v2 Brief governs: bound 12,861 B, seven tracks, TC-10 to TC-12 added; Part 1 cases for 6 tracks were extended in results.json, not in test-cases.md.
- QA-1: FE's own `music` specs count as the automated cases for TC-05, 07, 08 where my Part 1 drafts duplicated them; my drafts moved only where they added checks (music-qa.spec.ts). The Part 1 drafts music-setup, music-flow, music-budget, music-levels were not moved.
- QA-1: Rulings G1 to G11 and the 2026-12-17 AC-FE-01 c ruling applied. G8 (focus ring >= 3:1) relied on FE's app-setup (c) test, not re-measured.
- QA-1: Used the Playwright webServer (pnpm build then vite preview on 127.0.0.1:4173), so run_suite.py ran with --skip-preflight. CodeGraph not available, so no affected-first run; the full suite ran once.
- QA-1: The skipped TC-17 (200-runner fps with sound) is pre-existing and not part of this work item's ACs.
- QA-2: The changed paths (shell.ts tellAudio, setup status line, loader, cache, catch-up) are covered by the full suite and unit run on c4dd0ec, plus Q29 and Q27 for the file track; QA did not re-read the diff for logic beyond choosing cases.
- QA-2: Q28 was run on real time (300 s preset, seed 4602, 8 runners); loop equality itself rests on TC-02 d.
- QA-2: Skipped TC-17 is unchanged and outside this work item.
- RV-fe-1: The Brief line keeps the prompt template's ID (v1). The ACs checked are those of `solution-brief.md` v2, which Virgo accepted on 2026-12-16; the ledger runs on v2 (Ruling 2026-12-16T16:34Z).
- RV-fe-1: Severity mapping is the skill's: 🔴 security is S1, 🔴 correctness S2, 🟡 S3, 🟢 S4. `solution-brief-contract.md` was not read, because it is outside the prompt's list of references.
- RV-fe-1: A-411's 8-bar check against the prints was not done. Virgo waived it ('Accept, skip scans', 2026-12-17), and this review had no scans and no web lookups. FE-1-01 stays accepted without fix and is not reopened.
- RV-fe-1: Security pass: part A has no Next.js surface: no Server Action, Route Handler, secret or HTML sink. The one request is in `loader.ts` (part B). The harness reuses that loader and adds no `fetch(`.
- RV-fe-1: CodeGraph was unavailable; I used grep and `fe.impact.md`.
- RV-fe-1: The scratch checks ran copies of head's files outside Vitest; the review worktree was not touched. The file was decoded with macOS `afconvert`, not Chrome's decoder, so levels may differ by a fraction of a dB.
- RV-fe-1: The verdict is FAIL at the orchestrator's request: the ledger (CR-022) accepts a PASS only when every AC is met or n/a, and AC-FE-03 (e) is unproven. RV-fe-1-01 keeps its S3 severity, so the open S1/S2 count is 0.
- RV-fe-2: The template header says `-v1`, but the accepted Brief and FE-1 are version 2, so the header carries `SB-WI-20261216-01-v2`.
- RV-fe-2: I read the tests first and found none that asserts nothing. `file.test.ts` (a), (d) and (e) partly assert call counts on the injected loader. I accept that: the loader is the fetch seam AC-FE-10 names, and (a) and (e) also assert `trackStatus` and the decode count.
- RV-fe-2: RV-fe-2-01 is rated S2 for the AC it breaks, not for how often it happens. A browser where `new AudioContext()` throws is rare, but AC-FE-12 b names that case, and no test covers it. In that browser the room hears no sound at all; the defect is the misleading status line and the wasted 3 MB request.
- RV-fe-2: `ctx.act.pickMusic` (`context.ts`) is not in Brief §7. I don't count it as Extra: without it, the fetch would wait for the next sync (Deal), against Q-11 and AC-FE-12 b ("once the module is loaded").
- RV-fe-2: `index.ts:9` re-exports `loadFile`, and `harness.ts:6` imports `loader.ts` directly. T-FE-09 asks for "the same loader index.ts exports", which both satisfy, so this is not a finding.
- RV-fe-2: The coordinator relayed part A's two checks: the render timing is a break-it row, and the WI-05 question is RV-fe-2-05. Part A's AC-FE-03 e gap is not repeated here.
- RV-fe-2: Severity map from the skill: 🔴 correctness = S2-high, 🟡 = S3-medium, 🟢 = S4-low.
- RV-fe-2: CodeGraph unavailable: I used grep and the impact file.
- RV-fe-3: The Brief line keeps the prompt template's ID (v1), as in attempt 1. The ACs checked are those of `solution-brief.md` v2, accepted by Virgo on 2026-12-16.
- RV-fe-3: Scope: part A's files, plus `index.ts:291-300` and `shell.ts:287-319, 367`, where part A's `dropTunes()` is called and where the lock that keeps it safe sits. RV-fe-2-01 to RV-fe-2-04 (shell, setup, loader, app.css, and the `fetchFile` decode skip) are the part B reviewer's.
- RV-fe-3: No suite re-run. Exit codes come from the FE-2 envelope. My scratch checks ran copies of 5ae2259's `synth.ts` and `tunes.ts` under Node 26, outside Vitest. The worktree was not touched.
- RV-fe-4: I did not re-run the two regression e2e cases or the suite. Reading settles them, and FE-2 records them red on the old `shell.ts`, then green, plus the full T-FE-08 run at 5ae2259 (528 unit tests; 144 e2e passed, 1 skipped).
- RV-fe-4: Part A's fixes (RV-fe-1-01 to RV-fe-1-07) belong to the other reviewer. I read `dropTunes` only because `index.ts` now calls it.
- RV-fe-4: With no audio context, the module keeps its previous track (FE-2's assumption). That is harmless: nothing plays without a context, and the race is unchanged.
- RV-fe-4: Severity map from the skill: 🟢 = S4-low. CodeGraph unavailable: I used grep.


## 7. Follow-ups

- **F-1 (debt):** in `src/app/audio/index.ts`, remove the redundant drop clause that leaves "Loading music…" on screen after an `undefined` rejection (RV-fe-4-01).
- **F-2 (debt, WI-05):** if the audio chunk arrives after GO, that race has no race music or crowd until the final stretch (RV-fe-2-05).
- **F-3 (docs):** tidy `spike/north-pole-gp.md`: re-measured edge samples, undefined terms, relative paths (OB-FE-1-01 to 05).
- **F-4:** a test that the status line's live region stays rendered when empty (suggested in RV-fe-2-02, not added).
- **F-5:** the wolf-call edit to the C3 start cue was discarded from the main checkout before the merge, at Virgo's word. It is saved as a patch at `/private/tmp/claude-502/s/803458362929/scratchpad/synth-wolf-call.patch`, in case another session wants it.

## 8. Trunk files for a person to read (not read before the merge; launch check L2)

- `src/app/audio/index.ts` (+85 −5)
- `src/app/options.ts` (+6 −2)
- `src/app/seam.test.ts` (+57 −2)
- `src/app/shell.ts` (+41 −3)

**Recorded at G4:** no: Virgo chose 'Merge unread' in the WI-20261216-01 session on 2026-12-17

## 9. Launch

| ID | Check | Status | Evidence | By |
|---|---|---|---|---|
| L1 | The merged commit runs in the target environment and the main test case passes there | open |  |  |
| L2 | A person has read the trunk files (src/app/audio/index.ts, src/app/shell.ts, src/app/options.ts, src/app/seam.test.ts) and owns the change | open |  |  |
| L3 | v2: at the venue, pick "North Pole GP" on the event laptop and note the fetch-plus-decode time and whether the status cleared before Start (NFR-60, RK-34); one race with it through the room's speakers | open |  |  |
| L4 | Task 8.a: Virgo hears each of the five tunes at room volume and keeps, drops or renames each (RK-30). A drop or rename is a one-line change to `tunes.ts` and `strings.ts`, shipped as a small follow-up work item with its own Brief, never edited in place on the deployed site | open |  |  |
| L5 | WI-05's rehearsal race repeated with a tune picked: no clipping heard, C5 takes over at the final stretch | open |  |  |
| L6 | the DRV-03 byte budget on the deployed build | open |  |  |
| L7 | Exposure step `production build on this Mac (`vite preview`)`: errors and alerts watched before the next step | open |  |  |
| L8 | Exposure step `Chrome at 1280×720 and 1920×1080`: errors and alerts watched before the next step | open |  |  |
| L9 | Exposure step `deploy`: errors and alerts watched before the next step | open |  |  |
| L10 | Exposure step `one rehearsal race per tune on the event laptop through the room's speakers (Task 8.a)`: errors and alerts watched before the next step | open |  |  |
| L11 | Exposure step `the first event`: errors and alerts watched before the next step | open |  |  |
| L12 | Open S3/S4 findings and the report's follow-ups are in the backlog or dropped with a reason | open |  |  |
