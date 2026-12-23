**Observer report: requirements-delta.md — FAIL**

**Observer report: requirements-delta.md, Gate 2, round 7** · 2 findings: 0 Critical, 1 Major, 1 Minor · Verdict: fix then ship · Observer: independent subagent, 2026-12-22

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-01 | Major | FR-187 (snowy-settings fallback) vs FR-188, NFR-85 (b), Q-130 | F3, R5 | The fallback ships a rejected snowy setting with its Normal `SettingPalette` and Normal `COLOR` entries under Christmas, where `tagRim` stays on. Three of those colours reach 3:1 with neither the 92% plate nor the rim: #3F7F56 (S3 props, `treeDark`; 2.96 and 2.86), #4F7F3A (S1 props; 2.996 and 2.83), #A65A55 (S5 far; 2.85 and 2.97). FR-188 then requires changing the colour, so the promised Normal form cannot pass NFR-85 (b). | State that a part shipped in Normal form is exempt from NFR-85 (b), or that these three colours are adjusted in the fallback. |
| m-01 | Minor | FR-172 vs §1 "What changes", NG-60, FR-186 | F3, R3 | FR-172 still says adding a theme needs only an entry and its art folder; §1 limits this to existing decorations. FR-172's list of entry fields (id, labels, folder, default) also omits the palettes, colours and switches that FR-186 and §2 put in the entry. | Add the decoration limit to FR-172 and point its field list to FR-186. |

**Fix first:** M-01.

**Open for the owner:** none.

Round 6: M-01 and m-01 to m-04 are fixed; m-05 is fixed in §1 only (see m-01).

Checked against the repository: the frozen draft equals the working file; contrast ratios for the Normal palettes and scenery colours; `scenery-draw.ts`, `scene.ts`, `journey-contrast.test.ts`, `journey-budget.spec.ts`, `audio-budget.spec.ts`; sprite byte totals and headroom counts; `check_sprites.py --totals` on a scratch copy of the normal sets (exit 0); ID numbering follows earlier deltas. Not checked: no app tests or build run; no frame rate or JS size measured.
