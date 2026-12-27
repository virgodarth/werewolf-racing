# SB-WI-20261227-02-v1: Solution brief

## 1. Header

**Brief:** SB-WI-20261227-02-v1
**Work item:** WI-20261227-02
**Type:** debt
**Version:** 1
**Track:** fast
**Status:** accepted
**G0 (Virgo, 2026-12-27):** accepted
**Risk tier:** leaf (tests, two art-checking tools and saved comparison data; no file the game loads or runs changes; undone by one revert)
**Readiness:** RR-WI-20261227-02-r1 (READY-WITH-ASSUMPTIONS), embedded in §0
**ADR:** none (fast track: Y-statement in §0)
**Analysis record:** none (fast track: §0)
**Date:** 2026-12-27
**Source:** `docs/new-theme-checklist.md` Part 0 and its audit record; Virgo, 2026-12-27: "Plan Part 0"

**What this decides:** the tests and art checks learn to judge any new theme, so a bad colour, a missing file or an unapproved part is caught before Virgo sees it. Players see no change. The fifth fix, for a second painted setting, waits until somebody draws one.

## 0. Fast-track decision record

| Eligibility | Holds |
|---|---|
| At most two active build lanes (DB, WF, BE, FE, MO) | yes: FE only |
| No new technology without an incumbent in the project | yes: Vitest, Playwright and the Python tools exist |
| No destructive or non-additive data change, no public API break | yes |
| Not security-sensitive (authentication, authorization, payments, personal data) | yes |
| Decision is reversible within one sprint | yes: one revert |
| No new app permission, privacy-manifest entry, minimum-OS raise or store-policy change | yes |
| Risk tier is leaf: no shared module, existing public contract, transaction boundary or state machine changes (contract §5a) | yes: no shipped file under `src/`, nothing under `public/` |

### Readiness: RR-WI-20261227-02-r1

**Readiness verdict:** READY-WITH-ASSUMPTIONS

Lenses applied: all ten. Only lenses that found something get a row; the rest are clean.

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | P3, retake the old pictures | simpler-alternative | they are already retaken: commits `21259ee7` and `495b1c6e` on the chibi branch, with Virgo's yes ("Yes, save new ones (Recommended)") | tried on `main` at `a647a12f`: the two records that a browser test compares match. No browser test reads the other three | take both commits over whole: five records, their note `arena-records.md` and the changed `records.test.ts`; retake nothing | engineer | answered | no |
| CH-02 | P1, `hat_rig.py` places only the Santa hat | clarity | wrong: `--part BONE=FILE@PLACE` puts any drawing on any bone, and `code_pack.py --theme` takes any id | `hat_rig.py:696`, `code_pack.py:255` | only `theme_gates.py` and `theme_contact.py` change; the checklist is corrected | engineer | answered | no |
| CH-03 | P2, one colour rule for every theme | feasibility | Christmas might fail a rule written for New Year | measured: closest colours to `#FFD23F` are 10.3 (Christmas) and 11.0 (New Year); the limit is 10 | the same rule for all, no exceptions | engineer | answered | no |
| CH-04 | P5, the blend between two painted settings | value | nobody can see it while one setting is painted, and it changes shipped code | `WI-20261223-02/delivery-report.md`, FE-code-5-02 | leave it out; do it with the first second setting | Virgo, D-1 | answered | no |
| CH-05 | P4, scenes without `suite` | simpler-alternative | the game could guard itself, but that adds code players download for a mistake only a builder makes | the error was reproduced on a local build | a test refuses the combination | engineer | answered | no |

**Definition of Ready:** DoR-01 met · DoR-02 met · DoR-03 met · DoR-04 met · DoR-05 met · DoR-06 n/a · DoR-07 met · DoR-08 met · DoR-09 met

### Options

| Option | Approach | Drivers it serves | Main cost | Verdict |
|---|---|---|---|---|
| OPT-0 | Defer: fix each gap when the next theme meets it | DRV-03 | the colour gap makes no noise: 460 tests passed with a track in the reserved yellow | rejected |
| OPT-1 | Tests and tools read the theme list, so each new theme is checked by itself; P5 waits | DRV-01, DRV-02, DRV-03 | the new-theme part of the image test is a pattern, not a list | chosen |
| OPT-2 | OPT-1 plus P5 and a guard in the game | DRV-01, DRV-02 | shipped code changes, a release, and work nobody sees | rejected for now |

