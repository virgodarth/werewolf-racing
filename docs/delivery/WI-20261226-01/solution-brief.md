# SB-WI-20261226-01-v1: Solution brief

## 1. Header

**Brief:** SB-WI-20261226-01-v1
**Work item:** WI-20261226-01
**Type:** feature
**Version:** 1
**Track:** fast
**Status:** accepted
**G0 (Virgo, 2026-12-26):** accepted
**Risk tier:** leaf (paintings, art tools and review pictures on a branch; no file the game loads or runs changes; undone by leaving the branch)
**Readiness:** RR-WI-20261226-01-r1 (READY-WITH-ASSUMPTIONS), embedded in §0
**ADR:** ADR-017 (`docs/architecture/adr/ADR-017-pilot-characters-at-35-degrees-in-eight-directions.md`): camera, directions, items apart
**Analysis record:** none (fast track: §0)
**Date:** 2026-12-26
**Source:** `docs/discovery/werewolf-chase/wi-20261225-03/pipeline-summary.md` (confirmed by Virgo, 2026-12-26: "Yes, that's right")

**What this decides:** the 20 pilot characters are painted at 35 degrees, checked, cut and measured, Aura Seer first. The game keeps today's nine characters until a second plan, written from the pilot's numbers, is accepted. We do it in this order because size and quality of the new pictures are guesses today, and game code built on guesses would be built twice. The price: players see nothing new until the pilot ends. The road is painted after the 20 characters and belongs to the second plan.

## 0. Fast-track decision record

| Eligibility | Holds |
|---|---|
| At most two active build lanes (DB, WF, BE, FE, MO) | yes: FE only |
| No new technology without an incumbent in the project | yes: the Python cutter exists; Blender only draws the pose doll and is not shipped |
| No destructive or non-additive data change, no public API break | yes |
| Not security-sensitive (authentication, authorization, payments, personal data) | yes |
| Decision is reversible within one sprint | yes: nothing the game loads changes |
| No new app permission, privacy-manifest entry, minimum-OS raise or store-policy change | yes |
| Risk tier is leaf: no shared module, existing public contract, transaction boundary or state machine changes (contract §5a) | yes: `src/` and `public/` are not touched |

### Readiness: RR-WI-20261226-01-r1

**Readiness verdict:** READY-WITH-ASSUMPTIONS

Lenses applied: all ten. Only lenses that found something get a row; the rest are clean.

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | 8 directions for every move | feasibility | mirroring saves 9 of 24 move sheets a role | his spec allows "8 directions or 5 mirrored"; his mirror rule covers W and NW only, so SW is new | Paint S, SE, E, NE, N; mirror SW, W, NW: 15 move sheets and 1 turnaround | A-01, accepted by Virgo with this Brief | answered | no |
| CH-02 | Characters before the road | conflict | the angle meets the road only at the end | pipeline-summary, known risks | Each role is shown on a plain 35-degree test ground | Virgo | accepted-risk | no |
| CH-03 | Items change hands and roles | feasibility | an item painted into 120 pictures cannot be swapped | WI-20261225-03 `review/equipment/` | Paint empty fists; items are put in by the tool | A-02 | answered | no |
| CH-04 | Only E is seen while running | value | most run and walk pictures have no place in the game yet | `src/arena/`, race always runs to E | Kept as Virgo chose; the second plan names their place | Virgo | accepted-risk | no |

**Definition of Ready:** DoR-01 met · DoR-02 met · DoR-03 met · DoR-04 met · DoR-05 met · DoR-06 n/a · DoR-07 met · DoR-08 met · DoR-09 met

### Options

| Option | Approach | Drivers it serves | Main cost | Verdict |
|---|---|---|---|---|
| OPT-0 | Defer: keep six views at 24 degrees | DRV-03 | no idle, walk or cast; the new camera never comes | rejected: Virgo wants both |
| OPT-1 | Pilot of 20 roles on paper and on a test ground, then a second plan for the game | DRV-01, DRV-02, DRV-03 | the game shows nothing new until the pilot ends | chosen |
| OPT-2 | Change the game and paint at the same time | DRV-01 | game code is built on guesses about size and quality | rejected: rework if the first role fails |

### Decision

> In the context of 195 characters that shall get a new camera, 8 directions and three new moves, facing about 16 sheets a role that may not come out alike, we decided for OPT-1, a pilot outside the game, and neglected deferring and changing the game now, to achieve real numbers before any code, accepting that the game shows nothing new until the pilot ends.

We accept a later start of the game work because the pilot's sizes and quality decide how the game must load and show the pictures. **Revisit when:** the Aura Seer fails DRV-01 after two repaints of a sheet.

