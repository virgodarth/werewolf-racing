## Stage return: WI-20261223-01/OB attempt 1

**Verdict:** FAIL
**Brief:** SB-WI-20261223-01-v1 · **Skill:** observer · **Observes:** DC-3.md · **Date:** 2026-12-24T06:15:58Z

### Findings
| ID | Severity | Location | Finding | Fix | AC/TC |
|---|---|---|---|---|---|
| OB-DC3-01 | S2-high | /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a32dfa3368d3b683f/docs/architecture/adr/ADR-012-christmas-parts-as-theme-switches-sleigh-on-race-clock.md, line 3, "**Status:** proposed" | Contradicts the Brief (accepted) and the G0 quote in handoff.md line 836, which names ADR-012; a reader would take the decision as not yet approved. Brief section 5, DC row, puts "ADR-012 status line after G0" in this lane's scope (the lane lists it as DC-03) | Set it to accepted with the G0 date and quote | AC-DC-01 |
| OB-DC3-02 | S3-medium | /Users/devvirgo/Workspace/primetech/werewolf-racing/.claude/worktrees/agent-a32dfa3368d3b683f/README.md, "Race flow" steps 2, 9, 10 (lines 385-393) and "Themes", `wording` row | The flow gives only Normal button names, but the release opens on Christmas, where these buttons read differently; no pointer to "Themes", and the row does not say what the words are (OB-02 of the first observer round, still open) | Add one pointer at "Race flow"; quote the words in the row | AC-DC-01 |

### Artifacts
| Path or ref | Kind | Note |
|---|---|---|
| /var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261223-01-20261223T1143/OB-DC-3-1.md | envelope | This observer return. No document changed |

### Checks run
| Check | Command | Exit code | Result |
|---|---|---|---|
| First-screen test | read README.md lines 1-9 and ADR-012 lines 1-7 | - | want, why and target stated in both |
| OB-DC-01 to 06 of the second round | git diff 8f6256a HEAD -- README.md; ls docs/architecture/adr | 0 | text changes present; ADR-012 file present; kill-switch test runs not repeated |
| README claims against code | read decor.ts (sleighAt, sleighPasses, props), dress.ts, themes.ts, suite-gate.md | 0 | no mismatch in what was compared |
| ADR status | grep -m1 Status docs/architecture/adr/*.md; grep -n ADR-012 handoff.md | 0 | ADR-012 "proposed"; G0 accepted 2026-12-23 |
| Gate quotes in committed handoff.md | git show HEAD:docs/discovery/werewolf-chase/handoff.md \| grep -c 'Christmas button words' | 1 | 0 matches (see handoff notes) |

### Acceptance criteria status
None

### Assumptions
- The rubric was applied to the whole README; findings concern text this change added or made incomplete.

### Open questions
- README line 12 lists roster art (WI-20261204-04) as not in scope, while "Themes" describes role sprites and outfits for the roles (the lane raises this too). Owner to say whether the scope line still holds. Not graded.

### Handoff notes for next lane
- At this head the committed handoff.md has no suite-gate quotes. By reading themes.test.ts (handoffPath, AC-FE-22), `pnpm test` on a clean clone fails until the main checkout's handoff.md is committed, which README "Target" and switch-off step 4 assume. Not run; commit it with the merge.
