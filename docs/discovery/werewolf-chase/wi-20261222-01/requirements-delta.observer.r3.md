**Observer report: requirements-delta.md — FAIL**

**Observer report: requirements-delta.md, Gate 2, round 3 (landscape added)** · 9 findings: 1 Critical, 4 Major, 4 Minor · Verdict: fix then ship · Observer: fresh subagent (Sonnet), 2026-12-22

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| C-01 | Critical | NFR-85; §1 risk; RK-66; A-550; Q-131; contrast scenario | S2, B2 | NFR-85 cannot fail: swept over any background, white on the 92% plate is ≥ 12.0:1, role text 7.18:1, white mark 3.88:1, signal mark 3.23:1. The real risk (plate blends into the night sky, A-550) has no measure; Q-131's fallback never triggers. The header label sits on a solid plate band (`drawScenery` fills 0 to `AREA.y0`), and the test has no header case. | Say the thresholds hold by construction; add a testable criterion for plate against sky, stars, snow; tie the Q-131 fallback to it. |
| M-01 | Major | NFR-83, NFR-84, Kept unchanged; §3 | F3, R4 | `e2e/journey-budget.spec.ts` fails on any image added under `public/` since the merge base (theme sprites trip it) and enforces NFR-65 against WI-20261221-01's base. "For this item only" leaves the bound after merge unclear. | State the test and NFR-42 guard change and which bound and base apply after the item. |
| M-02 | Major | FR-182, FR-186, RK-69, §1 | B2 | Track, lane lines, specks, foreground grass, rail, bushes, flowers are hard-coded `COLOR.*` in `scenery-draw.ts`; only one read of `SCENE` is the setting palettes; the rest are shirts, skin, landmarks, bridge, details, which FR-186 does not route. | State what the theme does to `COLOR.*` scenery entries and non-palette `SCENE` entries; correct RK-69. |
| M-03 | Major | FR-187, FR-181, Q-130, RK-60 | F5, B5 | Late roles have a fallback; a late or rejected landscape has none; unclear whether outfits may ship without it. | Ask Virgo; add a rework rule for a rejected landscape gate. |
| M-04 | Major | §1; NFR-79 | S2 | NFR-02's reference phone has never been measured (A-18, A-161), so "still pass" asserts an unproven pass. | Scope NFR-79 to desktop or mark the phone as measured only if available. |
| m-01 | Minor | NFR-86; scenario | R5 | Under reduced motion the track steps 64 px as the camera moves; "same places 1 s apart" holds only with a still camera; blinking unchecked. | Say "camera still", compare the whole frame. |
| m-02 | Minor | Kept unchanged / §5 | F3 | Version 7 NG-29 excluded "day and night, weather"; night sky and snow reverse it silently. | Mark NG-29 superseded for themes. |
| m-03 | Minor | §1, §8 | B5 | Six questions, limit five. | Make Q-126 an assumption. |
| m-04 | Minor | §11; §7 | R3 | D17/D18 listed twice; A-548 after A-553. | Drop repeats, reorder. |

**Open for the owner:** may outfits ship on 2026-12-24 if the landscape is not approved? What must Virgo see at the gate to accept that tags stay distinct from the night sky?

Not checked: sprite byte counts, headroom scan, non-landscape code claims; no tests run.

## Resolution (author)

| ID | Fixed how |
|---|---|
| C-01 | NFR-85 split: the text thresholds are kept as a regression and stated to hold by construction; the new measure is plate separation ≥ 3:1 (SC 1.4.11) by the plate or its rim against every Christmas scene colour; FR-188 adds a light rim under Christmas where the plate alone fails; Q-131's fallback now names this rule; header label removed (solid plate band, noted in §3) |
| M-01 | NFR-84 names the `journey-budget.spec.ts` change (sprite sets under `public/art/themes/<theme>/<id>/` exempt from the image guard); NFR-83 records a new base for this item and says the next item measures against this item's merge commit |
| M-02 | FR-186 routes the scenery entries of `COLOR` (sky to flower, road, lane line, speck, fence, field) through the theme entry; mark colours and the non-palette `SCENE` entries stay (A-554); §3 and RK-69 corrected |
| M-03 | Q-130 now asks whether outfits and landscape may ship apart and a landscape part may be switched off; FR-187 gains the rework rule (redraw once, then switched off in the Christmas entry) |
| M-04 | NFR-79 binds the desktop figure; the phone figure applies only when a reference phone is available, as Task 6.a states |
| m-01 | NFR-86 and its scenario say "camera still" and compare the whole frame |
| m-02 | NG-29 marked superseded for themes in "Kept unchanged" |
| m-03 | Q-126 became A-555; five questions remain |
| m-04 | §11 repeats dropped; §7 reordered |
