# RR-WI-20261211-01-r1: Readiness review, round 1

**Readiness review:** RR-WI-20261211-01-r1
**Work item:** WI-20261211-01
**Round:** 1
**Date:** 2026-12-15
**Documents reviewed:** `docs/discovery/werewolf-chase/wi-20261211-01/requirements-delta.md` (requirements v7 delta, proposed; P2 check PASS, observer "ship"), `brief.md`, `baseline.md`; `docs/discovery/werewolf-chase/design/wi-20261211-01/design-spec.md` version 1 (proposed, direction A "Đường làng"; sha1 `383c400f` at the time of reading, under revision after its P3 observer) with `measures.json`; `docs/delivery/WI-20261204-05/solution-brief.md` v2 and `wi-20261204-05/requirements-delta.md` v2 (NG-14); `docs/delivery/WI-20261210-01/solution-brief.md` (its §13 As built does not exist yet); `spike/task-6a-report.md` of WI-20261210-01; `docs/steering/` (R-001 to R-020); ADR-001 to ADR-006. Code read with `git show` on `feat/WI-20261210-01-fe` at `7ab0a87`: `src/arena/scenery.ts`, `find.ts`, `camera.ts`, `progress.ts`, `tags.ts`, `index.ts`, `arena.ts` (lines 215, 315 to 345, 480 to 560), `src/engine/index.ts`, `types.ts`, `game.ts` (`snapshot()`), `leaderboard.ts`, `boundary.test.ts`, `src/app/seam.test.ts`, `src/arena/harness.ts`.
**Run mode:** unattended. Nobody could answer during this run, so each blocking challenge is carried by an `A-nn` assumption (A-370 onward) awaiting Virgo's confirmation at G0, and the real forks are decisions in the Brief's §12. CodeGraph was not used; code was read with `git show` and grep.

## 1. Verdict

**Readiness verdict:** READY-WITH-ASSUMPTIONS
The delta is well formed: every FR is one EARS statement, every NFR carries a number, the as-built inventory names the baseline code line by line, and Task 7.a is a real early gate. Twelve gaps would make two builders build different things or leave an AC without a proving command. Each is closed below by an assumption. Neither the delta (P2) nor the design spec (P3) is accepted by Virgo yet, and the WI-20261210-01 baseline is still moving in its fix round; both are blocking decisions or preconditions in the Brief.

