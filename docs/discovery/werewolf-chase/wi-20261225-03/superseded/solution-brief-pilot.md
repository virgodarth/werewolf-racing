# SB-WI-20261225-03-v1: Solution brief

## 1. Header

**Brief:** SB-WI-20261225-03-v1
**Work item:** WI-20261225-03
**Type:** feature
**Version:** 1
**Track:** fast
**Status:** proposed
**Risk tier:** leaf (new files only: a test page of its own that reads the race engine; no shipped file changes; undone by deleting the branch's folder)
**Readiness:** RR-WI-20261225-03-r1 (READY-WITH-ASSUMPTIONS), embedded in §0
**ADR:** none (fast track: Y-statement in §0; phase 2 writes the ADR once the pilot has proven the method)
**Analysis record:** none (fast track: §0)
**Date:** 2026-12-25
**Source:** `docs/discovery/werewolf-chase/wi-20261225-03/requirements-delta.md`, Epic-14, Stories 14.1 to 14.4
**Base:** `main` once WI-20261224-01 has merged (A-890), in a worktree of its own on `feat/WI-20261225-03`

## 0. Fast-track decision record

| Eligibility | Holds |
|---|---|
| At most two active build lanes (DB, WF, BE, FE, MO) | yes: FE only |
| No new technology without an incumbent in the project | yes: Phaser, TypeScript and SVG drawings are in use |
| No destructive or non-additive data change, no public API break | yes: nothing is stored |
| Not security-sensitive (authentication, authorization, payments, personal data) | yes: made-up names on a test page |
| Decision is reversible within one sprint | yes: the branch is not merged |
| No new app permission, privacy-manifest entry, minimum-OS raise or store-policy change | yes |
| Risk tier is leaf: no shared module, existing public contract, transaction boundary or state machine changes (contract §5a) | yes: AC-FE-08 fails if a shipped file changes |

### Readiness: RR-WI-20261225-03-r1

**Readiness verdict:** READY-WITH-ASSUMPTIONS

Lenses applied: all ten. Only lenses that found something get a row; the rest are clean.

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | FR-360, NFR-187 | simpler-alternative | A switch inside the shipped arena puts trunk code at risk for a trial | `arena.ts` is 1,047 lines; positions become pixels at 5 places | A page of its own; the proof is an empty diff of the shipped files | requirements, amended | answered | no |
| CH-02 | NFR-183 | feasibility | Smooth pictures of 195 roles come to about 33 MB, over every cap so far | `bench/README.md` | Send the drawing, make the frames in the browser (OPT-1) | A-896 | answered | no |
| CH-03 | FR-353 | edge-case | With wider gaps, a runner could cross the line at the wrong moment | gaps are measured from the leader, who is held at the line | Displayed positions stop at 1, so a runner at 1 stands exactly on the line (AC-FE-03) | - | answered | no |
| CH-04 | NFR-180 | nfr | The 60 fps test page had no joints, tags or moving scenery | `bench/README.md` | Measure the real pilot race once, headed | - | answered | no |
| CH-05 | FR-357 | feasibility | Smooth jointed figures may look stiff | no sample has moved yet | Show two characters in motion before drawing the other six (T-FE-03 stop) | Virgo at that stop | accepted-risk | no |

**Definition of Ready:** DoR-01 met · DoR-02 met · DoR-03 met · DoR-04 met · DoR-05 met · DoR-06 n/a · DoR-07 met · DoR-08 met · DoR-09 met

### Options

| Option | Approach | Drivers it serves | Main cost | Verdict |
|---|---|---|---|---|
| OPT-0 | Defer: keep the side view | - | The request goes unanswered and crowding stays | rejected: Virgo asked for the pilot |
| OPT-1 | Own test page; each role is one jointed drawing (SVG), and the browser makes its frames | DRV-01 to DRV-05 | Frames take time to make at start (about 14 ms a clip measured) | chosen: about 1.2 KB a role, no shipped file touched |
| OPT-2 | Own test page; frames saved as pictures by today's art tools | DRV-01, DRV-02, DRV-05 | About 33 MB for 195 roles | rejected: far over DRV-03 |
| OPT-3 | A look switch inside the shipped arena | DRV-01 to DRV-04 | Trunk change, full regression, three looks at risk | rejected for a trial; it is phase 2's job |

### Decision

> In the context of a trial of a chibi look on an angled road, facing 195 characters whose smooth pictures would weigh about 33 MB and a live game that must not change, we decided for OPT-1 (a separate test page whose characters are jointed drawings turned into frames in the browser) and neglected deferring, saved pictures and a switch inside the shipped arena, to achieve a small download and zero risk to the live game, accepting that phase 2 must move the proven parts into the arena.

We accept building the race screen's picture twice because the first one costs little and may be rejected. **Revisit when:** making the frames for 8 roles takes over 2 s, or Virgo rejects the look in motion.

## 2. Goal

Virgo can watch a real 60 s race of 200 runners with 8 chibi characters on the wide road, on this Mac, and decide whether the look replaces today's. **Done when:** the pilot gate has been shown with the measured figures, and Virgo has answered it.

## 3. Chosen approach

A new page, `pilot.html`, runs the unchanged race engine. New code in `src/pilot/` turns track positions into places on the angled road, makes each character's frames from one jointed drawing, and draws the night scene. It imports pure helpers from `src/arena/` and changes none of them. Nothing is merged or released.

**Figure: The pilot page reads the engine and never touches the shipped game**

```mermaid
flowchart LR
    E["src/engine (unchanged)"] -->|"positions, order"| P["src/pilot page"]
    S["8 jointed drawings, SVG"] -->|"frames made in the browser"| P
    A["src/arena pure helpers (unchanged)"] -->|"tags, ranking, camera rule"| P
    P --> V["Race on screen, 200 runners"]
```

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | 200 runners, 60 s race, 1920 x 1080, this Mac (NFR-180) | median ≥ 55 fps, 1% low ≥ 45 fps, 1 race |
| DRV-02 | The room looks for a runner in the pack (NFR-181, NFR-182) | crowding ≤ 70% on average, no average above 80%, ≥ 190 of 200 in view |
| DRV-03 | A viewer loads the game with all roles (NFR-183) | 8 roles ≤ 80,000 B; scaled to 195 ≤ 2,000,000 B |
| DRV-04 | The page starts (NFR-184, NFR-185) | 8 roles ready ≤ 2 s; no step over 50 ms; textures ≤ 128 MB |
| DRV-05 | The live game (NFR-187, BR-70) | 0 shipped files changed; same positions and winner as the engine alone |

### Honest estimates for the whole job

| Item | Estimate | Basis |
|---|---|---|
| Pilot | 8 drawings, 256 frames | 8 roles x 4 animations x 8 frames |
| All roles | 195 drawings, 6,240 frames made by the browser, none sent | the same |
| Download, all roles | about 0.23 MB for drawings like the samples; joints will add to it. Today's three looks are 6.4 to 8.6 MB each | measured: 1,156 B average over 5 drawings, compressed |
| Texture memory, all roles | 57.5 MB for running only, about 230 MB for all four animations, so phase 2 must make frames when needed, as today | 96 px frames, calculated |
| Frame rate, 200 runners | 59.9 median and 59.5 low in a bare page capped at 60. The real pilot will be lower or equal; expected to pass 55 and 45 | `bench/README.md` |
| Phones | unknown | never measured |
| Drawing the other 187 roles | about 8 to 11 hours of Claude session time, plus Virgo's review | today's simpler roles took 2.5 to 3.5 minutes each (ADR-002) |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: nothing is stored | - | - | - |
| WF | camunda-senior-agent | not applicable: no process engine | - | - | - |
| BE | backend-principal-agent | not applicable: no server | - | - | - |
| FE | nextjs-principal-agent, as the TypeScript lane (A-46) | the pilot page, 8 characters, the night scene, the gate pack | AC-FE-01 to AC-FE-09 | G0; WI-20261224-01 on `main` | code, tests, drawings, gate pack |
| MO | mobile-principal-agent | not applicable: no native app | - | - | - |
| RV | nextjs-reviewer-agent | the diff of `feat/WI-20261225-03` | PASS; no open S1 or S2 | FE | one review envelope |
| QA | playwright-qa-agent | TC-01 to TC-05 in Chrome on the built page, one 60 s race | all TC pass | G3 | run report |
| DC | technical-writer-agent | not applicable: a trial that is not released; the gate pack is its record | - | - | - |

**Acceptance criteria:**

`D=docs/delivery/WI-20261225-03`. The race tests use 60 s races only.

| AC | Statement | Check |
|---|---|---|
| AC-FE-01 | The road rule (FR-350 to FR-353): one pure function turns a place along and across the road into stage px with the design spec's two directions; 9 rows and 16 depths from the lane number alone; the gap factor is the largest from 1 to 2 that keeps 95% of the field in the race area and moves at most 0.2 per second; drawn order follows true order for every pair in a row | `pnpm exec vitest run src/pilot/road.test.ts` |
| AC-FE-02 | Crowding (NFR-181, NFR-182): with the real engine, 200 runners, 60 s, seeds 1 to 3, leader at 10, 30, 50, 70 and 90%: crowding averages ≤ 70%, none of the five averages is above 80%, and ≥ 190 runners are in view each time | `pnpm exec vitest run src/pilot/crowding.test.ts` |
| AC-FE-03 | The camera (FR-354, FR-355): the leader stays at 60 to 70% of the width and a found runner at 40 to 60%, measured along the road; from the leader's finish the camera holds, and each later runner is on the line within one frame of its crossing time | `pnpm exec vitest run src/pilot/camera.test.ts` |
| AC-FE-04 | Characters (FR-356, FR-357, NFR-183): 8 drawings in `art/chibi/<id>.svg`, each with the named joints; 4 animations of 8 frames, no two frames of a run the same; the 8 files total ≤ 80,000 B compressed and scale to ≤ 2,000,000 B for 195 | `pnpm exec vitest run src/pilot/chibi.test.ts` |
| AC-FE-05 | Making frames (NFR-184, NFR-185): on this Mac the 8 roles are ready ≤ 2 s after the page starts, no long task above 50 ms while they are made, peak texture bytes ≤ 128 MB; a drawing that fails shows the placeholder and names the role | `pnpm build && pnpm exec playwright test e2e/pilot.spec.ts -g "frames"` |
| AC-FE-06 | The race page (FR-358, FR-360, FR-362, BR-70): `pilot.html?n=&seed=&find=` runs a 60 s race with 1 to 200 runners, says that characters repeat, and shows tags, Top 10, clock and progress bar; places and winner equal the engine run alone on the same seed; no shipped page links to it; under reduced motion two frames of mist 1 s apart are the same | `pnpm build && pnpm exec playwright test e2e/pilot.spec.ts -g "race"` |
| AC-FE-07 | The night scene (FR-359, NFR-186): the parts and order of the design spec; tag text ≥ 4.5:1; ring ≥ 3:1 on every road colour; mist ≤ 14% opaque and under the runners on the road | `pnpm exec vitest run src/pilot/scene.test.ts` |
| AC-FE-08 | The live game is untouched (NFR-187): against the merge base, nothing under `src/engine`, `src/arena`, `src/app`, `src/styles` or `public` differs, and `vite.config.ts` differs only by the added page | `git diff --quiet $(git merge-base main HEAD) -- src/engine src/arena src/app src/styles public && test "$(git diff --numstat $(git merge-base main HEAD) -- vite.config.ts \| cut -f1)" -le 2 && pnpm typecheck && pnpm test` |
| AC-FE-09 | The gate pack (FR-361, NFR-180): `$D/pilot-gate.md` holds the 8 characters large and at race size, a short capture of each animation, the race at 10, 50 and 90% and at the finish, and the measured figures of DRV-01 to DRV-04 beside their limits | `pnpm build && PERF=1 pnpm exec playwright test e2e/pilot-perf.spec.ts --headed && test -s docs/delivery/WI-20261225-03/pilot-gate.md` |

**Tasks:**

| Task | Lane | AC | Files or area | Proving command |
|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-01, AC-FE-02 | `src/pilot/road.ts`, `road.test.ts`, `crowding.test.ts` | `pnpm exec vitest run src/pilot/road.test.ts src/pilot/crowding.test.ts` |
| T-FE-02 | FE | AC-FE-03 | `src/pilot/camera.ts`, `camera.test.ts` | AC-FE-03's command |
| T-FE-03 | FE | AC-FE-04 | `src/pilot/chibi.ts` (frames from a drawing), `poses.ts` (joint angles for 4 animations), `art/chibi/` for Seer and Bloodhound; then **stop and show Virgo both in motion** | `pnpm exec vitest run src/pilot/chibi.test.ts -t "first two"` |
| T-FE-04 | FE | AC-FE-04 | `art/chibi/` for the other six roles | AC-FE-04's command |
| T-FE-05 | FE | AC-FE-07 | `src/pilot/scene.ts`, `scene.test.ts` | AC-FE-07's command |
| T-FE-06 | FE | AC-FE-05, AC-FE-06, AC-FE-08 | `pilot.html`, `src/pilot/page.ts`, one input line in `vite.config.ts`, `e2e/pilot.spec.ts` | the commands of AC-FE-05, AC-FE-06 and AC-FE-08 |
| T-FE-07 | FE | AC-FE-09 | `e2e/pilot-perf.spec.ts`, `docs/delivery/WI-20261225-03/pilot-gate.md` | AC-FE-09's command |

**Review focus:**

| Lane | Focus |
|---|---|
| FE | The finish with wider gaps: a runner must not seem to cross early or late. Any import from `src/arena` that carries hidden state (`setLoweredTrack` in `draw.ts`) |

## 6. Data delta

**Migration intent:** additive; nothing is stored. The drawings are files.

```dbml
Table chibi_drawing {
  role_id varchar [pk, note: 'art/chibi/<id>.svg, 8 in the pilot']
  joints varchar [note: 'head, body, arm_f, arm_b, leg_f, leg_b, loose']
}
```

### Process delta

not applicable

## 7. API sketch

| Method | Path | Request | Response | Errors |
|---|---|---|---|---|
| page | `pilot.html` | `n` 1 to 200 (default 200), `seed` 0 to 4294967295 (default 1), `find` rank 1 to 200 (optional) | a 60 s race | a value out of range: the page shows the allowed ranges and starts nothing |

## 8. UI states

**Design:** `docs/discovery/werewolf-chase/design/wi-20261225-03/design-spec.md`

| Screen or component | Loading | Empty | Error | Success |
|---|---|---|---|---|
| Pilot race | the start line stays empty until all 8 characters are ready; status text | not reachable: at least 1 runner | a failed drawing shows the placeholder and names the role; no WebGL: a message | the race, the hold at the finish, winner and loser animations |

## 9. Test cases

TC-01 covers: AC-FE-01, AC-FE-02

```gherkin
Scenario: The pack is easier to see
  Given a 60 s race with 200 runners on the pilot page
  When the leader is at half of the course
  Then at least 190 runners are in view
  And the drawn order in every row is the true order
```

TC-02 covers: AC-FE-03, AC-FE-06

```gherkin
Scenario: The finish is true
  Given a seed whose places are known from the engine alone
  When the same seed runs on the pilot page to the end
  Then the places and the winner are the same
  And each runner is on the line when it crosses
```

TC-03 covers: AC-FE-04, AC-FE-05

```gherkin
Scenario: A broken drawing does not stop the race
  Given one of the 8 drawings cannot be read
  When the page starts
  Then that role shows the placeholder and the page names it
  And the race runs to the end
```

TC-04 covers: AC-FE-06, AC-FE-07

```gherkin
Scenario: Reduced motion
  Given the viewer asks for reduced motion
  When the race runs
  Then the mist does not move
  And following another runner cuts instead of panning
```

TC-05 covers: AC-FE-08, AC-FE-09

```gherkin
Scenario: The live game is untouched
  Given the pilot branch
  When it is compared with the merge base
  Then no file of the shipped game differs
  And the gate pack shows the measured frame rate
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| The characters look stiff in motion (RK-156) | medium | high | T-FE-03 stops after two characters for Virgo's look | FE, Virgo |
| Crowding misses 70% (RK-155) | low | medium | figures of 48 px measured 53% in the mockup, against 66% at 58 px | FE |
| The proven parts are harder to move into the arena than expected | medium | medium | pure functions in `src/pilot`; phase 2's Brief sizes it | strategist |
| Making frames is slower with joints than measured | low | medium | AC-FE-05; the fallback is OPT-2 for the pilot only | FE |

**Irreversible steps needing human approval:** none. The branch is not merged, pushed or released without Virgo's own word.

### Rollout

**Flag:** none: the pilot is a page on an unmerged branch, so there is nothing to switch in the live game
**Kill switch:** drop the branch from use; the live game never contained it, 0 minutes
**Exposure steps:** Virgo on this Mac only
**Launch checks:** n/a: nothing is launched; the pilot gate decides phase 2
**Flag cleanup:** n/a

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| FR-350 to FR-353, NFR-181, NFR-182, DRV-02 | AC-FE-01, AC-FE-02 | TC-01 |
| FR-354, FR-355 | AC-FE-03 | TC-02 |
| FR-356, FR-357, NFR-183, DRV-03 | AC-FE-04 | TC-03 |
| NFR-184, NFR-185, DRV-04 | AC-FE-05 | TC-03 |
| FR-358, FR-360, FR-362, BR-70 | AC-FE-06 | TC-02, TC-04 |
| FR-359, NFR-186 | AC-FE-07 | TC-04 |
| NFR-187, DRV-05 | AC-FE-08 | TC-05 |
| FR-361, NFR-180, DRV-01 | AC-FE-09 | TC-05 |

## 12. Open questions and assumptions

Assumptions A-890 to A-896 of the requirements delta apply. Q-230 to Q-233 are asked with the requirements.

1. Which parts of the pilot does phase 2 keep? Decided at the pilot gate. (non-blocking)

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | What is deleted if the pilot is rejected? | Nothing. The branch stays, as every branch does (R-006) | answered |
| Q-02 | May the pilot change a helper in `src/arena`? | No. Import it as it is, or write the few lines in `src/pilot`. AC-FE-08 fails otherwise | answered |
| Q-03 | Who can open the pilot page? | Virgo, from a local server on this Mac. It is not linked and not deployed | answered |
| Q-04 | How are frames made? | Parse the SVG once, set each joint's rotation for the frame, draw it to a canvas at 96 px, add the moonlit edge as `bench/index.html` does, and hand the 8-frame strip to Phaser. A found runner's strip is made again at 192 px. Give the page back to the browser between strips | answered |
| Q-05 | At what size does the page draw? | 1920 x 1080 inside, scaled to the window. The design spec's stage px are multiplied by 1.5 | answered |
| Q-06 | Which of the 8 characters does a role outside the pilot get? | The role's place in the roster, modulo 8. A pilot role always gets its own character | answered |
| Q-07 | Bodies without two legs (Bloodhound, Falcon, Ghost)? | They have the same joint names where they apply; `poses.ts` holds a second pose set for four legs and a third for flying and floating | answered |
| Q-08 | May the five sample drawings be reused? | Yes. Virgo chose that style. Split them into joints; `samples/code/chibi.py` is the source | answered |
| Q-09 | Which seeds may be shown? | Any. The page draws no randomness of its own; the seed comes from the address | answered |
| Q-10 | How long may a measuring race be? | 60 s, one race for frame rate (Virgo: "only smoke test on laptop") | answered |