## 2. Goal

Know from 20 finished roles whether characters at 35 degrees with all moves look like Virgo's paintings, and what they cost. **Done when:** 20 roles are approved by Virgo and the measurement report is written.

## 3. Chosen approach

A plain doll gives his tool the camera, the direction and the pose of each figure. He paints a turnaround first; every later sheet copies it. The tool cuts, mirrors and puts the items into the fists, then shows the role on a test ground.

**Figure: From the doll to the measured pilot**

```mermaid
flowchart LR
    D["Pose doll, 35 degrees"] -->|"guide sheets and texts"| V["Virgo paints 16 sheets"]
    V --> C["Cutter: cut, mirror, put items in"]
    C --> T["Clip on a 35-degree test ground"]
    T -->|"his yes for the role"| L["Pilot library, not in the game"]
    L --> M["Sizes measured"] --> P["Second plan: the game"]
```

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | Virgo compares a cut role with his painting at podium size | he says yes; the pictures of idle and walk differ at most 4% in height, of run at most 12% (the limit used for his painted runs); cast is judged by eye, since it crouches and rises |
| DRV-02 | The pilot is measured | real bytes for each role and move, before a race and in all |
| DRV-03 | Anyone plays the game during the pilot | 0 changed files in `src/` and `public/` |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no data | — | — | — |
| WF | camunda-senior-agent | not applicable: no process | — | — | — |
| BE | backend-principal-agent | not applicable: no server | — | — | — |
| FE | nextjs-principal-agent | art tools (Python), guides, cutting, test ground, measurement | AC-FE-01 to AC-FE-07 | Virgo's sheets | tools with self-tests, cut roles, clips, report |
| MO | mobile-principal-agent | not applicable: no app | — | — | — |
| RV | nextjs-reviewer-agent | the tool code | no open serious finding (S1, S2) | FE | review envelope |
| QA | playwright-qa-agent | TC-01 to TC-05 on the branch, from the command line | all TC pass | review passed (G3) | run report |
| DC | technical-writer-agent | how to make the guides for the next role | AC-DC-01 | review passed (G3) | tools/art/pilot/README.md |

The lane skills are the project's usual ones; no lane skill for Python tools exists, and the earlier art tools were built the same way.

**Acceptance criteria:**

| AC | Statement | Check |
|---|---|---|
| AC-FE-01 | The doll draws each pose at 35 degrees in S, SE, E, NE and N, and standing in all 8 directions; the Bloodhound (V012) has a four-legged doll and the Guardian Angel (V020) one with wings before their guides are made | 128 pictures for the common doll; `guides.py` gives 16 guides and 16 texts for a role |
| AC-FE-02 | A sheet of 8 is cut into named pictures `<role>/<outfit>/<move>-<direction>`; SW, W and NW are made by mirroring; a sheet without 8 separate figures is refused with the reason, and so is a move over its height limit (DRV-01) | self-test |
| AC-FE-03 | A role's items are put into the right or left fist of every picture; swapping one item changes no other pixel of the figure outside the item's area | self-test |
| AC-FE-04 | A clip shows the role idle, walking, running and casting in 8 directions on a plain 35-degree ground | clip exists for each role |
| AC-FE-05 | V002 is complete and approved by Virgo before sheets for another role are asked for; each of the 20 roles has his own yes for its 35-degree set. Approvals of WI-20261225-03 do not count | row with his words in `docs/delivery/WI-20261226-01/art-gates.md` |
| AC-FE-06 | A report gives the bytes of each role and move, what loads before a race and in all, and an estimate for 195 roles | report written from the files |
| AC-FE-07 | No file in `src/` or `public/` changes in this work item | comparison with the start of the branch |
| AC-DC-01 | The guide for the next role can be made from the README alone | someone who has not seen the tool makes the guides for V001 with only the README; doc_audit.py exit 0 |

**Tasks:**

| Task | Lane | AC | Files or area | Proving command |
|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-01 | `tools/art/pilot/doll.py`, `guides.py` | `python3 tools/art/pilot/guides.py --self-test` |
| T-FE-02 | FE | AC-FE-02 | `tools/art/pilot/cut_moves.py`, on `sheet_cut/sheet.py` | `python3 tools/art/pilot/cut_moves.py --self-test` |
| T-FE-03 | FE | AC-FE-03 | `tools/art/pilot/hands.py`, on `sheet_cut/equip/equip.py` and its item library | `python3 tools/art/pilot/hands.py --self-test` |
| T-FE-04 | FE | AC-FE-04 | `tools/art/pilot/ground.py` | `python3 tools/art/pilot/ground.py --self-test` |
| T-FE-05 | FE | AC-FE-05 | `art/pilot/V002/`, then the other 19; `docs/delivery/WI-20261226-01/art-gates.md` | `python3 tools/art/pilot/check.py --approved V002` |
| T-FE-06 | FE | AC-FE-06 | `docs/delivery/WI-20261226-01/evidence/sizes.md` | `python3 tools/art/pilot/check.py --sizes` |
| T-FE-07 | FE | AC-FE-07 | the whole branch | `python3 tools/art/pilot/check.py --game-untouched` |