## 2. Challenge log

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | the whole delta; RK-25 | conflict | The delta and the design read `feat/WI-20261210-01-fe` at `7ab0a87`. Its fix round still reworks the markers, the footer and the camera, and WI-05 (accepted, same trunk files) may build first. An AC aimed at `barLabelLefts`, `tags.ts` `place` or `FindCut` can point at code that will not exist | baseline.md "Still changing"; delta §1 "Biggest risk"; WI-05 Brief A-303 | Before T-FE-01 the strategist re-checks this Brief against WI-20261210-01's merged §13 As built and, if Q-40 is answered as recommended, against WI-05's merged §13. A changed file, API, marker, band layout or camera rule means a new Brief version, not a lane ruling | A-370, A-371 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-02 | FR-92, NFR-43 | consistency | NFR-43 asks that equal (`center`, `span`, reduced) give equal scenery plans. Two parts of the built scenery cannot: `TrackScroll.at` accumulates camera travel, so layer offsets depend on the path (RV-FE-S2-04, deliberate), and FR-98's 0.5% hysteresis makes the label depend on its previous value | `scenery.ts` `TrackScroll`; FR-98 | NFR-43's 1,000-view check covers the setting pair, the blend weight, the landmarks in view and the label candidate, which `planJourney` returns as a pure function. Layer offsets stay with `TrackScroll` and are checked world-fixed as built; the hysteresis is a two-state rule held by the caller and tested on its own | A-372 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-03 | FR-107 "in the same frame"; NFR-46 "≤ 400 ms" | feasibility | The built find cut waits until the runner's run strip is ready, up to 250 ms (`FindCut.frame`, `cutReady`, AC-FE-07 e of WI-20261210-01), so the camera cannot move in the selection frame | `find.ts` `frame`; `residency.ts` `cutReady` | The markers (triangle, ring, pointer) and "Đang theo dõi {n}" move in the frame after the selection. The pan starts when the strip is ready or 250 ms after the selection, as built, and lasts ≤ 400 ms from its start; NFR-46 measures the pan from its start and reports the wait | A-373 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-04 | FR-96; design "Landmarks" table | consistency | FR-96 starts confetti when the snapshot first shows a winner with `method` `finish`, which happens mid-RACING. The design starts it at "the first FINISHED frame", which can be seconds later | delta FR-96; design-spec "Landmarks" | The delta wins (the design's own rule): confetti starts in the first frame whose snapshot has `winner.method === 'finish'` and stops when Verification starts | A-374 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-05 | FR-99 vs row 33 | conflict | FR-99 keeps the leader at 0.5x; row 33 draws a found runner at 1.0x. When a persistently followed found runner takes the lead, the two rules disagree | `arena.ts` `box(l, l === zoomed ? 1 : 0.5)`; FR-99; Q-45 | The found runner keeps 1.0x while followed, leading or not, as the built `zoomed` rule does; in follow-leader mode the leader is 0.5x | A-375 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-06 | FR-110, Q-46 | edge-case | "Finishing order k" needs a tie rule, and an engine field needs proof it changes nothing | `leaderboard.ts` `crossedFirst` (time, then lane); `boundary.test.ts` | `Snapshot.crossedAtMs` by lane, `null` until crossed, a copy of `race.crossedAt` through `stepsToMs`; k = 1 + lanes with a lower time, or the same time and a lower lane. Proof: equal to `rankings[].crossedAtMs` at FINISHED, per-step position hashes and draw counts unchanged, the boundary scan clean (ADR-007) | A-376 (awaiting Virgo confirmation; Q-46 is his) | accepted-risk | yes |
| CH-07 | Story 7.2 Gherkin "starts with ♛"; design A-357 | consistency | The design draws the crown and triangle as 14 px SVG icons because Be Vietnam Pro has no ♛. A test that looks for the Unicode glyph fails against the design | design-spec "Markers on the track"; A-357 | Test cases assert the icon element (crown or triangle) plus the tag's hidden text ("Dẫn đầu: người chạy {n}") and the visible number. A departure from the delta's Gherkin, listed with Q-54 | A-377 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-08 | FR-99 colour; design A-355, Q-54 | conflict | FR-99 asks for the crown and number in #FFD23F; the built leader tag is a #FFD23F fill, so gold glyphs on it are invisible. The design departs and asks Q-54 | design A-355; `.ar-tag.leader` | Virgo decides (Brief decision 7). The Brief's ACs follow the design's recommendation: plate glyphs on the gold tag (10.44:1) | design A-355 (awaiting Virgo confirmation; Q-54 is his, Brief decision 7) | accepted-risk | yes |
| CH-09 | NG-21, delta §8; WI-05 NG-14 | completeness | Ownership of the journey on phones is circular: this delta sends phone layouts to "the WI-05 amendment", and WI-05's v2 delta sends the journey items to this work item (NG-14, "no crown"). If WI-05 builds first (Q-40), this item lands on WI-05's phone classes with nobody owning how they look. The string key `following` also collides: WI-05 uses it for "Đang theo dõi {tên}", this design for "{n}" | WI-05 delta NG-14, A-323; design Q-53 | This item adds no phone or tablet layout. On phone classes the scenery and the track markers draw by the arena's rules, find by number and persistent follow apply, and the header label and the bar landmarks are hidden until a design exists; WI-05's mobile specs must pass unchanged. A new key `following_num` carries "{n}"; WI-05's `following` stays. Q-55 asks Virgo who designs the journey on phones | A-378, A-379 (awaiting Virgo confirmation); Q-55 | accepted-risk | no |
| CH-10 | NFR-48, Tasks 7.a and 7.b | nfr | The viewer test needs five people and has no exit code, so no lane can prove it alone | delta NFR-48; A-343 | The lane prepares the race and the covered-bar setup; Virgo (or the QA lane with him) runs it and the report records `NFR-48 halfway: k/5 (Virgo, date)` and, in 7.b, the overtake part, or `NOT RUN (Virgo, date)`. It is also a launch check | A-380 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-11 | NFR-40, NFR-42, Task 7.a | nfr | NFR-40 is measured on WI-20261210-01's measuring page with its script; NFR-42's "≤ 40 KB gzipped of added JavaScript" needs a baseline | `spike/measure-6a.mjs`; `task-6a-report.md` | `spike/measure-7a.mjs` is a copy of `measure-6a.mjs` with the scenery fields, run on this Mac as the reference MacBook Pro M4 Pro. The JavaScript budget is the gzipped size of `dist/assets/*.js` minus the same figure built at the merge base, both recorded in the Task 7.a report | A-381, A-388 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-12 | FR-107, FR-110 | edge-case | The built loop calls `findCut.followLeader()` whenever the state is not READY or RACING, so at FINISHED the camera snaps back to the leader. Persistent follow and FR-110's "keep until Verification" break there | `arena.ts` "`if (!findAllowed) findCut.followLeader()`" | The find field stays disabled outside READY and RACING as built, but the follow is kept through FINISHED until Verification; only a new race, Race again or New race clears it | A-384 (awaiting Virgo confirmation) | accepted-risk | yes |
| CH-13 | FR-26 restated; FR-105 | completeness | FR-26 extends number matching to CHARACTER_REVEAL, where the shell's Reveal screen searches, not the arena | `src/arena/index.ts` exports `findRunners` to the shell | Number matching lives in `findRunners`, so every caller (Reveal and the arena) gets it; Reveal's display is otherwise unchanged | A-383 (awaiting Virgo confirmation) | accepted-risk | no |
| CH-14 | existing tests of WI-20261210-01 | completeness | Several built tests assert behaviour this item replaces: the 3 s `CUT_MS`, the bar's diamond and pin, name-only tags (A-187), the fence at parallax 0.5, the 50% marker chip | `find.test.ts`, `progress.test.ts`, `tags.test.ts`, `scenery.test.ts`, `e2e/arena-find.spec.ts` | The Brief lists every amended WI-20261210-01 criterion in §11; the lane changes those tests in the task that changes the behaviour, and says so in the commit | A-382 (awaiting Virgo confirmation) | accepted-risk | no |