### Decision

> In the context of a third theme, facing tests and tools that know only two, we decided for OPT-1, checks driven by the theme list, and neglected waiting for each gap and fixing the painted blend now, to achieve that a bad theme fails before Virgo sees it, accepting that a second painted setting still needs its own fix.

We accept leaving P5 out because it has no effect until a second setting is painted. **Revisit when:** someone starts painting S2 to S5, for New Year or a new theme.

## 2. Goal

A new theme that breaks a rule fails a test or a tool, without anyone adding a check for that theme. **Done when:** a planted bad theme fails for each fault in AC-FE-02 to AC-FE-04, today's three themes pass, and one full browser run passes.

## 3. Chosen approach

**Figure: What checks a new theme after this work**

```mermaid
flowchart LR
    T["Entry in themes.ts"] --> U["Unit tests: colours, fields, files, approvals"]
    P["Pictures in the theme's folder"] --> G["theme_gates.py: any id"]
    P --> C["theme_contact.py: any id"]
    T --> E["Browser: whole race, fairness, flashing for each theme"]
    U --> V["Virgo's look check"]
    G --> V
    C --> V
    E --> V
```

The rules for Christmas and New Year stay as they are. New checks run beside them over the whole list.

## 4. Drivers

| ID | Scenario | Measure |
|---|---|---|
| DRV-01 | A third theme breaks a rule | each planted fault of AC-FE-02 to AC-FE-04 fails and names the theme and the field |
| DRV-02 | The complete browser suite runs on an idle Mac | exit 0, 0 failed |
| DRV-03 | Anyone plays the game | 0 changed files under `public/`; 0 changed files under `src/` except `*.test.ts` |

## 5. Lane split

| Lane | Skill | Scope in this WI | Acceptance criteria | Depends on | Artifacts expected |
|---|---|---|---|---|---|
| DB | dba-agent | not applicable: no data | — | — | — |
| WF | camunda-senior-agent | not applicable: no process | — | — | — |
| BE | backend-principal-agent | not applicable: no server | — | — | — |
| FE | nextjs-principal-agent | unit tests, browser tests, two Python tools, five records | AC-FE-01 to AC-FE-08 | Brief accepted | branch `feat/WI-20261227-02`, run logs |
| MO | mobile-principal-agent | not applicable: no app | — | — | — |
| RV | nextjs-reviewer-agent | tests and tools | no open serious finding (S1, S2) | FE | review envelope |
| QA | playwright-qa-agent | TC-01 to TC-05 | all TC pass | review passed (G3) | run report |
| DC | technical-writer-agent | the checklist and both README files | AC-DC-01 | review passed (G3) | updated documents |

**Acceptance criteria:**

