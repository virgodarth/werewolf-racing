# SB-WI-20261225-01-v1: Solution brief

## 1. Header

**Brief:** SB-WI-20261225-01-v1
**Work item:** WI-20261225-01
**Type:** feature
**Version:** 1
**Track:** fast
**Status:** accepted
**Risk tier:** leaf (art files in New Year's character folders and drawing tools; no game code; undone by a plain revert)
**Readiness:** RR-WI-20261225-01-r1 (READY-WITH-ASSUMPTIONS), embedded in §0
**ADR:** none (fast track: Y-statement in §0; ADR-013 stands)
**Analysis record:** none (fast track: §0)
**Date:** 2026-12-25
**Source:** `docs/discovery/werewolf-chase/wi-20261225-01/requirements-delta.md` (accepted with this Brief); pilot at 3d87179b on `feat/WI-20261225-01-pilot`

**In one line:** draw a full Tết outfit for all 195 characters, review them on five boards in January, and release on 3 February 2027. The target is 195 approved outfits; with fewer than 39, nothing is released.

Virgo accepted this plan on 2026-12-25: "Accept the plan (Recommended)". This is not a merge or release approval, and every board needs its own answer (`virgo-answers.md`, G0).

| Decided by Virgo, 2026-12-25 | Decision | His words |
|---|---|---|
| D-1. Mai, đào, bánh chưng and bánh tét, planned for runners in WI-20261224-01 | They move into the outfits, so nothing is drawn twice. The cost: no new ones on 20 January, and none later for a character that keeps its New Year kit (its approved set of small Tết parts). The delivery lead now takes FR-340 to FR-342, NFR-171 and the held-item gate out of that item, which has no Brief yet | "Draw them with the outfits (Recommended)" |
| D-2. How outfits go live | They replace the kits, with no new option. Last review 1 February, release 3 February, at least 39 approved | "Accept the plan (Recommended)" |
| D-3. The aura swirl of 21 characters | Left out of their outfits, as in the pilot pictures | "Leave it out (Recommended)" |
| D-4. Tests | The short set in §9 instead of the whole browser suite (his exception to rule R-022 for this item) | "Short set (Recommended)" |
| D-5. The last 5 companions: Eastern dragon, Qilin, Dawn rooster, Fortune cat, Muntjac | They may be dropped if time runs short | "Accept the plan (Recommended)" |

**Time on screen:** New Year is the default theme until 20 February, so outfits show by default for 18 days.

**Cost of the chibi redesign:** all 195 outfits must be drawn again. We expect the choices per character, the companion drawings and the review page to carry over; the checks need new body measurements.

## 0. Fast-track decision record

| Eligibility | Holds |
|---|---|
| At most two active build lanes (DB, WF, BE, FE, MO) | yes: FE only |
| No new technology without an incumbent in the project | yes: the pilot's tools |
| No destructive or non-additive data change, no public API break | yes: git keeps every kit |
| Not security-sensitive (authentication, authorization, payments, personal data) | yes |
| Decision is reversible within one sprint | yes: one revert |
| No new app permission, privacy-manifest entry, minimum-OS raise or store-policy change | yes |
| Risk tier is leaf: no shared module, existing public contract, transaction boundary or state machine changes (contract §5a) | yes: 0 lines under `src/` |

### Readiness: RR-WI-20261225-01-r1

**Readiness verdict:** READY-WITH-ASSUMPTIONS

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | FR-404 | conflict | Version 16 draws hand items on kits that these outfits replace two weeks later | version 16 FR-341, NFR-173 | D-1 | A-920 | answered | no |
| CH-02 | FR-404 | consistency | Version 16 counts 52 characters; the merged `kits.md` gives 46 by the same rule | `art/themes/newyear/kits.md` at 40eb35d5: 29 swaps, 17 free hands | Keep the target of 56 carriers, drop the list | A-920 | answered | no |
| CH-03 | FR-405 | completeness | The pilot drew V001, I145 and N171 without their aura and Virgo had not been asked about it | `art/themes/newyear/kits.md`, `tet_rig.py` | D-3 | A-921 | answered | no |
| CH-04 | FR-402 | consistency | The pilot drew two leaders, I131 and I133, on foot; Virgo then chose riding | `virgo-answers.md`, choice 1 | Draw both again, riding | Virgo | answered | no |
| CH-05 | NFR-204 | feasibility | Reviewing 195 characters one by one does not fit in January | gates of 24 December: 98 and 95 characters in one answer each | Five boards grouped by look | A-925 | answered | no |
| CH-06 | the item | value | The work lasts one season | WI-20261225-03 `virgo-answers.md` | Virgo was warned and answered "Draw all 195 now" | Virgo | accepted-risk | no |

**Definition of Ready:** DoR-01 met · DoR-02 met · DoR-03 met · DoR-04 met · DoR-05 met · DoR-06 n/a · DoR-07 met · DoR-08 met · DoR-09 met

### Options

| Option | Approach | Drivers it serves | Main cost | Verdict |
|---|---|---|---|---|
| OPT-0 | Do nothing: keep the kits | DRV-02, DRV-03 | No full outfits | rejected: Virgo asked for all 195 |
| OPT-1 | Outfits replace kits folder by folder and take over the hand items; one merge | DRV-01 to DRV-04 | New hand items wait until 3 February | chosen; Virgo decided D-1 |
| OPT-2 | Hand items on the kits for 20 January, outfits after | DRV-01, DRV-04 | About 50 characters drawn and reviewed twice | rejected: double work |
| OPT-3 | Wait and draw outfits once, on the chibi characters | DRV-02, DRV-03 | None before Tết 2027 | rejected: "Draw all 195 now" |

### Decision

> In the context of a Tết release for a cast that will be redrawn later, facing two work items that change the same hand items, we decided for OPT-1 and neglected OPT-0, OPT-2 and OPT-3, to achieve one drawing and one review per character, accepting that the new hand items appear on 3 February instead of 20 January.

We accept that delay because every approved outfit would replace those kits two weeks later. **Revisit when:** Virgo wants the hand items for late-January parties.

## 2. Goal

All 195 characters race in an approved Tết outfit or in their approved kit. **Done when:** every AC passes, the release is live, and the closing report names each character that kept its kit and counts the Tết hand items.

## 3. Chosen approach

Same theme folder, file names and lists, so the game needs no code.

**Figure: Only an approved outfit replaces a kit**

```mermaid
flowchart LR
    A["outfits.json: cut, items, reasons"] --> B["tet_batch.py: builds the set"] --> C["tet_gates.py: 14 checks"] --> L["A second pair of eyes: 40 frames"] --> D{"Board: Virgo approves?"}
    D -->|"yes: row in gates.md"| E["public/art/themes/newyear/ID: outfit"]
    D -->|"rejected twice, or no answer by 1 Feb"| F["same folder, kit unchanged"]
    E --> G["Game: unchanged loader"]
    F --> G
```

### Boards and dates

| Board | Characters | New drawings | Shown by | Who |
|---|---|---|---|---|
| 1 | 39 | 29 | Fri 8 Jan | 15 leaders; the 9 other pilot characters, for shipping approval; 15 best-known |
| 2 | 45 | 45 | Thu 14 Jan | the other werewolves |
| 3 | 50 | 50 | Tue 19 Jan | the other independents (30) and neutrals (20) |
| 4 | 31 | 31 | Mon 25 Jan | the other villagers, first half in roster order |
| 5 | 30 | 30 | Wed 27 Jan | the other villagers, second half |
| Redraws | rejected ones only | - | Sat 30 Jan | from any board |

| Last step | Date |
|---|---|
| Last answer from Virgo | Mon 1 Feb |
| Merge to local `main`, on his yes | Tue 2 Feb |
| Release, a push of `main`, on a separate yes | Wed 3 Feb evening |
| Tết | Sat 6 Feb |

The last steps count back from Tết. The board dates are proposals, not estimates. Virgo's answer is wanted before the next board; a late one still counts until 1 February.

**Best-known 15 (our guess, A-930):** V002, V016, V018, V031, V032, V046, V049, V054, W086, W087, W097, W116, I132, I151, N173.

**One look settles many.** Each board groups characters by cut and body type: one large example, the rest smaller, odd cases marked. Virgo can answer "all", or name the ids to change.

**If boards run late:** drop the last 5 companions first, then leave later boards on their kits, drawn or not. The final checks then cover the approved outfits only.

### Amount of work

| Unit | Amount | Measured on the pilot |
|---|---|---|
| Outfits | 195: 10 reused, 2 redrawn riding, 183 new | 12 sets, 370,057 B in all |
| Frames to look at | 7,800 (195 × 5 clips × 8) | 480 |
| Theme folder | 10,000,000 B allowed | 6.0 MB projected, 6.9 MB with a 15% margin; the kits take 8.4 MB |
| Slots to judge by eye | 52 characters | matrix-195.md |
| Companions | 16 to draw: 11 first, 5 last | 5 drawn: goat, buffalo, cat, toad, carp |
| Hand items | 1 to draw: bánh chưng | 4 drawn: mai, đào, bánh tét, lì xì |
| Boards | 5, plus redraws | 1 |

The pilot's working time was not recorded. From the saved request (16:16) to the last commit (22:54) it took 6 h 38 min, waiting included.

### What the request asks for beyond the art

| Item | Ships? | What it is here |
|---|---|---|
| Gallery of all 195 | no | review tool: the pilot's offline page, which already has search, playback, comparison and slot switches; about 11 MB as one file |
| Contact sheets | no | review tool: the boards |
| Compatibility report | no | report: `matrix-195.md` beside the requirements delta, with the 52 open cases judged |
| Manifests | partly | `index.json` and `celebrate.json` ship unchanged, and each set ships its provenance file; `assignments.json` stays in the project |
| Speed with 200 runners | no | report: one race |

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | Virgo reviews 195 characters in January | 5 boards; last answer 1 Feb; release 3 Feb |
| DRV-02 | A character is not approved in time | its kit files are byte-identical to `main` |
| DRV-03 | The host picks Normal or Christmas | 0 bytes changed in their files and in `src/` |
| DRV-04 | 200 runners in outfits, 60 s | median ≥ 55 fps, 1% low ≥ 45 fps; character folders ≤ 10,000,000 B |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no database | - | - | - |
| WF | camunda-senior-agent | not applicable: no process engine | - | - | - |
| BE | backend-principal-agent | not applicable: static site | - | - | - |
| FE | nextjs-principal-agent as the art and tools lane, as in WI-20261223-02 | `art/themes/tet/`, `tools/art/`, `art/themes/newyear/gates.md`, character folders in `public/art/themes/newyear/`, one label line in `e2e/app-perf.spec.ts`, `matrix-195.md` beside the requirements delta, frame looks and the speed report in `docs/delivery/WI-20261225-01/`, quotes in `docs/discovery/werewolf-chase/handoff.md` | AC-FE-01 to AC-FE-08 | accepted Brief; each board's answer before placing | sets, boards, gallery, reports |
| MO | mobile-principal-agent | not applicable: no native app | - | - | - |
| RV | engineering:code-review | the changed Python tools, one pass; the art goes to the frame look and to Virgo | PASS; no open S1 or S2 | FE | one review envelope |
| QA | playwright-qa-agent | TC-05 on the production build, on this Mac: a new test file, `e2e/outfits-smoke.spec.ts` | AC-FE-05 and AC-FE-07, by TC-05 | RV | run report |
| DC | technical-writer-agent | `art/README.md`: outfits, boards, how a kit stays | AC-DC-01 | RV | doc diff |

**Run the task commands in bash** after this block (zsh does not split `$P`). `\|` in a table stands for a pipe.

```bash
P=".venv-art/bin/python tools/art"; NY=public/art/themes/newyear; S=art/work/tet-sets  # S: git-ignored staging
B=$(git merge-base main HEAD)                                                          # main as last merged in
board_check() {  # board number, rows; each board file is one line of comma-separated ids
  ids=$(cat "art/themes/tet/boards/$1.txt")
  $P/tet_batch.py --build "$ids" && $P/tet_gates.py --check "$ids" &&
    test "$(grep -cE '^\| [VWIN][0-9]{3} ' docs/delivery/WI-20261225-01/evidence/frame-look-$1.md)" -eq "$2"
}
```

**Acceptance criteria:**

| AC | Statement | Check |
|---|---|---|
| AC-FE-01 | The data covers 195 characters. Each has one cut, one style, a combination no other character has, a reason per item and no slot left "look". There are 15 riders, none with a companion; at most 80 companions, the goat most often, all 12 zodiac animals and at least one of each other group; at least 56 Tết hand items; all 8 cuts used, and every item drawn in all three styles. If some boards were left undrawn, the rules per character still hold for the rest, and missed totals are reported instead of failing (FR-400 to FR-405, FR-409, FR-410) | T-FE-12's `--strict`; T-FE-04's self-test for the styles |
| AC-FE-02 | Every shown outfit passes the 14 pilot checks in all five clips. A final build of every approved outfit gives the same bytes as the approved files (NFR-200, FR-409, FR-411) | `board_check`; T-FE-12's final build, `--check` and `--sets` |
| AC-FE-03 | An agent that did not draw them looks at all 40 frames of each outfit at 4× or larger and writes one row per character: clean, or the frame and the fault. Faults are fixed before the board is shown (NFR-200) | row count per board |
| AC-FE-04 | The review page holds all 195, original beside outfit (or beside the kit, where no outfit was drawn), with search by name, id, suite and item, slot and style switches, play, pause, step and speed (FR-408) | `tet_page.py --self-test`; T-FE-12 builds the page |
| AC-FE-05 | Only outfits named in a gate row with Virgo's quoted words are placed. Outfit folders hold no PNG. Every other character's folder equals `$B`. With fewer than 39 outfit rows the check fails, and all kits stay (FR-406, NFR-201) | `theme_gates.py --theme newyear --check`, with `--since` and `--sets` |
| AC-FE-06 | Nothing changes in the game code, Normal, Christmas, New Year's scenery or the two lists (FR-407, NFR-202) | T-FE-12's diff |
| AC-FE-07 | One New Year race, 200 names, 60 s, seed 1, headed on the reference Mac: median ≥ 55 fps, 1% low ≥ 45 fps, every role on its New Year strips (NFR-203) | T-FE-13 |
| AC-FE-08 | Typecheck, unit tests, build and the size test pass (rule R-015) | T-FE-12 |
| AC-DC-01 | `art/README.md` explains outfits, boards and the fallback; no text calls a role official | `python3 <technical-writer-agent>/scripts/doc_audit.py art/README.md` |

**Tasks:** for each board (T-FE-07 to T-FE-11):

1. Write every character's entry in `outfits.json`: cut, style, colours, items, positions and a reason for each.
2. Build, run the checks, have the 40 frames looked at, fix, then make the board and show it.
3. Record Virgo's exact words in `handoff.md` and add an `outfit N` row to `gates.md` with the approved ids.
4. Copy the approved sets, without PNG, from `$S` to `$NY`. Redraw rejected ones once for the 30 January board.

| Task | Lane | AC | Files or area | Proving command |
|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-02 | Branch `feat/WI-20261225-01` from the pilot branch; merge `main`. Rename `pilot.json` to `outfits.json`; point the default data and output paths of the `tet_*` tools at it and at `art/work/tet-sets`. Remove the pilot's four `variants` and the page's choices section, since Virgo has chosen. Write the five board files. Run every self-test | `$P/tet_batch.py --self-test && $P/tet_gates.py --self-test && $P/tet_page.py --self-test && test "$(cat art/themes/tet/boards/*.txt \| tr ',' '\n' \| sort -u \| grep -c .)" -eq 195` |
| T-FE-02 | FE | AC-FE-05 | `theme_gates.py`: an `outfit N` gate row marks outfit folders. The kit-only checks (kits, unchanged, occlusion, visible, ears, auras) skip them, because `tet_gates.py` covers them; `--check` refuses a PNG in them. New options: `--since COMMIT` refuses a change to a folder without an outfit row; `--sets DIR` refuses a placed outfit that differs from a fresh build. Once one outfit row exists, fewer than 39 approved ids fail: it counts the ids in all rows, not the rows (this is how AC-FE-05 is read). `--outfit-list FILE` writes the approved ids on one line | `$P/theme_gates.py --self-test` |
| T-FE-03 | FE | AC-FE-01 | `tet_matrix.py --assign --strict`: the counts of AC-FE-01, with one failing case per rule in its self-test. An open "look" slot fails. A board counts as undrawn when its characters have no entry; totals fail only when all 195 entries exist. The 52 open cases are judged here, in a `judged` list of their own in `outfits.json`, so the matrix needs no outfit entry | `$P/tet_matrix.py --self-test` |
| T-FE-04 | FE | AC-FE-01, AC-FE-02 | `tet_rig.py`: bánh chưng and 11 companions (rat, tiger, dragon, snake, horse, monkey, rooster, dog, pig, Prosperity pig, Saola), each with a gait. The self-test puts every companion on a rig for the pet and loop checks, and builds every item in all three styles | `$P/tet_gates.py --self-test` |
| T-FE-05 | FE | AC-FE-01 | The last 5 companions, after board 3 and only if boards are on time | `$P/tet_gates.py --self-test` |
| T-FE-06 | FE | AC-FE-04 | `tet_page.py`: all 195; `--board N` writes the grouped board picture. A character without an entry or without a built set is shown with its kit. The self-test covers both cases, 195 characters, search, switches and playback controls | `$P/tet_page.py --self-test` |
| T-FE-07 | FE | AC-FE-02, AC-FE-03 | Board 1: 14 riders (10 on a lân, 4 on a kiệu; W081 is done) and 15 best-known. Frame looks go in `docs/delivery/WI-20261225-01/evidence/frame-look-N.md` | `board_check 1 39` |
| T-FE-08 | FE | AC-FE-02, AC-FE-03 | Board 2, werewolves: ears, muzzles, tails | `board_check 2 45` |
| T-FE-09 | FE | AC-FE-02, AC-FE-03 | Board 3, independents and neutrals | `board_check 3 50` |
| T-FE-10 | FE | AC-FE-02, AC-FE-03 | Board 4, villagers | `board_check 4 31` |
| T-FE-11 | FE | AC-FE-02, AC-FE-03 | Board 5, villagers | `board_check 5 30` |
| T-FE-12 | FE | AC-FE-01, AC-FE-02, AC-FE-05, AC-FE-06, AC-FE-08 | After the last answer: redraw round placed, entries of boards never shown to Virgo removed from `outfits.json`, `art/themes/tet/pilot/` deleted, matrix, `assignments.json` and page written, `main` merged again, every approved outfit built and checked once more | `$P/tet_matrix.py --assign --strict --out art/themes/tet/assignments.json && $P/tet_matrix.py --matrix all --out docs/discovery/werewolf-chase/wi-20261225-01/matrix-195.md && $P/theme_gates.py --theme newyear --outfit-list art/themes/tet/approved.txt && ids=$(cat art/themes/tet/approved.txt) && $P/tet_batch.py --build "$ids" && $P/tet_gates.py --check "$ids" && $P/tet_page.py --out art/work/tet-page && $P/theme_gates.py --theme newyear --check $NY art/themes/newyear/gates.md --since $B --sets $S && $P/theme_gates.py --theme newyear --check-mounts $NY && git diff --quiet $B -- src public/art/sprites public/art/themes/christmas $NY/bg $NY/anim $NY/index.json $NY/celebrate.json && pnpm typecheck && pnpm test && pnpm build && pnpm exec playwright test e2e/journey-budget.spec.ts` |
| T-FE-13 | FE | AC-FE-07 | The speed race; the report's label line in `e2e/app-perf.spec.ts` | `PERF=1 PERF_THEME=newyear PERF_SEEDS=1 PERF_REPORT=docs/delivery/WI-20261225-01/perf/frame-rate.md pnpm exec playwright test e2e/app-perf.spec.ts -g TC-17` |
| T-QA-01 | QA | AC-FE-05, AC-FE-07 | TC-05 as `e2e/outfits-smoke.spec.ts`: 200 names, 30 s, Setup to Results, 0 console errors, 0 failed art requests | `pnpm build && pnpm exec playwright test e2e/outfits-smoke.spec.ts` |
| T-DC-01 | DC | AC-DC-01 | `art/README.md` | `python3 <technical-writer-agent>/scripts/doc_audit.py art/README.md` |

**Review focus:**

| Lane | Focus | Scope |
|---|---|---|
| FE | A skip that is too wide would also stop checking the characters that keep their kits | `theme_gates.py` (T-FE-02) |
| FE | Broad bodies and long robes: `matrix-195.md` marks 89 outfits "adapted", and a check can pass while the hem looks wrong mid-stride | the outfits of boards 1 to 5 (T-FE-07 to T-FE-11) |

## 6. Data delta

**Migration intent:** additive

Not applicable: no stored data. `outfits.json` keeps the pilot file's shape.

### Process delta

not applicable

## 7. API sketch

Not applicable: no API.

## 8. UI states

Not applicable: no game screen changes. A missing strip falls back as today.

## 9. Test cases

TC-01 covers: AC-FE-01, AC-FE-02
TC-02 covers: AC-FE-03, AC-FE-04
TC-03 covers: AC-FE-05, AC-FE-06, AC-FE-08
TC-04 covers: AC-FE-07
TC-05 covers: AC-FE-05, AC-FE-07

```gherkin
Scenario: TC-01 Every outfit passes the checks
  Given the 195 characters in the data
  When the 14 checks run on all five clips of each
  Then every character passes

Scenario: TC-02 Someone else looks at every frame
  Given a board's outfits
  When a reader who did not draw them views 40 frames of each
  Then each character has one row and no open fault

Scenario: TC-03 An unapproved character keeps its kit
  Given a character with no outfit row in gates.md
  When the release is built
  Then its folder equals main's

Scenario: TC-04 Speed
  Given New Year, 200 names and a 60 s clock
  When the race runs on the reference Mac
  Then the median is at least 55 fps and the 1% low at least 45 fps

Scenario: TC-05 One race from start to end
  Given the production build, New Year and 200 names on a 30 s clock
  When the host goes from Setup to Results
  Then the console shows no error and no art file fails to load
```

**The short set** is TC-01 to TC-05: every art check, a look at every frame, typecheck, unit tests, build, and two New Year races (30 s and 60 s). With 200 names every character is dealt at least once, so both races load them all.

**What it cannot show:**

- That every outfit looks right in a crowd or on the podium. The boards show characters one by one.
- Speed on other machines, phones, other seeds or longer races.
- The rest of the game. The whole browser suite can't pass today, because its saved pictures show the old track (WI-20261223-02's delivery report). For Normal and Christmas we only prove that their files did not change.

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| January also holds WI-20261224-01 (20 January) and the chibi pilot | high | later boards slip | most important characters first; kits stay for the rest | Virgo |
| The chibi work edits `public/art/sprites/` before 2 February; outfits are cut from those files | medium | outfits no longer match | ask that session to stay on its own branch until this merges; the `unchanged` check fails if they differ | FE |
| WI-20261224-01 or the February scenery merge (M2, 4 February) also changes `gates.md` or `theme_gates.py` | medium | merge conflict | merge `main` in after 20 January; M2 merges after this item | FE |
| Outfits and kits in one race look uneven | medium | cosmetic | both are approved looks; the report lists the kits | Virgo |

