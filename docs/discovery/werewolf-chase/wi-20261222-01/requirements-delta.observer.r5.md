**Observer report: requirements-delta.md — FAIL**

**Observer report: requirements-delta.md, Gate 2, round 5** · 6 findings: 0 Critical, 1 Major, 5 Minor · Verdict: fix then ship · Observer: independent subagent, 2026-12-22

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-01 | Major | §8 Q-130; §1 "Decisions for Virgo" | F3, D1 | Q-130 recommends merging outfits and landscape apart. Virgo's recorded answer "One work item (Recommended)" reads "landscape and outfits share one Brief, one review and one merge" (`handoff.md`, "WI-20261222-01 shape"). The delta quotes only the label and says they "stay one work item", so Virgo can say yes without knowing he is reversing "one merge". | State in Q-130 that a separate merge changes his 2026-12-22 answer "one review and one merge". |
| m-01 | Minor | FR-187; Q-130 last sentence | R5 | A rejected night sky reverts only the sky bands; the stars switch is listed separately and stays on over a light sky. "Normal palettes ... for that part (... ground and snow caps)" treats the snow-caps switch as a palette and does not say what `far`, `props`, `fence` and `field` revert to. | For each of the four parts, list the switches turned off and the palette and `COLOR` entries reverted. |
| m-02 | Minor | §1 "yes to all three"; §8 Q-130 "Yes to both" | R4 | The same recommended answer has two counts; §8 asks two questions. | Use one count. |
| m-03 | Minor | NFR-83, NFR-84 | R5 | NFR-83 says NFR-65 applies again after the merge with the merge commit as base, but NFR-84 leaves the test reading the pre-change base with the +10,240 bound, and nothing says who records the merge-commit figure. NFR-84 also covers `public/` or `src/`, while the named test guards only `public/`. | Say who records the merge base and resets the test, and how `src/` images are checked. |
| m-04 | Minor | §1 "Decisions for Virgo" vs NFR-83, A-553, A-542, A-555 | O1, F1 | Virgo is asked at P2 to accept the 10,240-byte bound (and to correct labels and scope), but the first screen lists only the five Q items. | Add one line naming the P2 acceptances. |
| m-05 | Minor | FR-188; Q-131 "where needed" | R5 | The rim condition is "a tag ... does not reach NFR-85 against a Christmas scene colour", which does not say whether the rim is always drawn under Christmas or only when the tag is over that colour. | State that it is per tag type and always on under Christmas, if that is meant. |

**Fix first:** M-01.

**Open for the owner:** Virgo: may outfits and landscape merge apart, given your answer "one merge"?

Checked against the repository: §3 byte totals, headroom counts (11 and 171 of 195), `scenery-draw.ts` COLOR use, `SCENE` reads, the #3F7F56 ratios, `check_sprites.py` on a theme root, the budget test. Not checked: no tests or builds run; existing e2e specs under a Christmas default.