| AC | Statement | Check |
|---|---|---|
| AC-FE-01 | The files of `21259ee7` and `495b1c6e` are taken over unchanged (five records, `arena-records.md`, `records.test.ts`), and one full `pnpm e2e` run with nothing else running exits 0 (rule R-022) | run log |
| AC-FE-02 | For every theme but Normal, every colour in its entry is CIEDE2000 10 or more from `#FFD23F`; the ornament contrast rules hold for every theme with `ornament`, and the night rules for every theme with both `ornament` and `suite`. A planted yellow track fails | unit tests |
| AC-FE-03 | An entry fails when a switch or scene needs something it lacks: `screenBackground`, `screenFireworks`, `finale`, `tetProps`, `petalsMore`, `skyTint` without `suite`; painted parts without `ornament`; `sceneMotion` with a scene the game cannot move; `sceneryNotice` in the words of another theme | unit tests, one planted fault each |
| AC-FE-04 | A theme's folder holds every file the game will ask for. Always `index.json`. With `ornament`: `bg/index.json`, `anim/parts.json`, `celebrate.json`. With `ornament` and `suite`: the four `props/` pictures. With `screenBackground`: `bg/screens/parts`, `stalls`, and `-wide` and `-tall` of each scene. With drawn décor (`suite`, no `decorColors`): `ui/setup`, `ui/screens`, `bg/screens/stalls`. With `victoryStand`: each stand. A missing one fails and is named | unit tests |
| AC-FE-05 | A theme other than today's three needs `art/themes/<id>/parts-gate.md`. A part or stand that is on without an approved row, with words found in `handoff.md`, fails | unit tests on made-up records |
| AC-FE-06 | `theme_gates.py --theme <id> --check` and `theme_contact.py --theme <id>` accept any id that has an `art/themes/<id>/gates.md`. For a new id the check covers: folders, `index.json` and approved ids agree; Virgo's words are in `handoff.md`; a size-limit row exists and is kept; no added colour is close to the yellow. No role list, hats, mounts or concept sheets are asked for. Its contact sheet shows Normal beside idle, run, victory, defeat and, where present, `celebrate`. Christmas and New Year keep today's checks, sheet and output | self-tests; before and after compared for the two |
| AC-FE-07 | A whole race with 200 names, a fairness race and a Podium flash scan run for each theme in the list. After switching to another theme, no décor, word or stopped movement is left behind. `journey-budget.spec.ts` allows, for a new theme id, `.webp` and `.rig.svg` files in its role folders and `.webp` files in `bg/`, `anim/`, `props/`, `ui/` and `stands/`; any other added picture still fails | browser tests |
| AC-FE-08 | No file under `public/` changes, and under `src/` only `*.test.ts` files | comparison with the start of the branch |
| AC-DC-01 | The checklist's Part 0 says what is done and what waits (P5), P1 is corrected, and F1 names only what is still done by hand | reading; doc_audit.py exit 0 |

**Tasks:**

| Task | Lane | AC | Files or area | Proving command |
|---|---|---|---|---|
| T-FE-01 | FE | AC-FE-01 | the files of the two commits | `pnpm test src/app/records.test.ts && pnpm e2e e2e/theme-landscape.spec.ts -g "normal:\|180:"` |
| T-FE-02 | FE | AC-FE-02 | `src/styles/theme-rules.test.ts` (new), `src/arena/journey-contrast.test.ts` | `pnpm test src/styles src/arena/journey-contrast.test.ts` |
| T-FE-03 | FE | AC-FE-03, AC-FE-04 | `src/styles/theme-rules.test.ts` | `pnpm test src/styles/theme-rules.test.ts` |
| T-FE-04 | FE | AC-FE-05 | `src/styles/theme-rules.test.ts` | `pnpm test src/styles/theme-rules.test.ts` |
| T-FE-05 | FE | AC-FE-06 | `tools/art/theme_gates.py`, `tools/art/theme_contact.py` | `.venv-art/bin/python tools/art/theme_gates.py --self-test && .venv-art/bin/python tools/art/theme_contact.py --self-test` |
| T-FE-06 | FE | AC-FE-07 | `e2e/theme-every.spec.ts` (new), `e2e/journey-budget.spec.ts` | `pnpm e2e e2e/theme-every.spec.ts e2e/journey-budget.spec.ts` |
| T-FE-07 | FE | AC-FE-01, AC-FE-08 | the whole branch | `pnpm typecheck && pnpm test && pnpm build && pnpm e2e` |

**Review focus:**

| Lane | Focus | Scope |
|---|---|---|
| FE | a check that passes because it looked at nothing: an empty list, a theme skipped by a filter | `theme-rules.test.ts`, `theme-every.spec.ts` |

## 6. Data delta

**Migration intent:** additive (no database; five saved records are replaced by newer ones)

### Process delta

not applicable

## 7. API sketch

not applicable: no interface

## 8. UI states

not applicable: no screen changes

## 9. Test cases

TC-01 covers: AC-FE-01, AC-FE-08

```gherkin
Scenario: The complete suite passes and the game is untouched
  Given the finished branch and a Mac with nothing else running
  When the full browser suite runs once
  Then it exits 0
  And no file under public differs from the start, and under src only test files
```

TC-02 covers: AC-FE-02, AC-FE-03