**Irreversible steps needing human approval:** none is irreversible. Three need Virgo's own yes: each board, the merge, and the push that releases.

### Rollout

**Flag:** none: the project has no flag client, and each character falls back by its folder
**Kill switch:** revert the merge and push; the kits return after one deployment. For one character, restore its folder from the commit before the merge
**Exposure steps:** the merge shows nothing; the push releases to everyone
**Launch checks:** the 60 s race at median ≥ 55 fps and 1% low ≥ 45 fps (DRV-04); after the push, one more short New Year race on the live site with no failed file
**Flag cleanup:** n/a

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| FR-400 to FR-405, FR-409 to FR-411 | AC-FE-01, AC-FE-02 | TC-01 |
| NFR-200, FR-408 | AC-FE-02 to AC-FE-04 | TC-01, TC-02 |
| FR-406, FR-407, NFR-201, NFR-202, DRV-02, DRV-03 | AC-FE-05, AC-FE-06, AC-FE-08 | TC-03, TC-05 |
| NFR-203, DRV-04 | AC-FE-07 | TC-04, TC-05 |
| NFR-204, DRV-01 | board dates in §3 | - |
| BR-80 | AC-FE-06, AC-DC-01 | TC-03 |

## 12. Open questions and assumptions

1. D-1 to D-5 are decided. That settles A-921, A-924, A-927, A-928 and A-931, the takeover in A-920 and the dates in A-926. Still assumptions: the target of 56 carriers (A-920), no third drawing after two rejections (A-926), A-922, A-923, A-925 and A-929 in the requirements delta, and A-930 below (non-blocking).
2. A-930: the 15 best-known characters are our guess; Virgo can swap any of them before board 1 (non-blocking).
3. A-931 (decided): the short test set is enough, because no game code changes (non-blocking).

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | What if Virgo later takes D-1 back? | WI-20261224-01 draws its hand items on the kits for 20 January, and the outfits still replace those kits later | answered |
| Q-02 | What if Virgo later wants the aura back? | A new Brief version: `tet_rig.py` has no aura today, and its front petals cover hems and feet | answered |
| Q-03 | Does a pilot character need approval again? | Yes. Virgo approved the direction, not the sets for shipping. Ten are shown unchanged on board 1; I131 and I133 are shown riding | answered |
| Q-04 | Where does a Tết hand item go when the front hand holds a prop? | In the back hand, as on N187. The matrix has 61 characters with a free front hand, 132 with only the back hand and 2 with neither | answered |
| Q-05 | A check fails for a good reason. May its limit change? | Only through the role's own `may_hide` entry with a reason, listed on the board. The limits in `tet_gates.py` stay | answered |
| Q-06 | Do kits that stay keep their PNG copies? | Yes, untouched. Any mix fits the 10,000,000 B limit: all outfits take about 6.0 MB, all kits 8.4 MB | answered |
| Q-07 | What if `tet_rig.py` changes after a board was approved? | T-FE-12's fresh build must equal the approved files. If it differs, show the character again or undo the change | answered |
