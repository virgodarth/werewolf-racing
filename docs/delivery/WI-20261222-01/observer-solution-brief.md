**Observer report: solution-brief.md — FAIL**

**Observer report: SB-WI-20261222-01-v1, Gate 2** · 5 findings: 0 Critical, 2 Major, 3 Minor · Verdict: fix then ship · Observer: independent subagent, 2026-12-22

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-01 | Major | §5 AC-FE-14, AC-FE-15; §11 row FR-187; §10 irreversible steps | O2 | FR-187 lets a landscape part ship in its Christmas form only after Virgo's gate is quoted in `handoff.md`. AC-FE-14 only writes screenshots and AC-FE-15 only proves a part can fall back; no AC or launch check verifies the quote exists or that unapproved parts are switched off. Sprite sets have that check (AC-FE-20 d), the landscape has none | Add an AC or launch check: each part shipped on has a verbatim gate quote in `handoff.md`, each other part is switched off |
| M-02 | Major | §5 AC-FE-22, AC-FE-23 | O2 | Neither proving command counts sets. `check_sprites.py`, `--check-sheets` and `--check-hats` judge only the folders present, so both ACs pass with none of the 71 outfits or 116 hats drawn (only AC-FE-21 has a count) | Count the outfit and hat ids in each command against the expected list, minus roles named as not drawn |
| m-01 | Minor | §5 AC-FE-08 a, proving command | O2 | The followed ring's edge is drawn in `arena.ts`, outside `drawScenery`; the only canvas stub command runs `scenery-draw.test.ts`, so the ring rim has no proving check | Name a test that records the ring draw, or move that draw where the stub sees it |
| m-02 | Minor | §5 AC table, AC-FE-14 "Task" column | R4 | It lists T-FE-06 and T-FE-07, but the AC is met only after T-FE-08, whose task row lists AC-FE-14 | Add T-FE-08 to the column |
| m-03 | Minor | §1 Targets "4 landscape parts" | R2 | The four parts are never named; AC-FE-15 lists six switches, so a reader cannot tell what counts as a part | Name the four parts and their switches once |

**Fix first:** M-01: the gate that decides what landscape ships is checked by nothing.

**Open for the owner:** none.

**Checked:** the frozen draft is identical to `solution-brief.md` on disk. Facts were checked against `observer-sb.r4.md`, the requirements delta and parts of the code (`arena.ts`, `scenery-draw.ts` and its test, `check_sprites.py`). No tests or builds run.

**Round 4 findings:** M-01, M-02, M-03, M-04, m-02, m-03 fixed; m-01 fixed for marker posts and arch plate, not for the ring edge (m-01 above).