## 6. Data delta

**Migration intent:** additive (no database; picture files on a branch only)

### Process delta

not applicable

## 7. API sketch

not applicable: no interface

## 8. UI states

not applicable: no screen changes

## 9. Test cases

TC-01 covers: AC-FE-01, AC-FE-02

```gherkin
Scenario: A sheet becomes named pictures
  Given Virgo's sheet of 8 figures for run E
  When the cutter reads it
  Then 8 pictures exist under V002/default/run-e and 8 mirrored ones under run-w
  And a sheet with 7 figures is refused with the reason
```

TC-02 covers: AC-FE-03, AC-FE-04

```gherkin
Scenario: Another item in every move
  Given V002 with her staff in all moves
  When the staff is changed for the lantern
  Then the clip shows the lantern in the right fist in every move and direction
```

TC-03 covers: AC-FE-05

```gherkin
Scenario: One role before the others
  Given V002 has an approval in WI-20261225-03 but no row in this work item's art-gates.md
  When the check runs for another role
  Then it fails and names V002
```

TC-04 covers: AC-FE-06, AC-FE-07

```gherkin
Scenario: Measured, and the game untouched
  Given the approved pilot roles
  When the sizes are reported and the branch is compared with its start
  Then the report names the bytes of each move, before a race and in all
  And no file under src or public differs
```

TC-05 covers: AC-DC-01

```gherkin
Scenario: The next role from the README
  Given a person who has not used the tool
  When they follow the README for V001
  Then 16 guides and 16 texts for V001 exist
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| The painting tool changes the design or camera between sheets | high | a role looks different in each move | turnaround first; every sheet copies it; two repaints at most, then Virgo decides | Virgo, FE |
| The road looks wrong at 35 degrees | medium | 20 roles at the wrong angle | test ground for each role; Virgo may paint one road piece early | Virgo |
| Mirrored figures show a one-sided detail on the wrong side | medium | a pouch changes sides | told at approval; that direction can still be painted | FE |

**Irreversible steps needing human approval:** none

### Rollout

**Flag:** none: nothing reaches players in this work item
**Kill switch:** not needed; the branch is not merged. Today's version stays as it is
**Exposure steps:** n/a
**Launch checks:** n/a
**Flag cleanup:** n/a

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| Summary: camera, directions, moves; DRV-01 | AC-FE-01, AC-FE-02, AC-FE-04 | TC-01, TC-02 |
| Summary: items | AC-FE-03 | TC-02 |
| Summary: order, approval | AC-FE-05 | TC-03 |
| Summary: download; DRV-02 | AC-FE-06 | TC-04 |
| Summary: today's version; DRV-03 | AC-FE-07 | TC-04 |
| The next roles of the pilot | AC-DC-01 | TC-05 |

## 12. Open questions and assumptions

- A-01: SW, W and NW are mirrored for every move. Virgo accepted SW with this Brief (2026-12-26).
- A-02: hands are painted as empty fists; items are painted once and put in.
- A-03: run 8, walk 8, idle 4 and cast 4 pictures. Victory comes from the cast pose held highest, unless Virgo paints another.
- A-04: the batches of 47 in WI-20261225-03 stop. Its other parts stay accepted as built.

1. How large the whole download may be for 195 roles: decided in the second plan, from AC-FE-06 (non-blocking)
2. Where the game shows directions other than E for run and walk: second plan (non-blocking)

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | What happens to the nine characters now in the test version? | They stay, unchanged, until the second plan is accepted and built. | answered |
| Q-02 | What if a sheet has the wrong direction or camera for one figure? | Ask for that sheet again, twice at most; a figure from another sheet of the same role may fill the gap if Virgo is told. | answered |
| Q-03 | Who approves a role? | Only Virgo, once for the whole role, in his own message. | answered |
| Q-04 | Bodies that do not fit the doll? | The Bloodhound (V012) and the Guardian Angel (V020) get their own (AC-FE-01). The Little Girl (V050) and the Alpha Wolf (W076) use the common doll with other proportions. | answered |
| Q-05 | Who paints the road, and when? | Virgo, after the 20 characters, under the second plan. | answered |
