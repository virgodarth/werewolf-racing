**Observer report: requirements-delta.md (version 9 delta, WI-20261220-01), Gate 2, round 2** · 7 findings: 0 Critical, 1 Major, 6 Minor · Verdict: fix then ship

Round-1 fixes C-01 to C-15 (`requirements-delta.observer.r1.md`) hold. Open or new problems only, with the writer's disposition after round 2:

| ID | Severity | Location | Check | Problem | Fix | Writer |
|---|---|---|---|---|---|---|
| C-01 | Major | A-469; FR-136 source | S2 | A-469 cited a label example no source holds; "Q-80 precedent" not in the supplied sources | Make A-469 a BA proposal | fixed: A-469 is a BA proposal; Q-80 cited by its delta (WI-20261216-01 §11.6) |
| C-02 | Minor | §2, north-pole-gp row | S2 | Peak and channels not in the measurement source | Cite the spike | fixed: cites A-451 and its premeasure file |
| C-03 | Minor | FR-139 vs FR-142 | R4 | Accent-only label differences tie in the sort | Add a tie-break | fixed: ties by file name, code-point order |
| C-04 | Minor | FR-136 vs FR-138 | R3 | Rule would give "North Pole Gp" | Except FR-138 | fixed |
| C-05 | Minor | FR-135, FR-141, BR-24 | R5 | Several statements per row | Split | left: each row stays one feature with testable clauses; splitting changes no fact |
| C-06 | Minor | NFR-61 | D2 | 4 MB to 4 MiB not flagged | Flag in §10 | fixed: flagged in NFR-61 and §10 |
| C-06b | Minor | §9 clause (2) | D2 | "every .mp3 in that folder" broader than "all I add" | Word as "adds or asks to be added"; name FR-144 | fixed |

**Open for the owner:** Virgo: does one message of 2026-12-20, covering files not yet added, satisfy R-007? Q-108 asks it.