Lenses applied and found clean: clarity (the five settings, bands and labels are tabled; terms in delta D5); value (each story traces to Virgo's proposal and G-04; NG-22 and NG-23 hold his rejections); simpler-alternative (ADR-007 compares four scenery options and three crossing-time options, OPT-0 and XT-0 included; the delta already reuses the built pipeline); security-compliance (no request, storage, credential or new HTML sink; names reach find rows and the status line through `textContent`, R-016).

## 3. Lens scorecard

| Requirement | clarity | completeness | consistency | conflict | feasibility | value | simpler-alternative | edge-case | nfr | security-compliance |
|---|---|---|---|---|---|---|---|---|---|---|
| FR-90, FR-91, FR-92 settings and blends | clean | clean | CH-02 | CH-01 | clean | clean | ADR-007 | clean | clean | clean |
| FR-93, FR-94 layers, landmarks | clean | clean | clean | clean | clean | clean | ADR-007 | clean | clean | clean |
| FR-95, FR-96, FR-97 details, confetti, reduced motion | clean | clean | CH-04 | clean | clean | clean | clean | clean | clean | clean |
| FR-98 header label | clean | clean | CH-02 | clean | clean | clean | clean | clean | clean | clean |
| FR-99 to FR-101, FR-111 tags | clean | clean | CH-07 | CH-05, CH-08 | clean | clean | clean | clean | clean | clean |
| FR-102, FR-103 bar | clean | clean | clean | CH-01 | clean | clean | clean | clean | clean | clean |
| FR-104, FR-105, FR-106 number and find | clean | CH-13 | clean | clean | clean | clean | clean | clean | clean | clean |
| FR-107 to FR-109, FR-26, FR-27 follow | clean | CH-14 | clean | clean | CH-03 | clean | clean | CH-12 | clean | clean |
| FR-110 finish line | clean | clean | clean | clean | clean | clean | ADR-007 | CH-06, CH-12 | clean | clean |
| FR-112 strings | clean | CH-09 | clean | clean | clean | clean | clean | clean | clean | clean |
| NFR-40, NFR-42 | clean | clean | clean | clean | clean | clean | clean | clean | CH-11 | clean |
| NFR-43 | clean | clean | CH-02 | clean | clean | clean | clean | clean | clean | clean |
| NFR-44, NFR-45, NFR-46, NFR-49 | clean | clean | clean | clean | CH-03 | clean | clean | clean | clean | clean |
| NFR-47, BR-15 to BR-19 | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| NFR-48 | clean | clean | clean | clean | clean | clean | clean | clean | CH-10 | clean |
| NG-21 phones | clean | CH-09 | clean | clean | clean | clean | clean | clean | clean | clean |

## 4. Definition of Ready scorecard

| # | Criterion | Status | Note |
|---|---|---|---|
| DoR-01 | INCOSE C1–C15 pass | met | every FR is one EARS statement; NFR-44 and NFR-49 bundle checks, which the Brief splits into AC clauses |
| DoR-02 | Testable behaviour (EARS / Gherkin) | met with assumptions | Stories 7.1 to 7.5 and Tasks 7.a, 7.b in Gherkin; icons tested as CH-07 says |
| DoR-03 | Measurable NFRs | met with assumptions | NFR-40, NFR-42 measured as CH-11 says; NFR-48 recorded as CH-10 says |
| DoR-04 | Glossary, one meaning per term | met | setting, runner number, course position of the camera's subject (delta D5) |
| DoR-05 | No conflict with ADRs or invariants | met with assumptions | R-001, R-003, R-004 held by BR-15 and NFR-47; the engine field by ADR-007 (CH-06); Q-54 open |
| DoR-06 | Data known at field level | met | nothing stored; the snapshot field and follow state in Brief §6 |
| DoR-07 | Dependencies and owners named | met with assumptions | after WI-20261210-01 merges, WI-05 first by Q-40, re-check first (CH-01) |
| DoR-08 | Out of scope listed | met | NG-20 to NG-29 |
| DoR-09 | Blocking challenges closed | met with assumptions | CH-01 to CH-04, CH-06, CH-08 and CH-12 accepted-risk under A-370 to A-384 and design A-355; Q-54 stays Virgo's decision 7 in the Brief |

## 5. Requirement rewrites

**NFR-43 (CH-02).** Current: "two calls with equal (`center`, `span`, reduced) return equal scenery plans". Proposed: "Over 1,000 sampled views, two calls of `planJourney` with equal (`center`, `span`, reduced) return equal setting pairs, blend weights, landmarks in view and label candidates (0 differences); each blend spans 4% ± 0.5% of the track centred on its boundary; the shown label changes only after `center` passes a boundary by more than 0.5% in the direction of travel."

**FR-107 (CH-03).** Proposed: "WHEN the host selects a match, THE SYSTEM SHALL close the list and move the triangle, the ground ring, the pointer and the follow status to that runner in the next drawn frame, SHALL start the pan when the runner's run strip is ready or 250 ms after the selection, whichever is first, and SHALL complete it within 400 ms of its start."

```gherkin
Scenario: Markers move at once, the pan follows the strip
  Given RACING, following the leader
  When the host selects runner 148
  Then in the next drawn frame runner 148 has the triangle, the ring and the pointer, and "Đang theo dõi 148" shows
  And the pan starts within 250 ms and ends within 400 ms of its start with 148 at 35% to 45% of the width
```

**FR-110 with FR-107 (CH-12).** Proposed addition: "THE SYSTEM SHALL keep the followed runner through FINISHED until Verification starts, with the find field disabled outside READY and RACING."

## 6. Assumptions

| ID | Assumption | Accepted by |
|---|---|---|
| A-370 | The baseline is `feat/WI-20261210-01-fe` at `7ab0a87`, read with `git show`; the design spec was read at sha1 `383c400f` | awaiting confirmation |
| A-371 | Before T-FE-01 the Brief is re-checked against WI-20261210-01's merged §13 and, by Q-40, WI-05's; a changed file, API, marker, band or camera rule means a new Brief version | awaiting confirmation |
| A-372 | NFR-43 covers the pure plan; offsets and hysteresis are tested separately | awaiting confirmation |
| A-373 | Markers move in the next frame; the pan keeps the built strip wait | awaiting confirmation |
| A-374 | Confetti starts at the first snapshot with a `finish` winner (FR-96) | awaiting confirmation |
| A-375 | A followed found runner keeps 1.0x when it leads | awaiting confirmation |
| A-376 | `Snapshot.crossedAtMs` by lane; k by time then lane | awaiting confirmation (Q-46) |
| A-377 | Tests assert icons plus hidden text, not Unicode glyphs | awaiting confirmation |
| A-378 | No phone or tablet layout here; phones hide the header label and bar landmarks; WI-05's mobile specs pass unchanged | awaiting confirmation (Q-55) |
| A-379 | New string key `following_num`; WI-05's `following` untouched | awaiting confirmation |
| A-380 | The viewer test is run by Virgo and recorded with his name | awaiting confirmation |
| A-381 | `measure-7a.mjs` copies `measure-6a.mjs`; this Mac is the reference | awaiting confirmation |
| A-382 | Amended WI-20261210-01 tests change in the task that changes the behaviour | awaiting confirmation |
| A-383 | Number matching lives in `findRunners` | awaiting confirmation |
| A-384 | The follow is kept through FINISHED until Verification | awaiting confirmation |
| A-388 | Added JavaScript is measured as the gzipped `dist/assets/*.js` total against the merge base | awaiting confirmation |

The Brief's §12 carries the full text and A-385 onward.

## 7. Next step

READY-WITH-ASSUMPTIONS: hand off to AR-WI-20261211-01, kept in ADR-007 section "Evaluation", and to the Brief. Virgo confirms these assumptions at G0, after he accepts the requirements delta (P2) and the design spec (P3) and answers the blocking decisions in the Brief's §12.

## 8. Addendum of 2026-12-15: design spec version 2

The Brief was aligned with design spec version 2 (final, P3 check passed; sha1 `ce4b7aa8`). Its questions are renumbered: Q-50 is now the P3 direction pick, Q-52 asks whether R-018's 75% is judged with the find list closed, and Q-53 covers the follow status sitting under the find field, a departure from FR-108's "beside" (design A-360). Three specifics are now fixed: S5's moving detail is the crowd, the wolf shows for about 2 s when its anchor enters the view, and a randomly filled place reads "Hạng {p} · Chọn ngẫu nhiên". Version 2 still starts confetti at "the first FINISHED frame"; CH-04 and A-374 stand. The verdict stays **READY-WITH-ASSUMPTIONS**.

## 9. Addendum of 2026-12-15: observer round 1 and design spec version 3

The Brief observer (round 1, "fix then ship") found that the first fairness proof ran the engine alone in Node, where scenery cannot reach, so it could not fail. AC-FE-03 now runs the arena itself under a fake clock with frozen snapshots and compares its engine calls and snapshot hashes across the four modes, and the source guard now covers the scenery drawing, which moves into `scenery-draw.ts`. Task 7.a now includes the S2 and S3 moving details, so the fallback cuts a cost that has been measured. The design is aligned with version 3 (sha1 `76a4dfad`): Q-54 also covers the SVG icons (A-357), the detail anchor is one per 1,200 px at 1080p, the wolf shows for 2 s of an 8 s cycle, and under reduced motion the S4 leaves are drawn still. CH-02, CH-03, CH-05, CH-09 and CH-12 are now named departures (Brief decisions 14a to 14e). CH-07 is folded into decision 7. The verdict stays **READY-WITH-ASSUMPTIONS**.