```gherkin
Scenario: A bad entry is refused
  Given a made-up theme whose track is the reserved yellow
  When the unit tests run
  Then one fails and names the theme and the colour
  And the same happens for background scenes without suite colours
```

TC-03 covers: AC-FE-04, AC-FE-05

```gherkin
Scenario: A forgotten file or approval is refused
  Given a made-up theme without index.json, and one with a part on but no approved row
  When the unit tests run
  Then each fails and names what is missing
```

TC-04 covers: AC-FE-06, AC-DC-01

```gherkin
Scenario: The art tools take a third id
  Given a theme folder "moonfair" with two role sets and its gates.md
  When the gate check and the contact sheet run with that id
  Then both finish, and an unlisted folder fails the check
  And Christmas and New Year give the same output as before
  And the checklist's Part 0 names these commands and what still waits
```

TC-05 covers: AC-FE-07

```gherkin
Scenario: Every theme races
  Given each theme in the list
  When 200 names race from Setup to Results on a local build
  Then there is no console error and no failed file
  And after picking the next theme nothing of the last one is left
  And the fairness race gives the winner, order and times of Normal
  And the flash scan of its Podium finds nothing over the limit
```

## 10. Risks and irreversible steps

| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| The full browser run shows old failures nobody has seen, because it was last run whole on 25 December | medium | extra fixes | test faults are fixed here; a fault in the game goes to Virgo as its own item | FE |
| The chibi branch carries the same files | low | a merge conflict | identical contents, so git merges them cleanly | FE |
| The crowding work (WI-20261227-01) is in build at the same time | medium | tests disturb each other | no shared files, and its Brief leaves the records alone (Q-266 there); the full browser runs take turns. Whichever merges second runs the unit tests again on `main` | FE |
| Tests fail because the Mac is busy | medium | a repeated run | nothing else runs; the chibi session is told first | FE |

**Irreversible steps needing human approval:** none

### Rollout

**Flag:** none: nothing reaches players
**Kill switch:** revert the merge; players notice nothing either way
**Exposure steps:** merge into `main` on the Mac with Virgo's yes. A later push of `main` would deploy the same game again
**Launch checks:** n/a
**Flag cleanup:** n/a

## 11. Traceability

| Source (BA / DRV) | AC | TC |
|---|---|---|
| Checklist P1 | AC-FE-06 | TC-04 |
| Checklist P2; DRV-01 | AC-FE-02, AC-FE-05, AC-FE-07 | TC-02, TC-03, TC-05 |
| Checklist P3; DRV-02 | AC-FE-01 | TC-01 |
| Checklist P4; audit record | AC-FE-03, AC-FE-04 | TC-02, TC-03 |
| DRV-03 | AC-FE-08 | TC-01 |
| Checklist | AC-DC-01 | TC-04 |

## 12. Open questions and assumptions

- A-01: a new theme's part approvals live in `art/themes/<id>/parts-gate.md`, with the same columns as `WI-20261224-01/suite-gate.md`.
- A-02: speed is still measured by hand for each theme (checklist F7), because it needs an idle Mac.
- A-03: `tet_suite_check.py`, `kit_batch.py` and `check_layers.py` stay as they are. They check New Year's own drawings; a theme that wants painted scenery or drawn stands extends them in its own plan.

1. D-1: leave P5 out until a second painted setting is drawn (non-blocking; accepted with this Brief)

### Implementation FAQ

| Q | Question | Answer | Status |
|---|---|---|---|
| Q-01 | How are faults planted without shipping a bad theme? | The rules are functions in the test file that take a theme and a folder reader; the tests call them with made-up entries. | answered |
| Q-02 | Which scenes can move? | Those with places in `backdrop.ts`: `street`, `porch`, `river`. The test holds the list and fails if a listed name is no longer in that file. | answered |
| Q-03 | Does the new image rule weaken the old one? | No. For today's folders the list stays; only the places named in AC-FE-07 are added, for new ids. | answered |
| Q-04 | What if a retaken record fails on the final `main`? | Stop and find the change that caused it. Records are never retaken to make a test pass. | answered |
| Q-05 | May the shipped game be tested? | Only on a local build. Never on the live site (Virgo, 2026-12-27). | answered |
