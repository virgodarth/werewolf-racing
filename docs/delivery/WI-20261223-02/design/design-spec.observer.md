**Observer report: design-spec.md — PASS**

Round 2 · Open: 0 Critical, 0 Major, 2 Minor · Verdict: ship

| ID | Severity | Location | Problem | Fix | Status |
|---|---|---|---|---|---|
| H-01 | Major | Dev-only plate stand-in, A-790, board `PS`, `farMid()` | Stand-in contradicted FR-300 (0.397 tiled, not stage width and cropped). | Follow FR-300. | Fixed, confirmed. 0.7656, cropped at the top, fence on 181.3, plate rows from about 161 visible; spec, A-790, trade-off, board and shots agree. |
| H-02 | Major | Pack spread and tags | FR-301's hide-at-once exception was missing. | Add it. | Fixed, confirmed. |
| H-03 | Minor | Arena states, loading | Vertical scaling of the fallback not stated. | State it. | Fixed, confirmed. 48 to 181.3. |
| H-04 | Minor | Fence note | The 65 against 64 px open question was not listed. | List it. | Fixed, confirmed. OQ-1 under "Open questions". |
| H-05 | Minor | Screens and states; board chips | Track-banner and arch greetings omitted or misplaced. | List, place, hide rule. | Fixed, confirmed. Listed; arch chip at y 86.7 directly below FINISH in the shots. |
| H-06 | Minor | Finish shots | Bursts broke the 336 px cell grid. | Draw on the grid. | Fixed, confirmed. Cells from x 150; 2 bursts show (150, 822), as the filter and text say. |
| H-07 | Minor | Cut steps | Approval for steps 1 to 3 unstated. | State it. | Fixed, confirmed. |
| H-08 | Minor | UI shots | Banner slide -12 px against -8 px. | Use -8 px. | Fixed, confirmed. |
| H-09 | Minor | Crowd spacing | Could exceed the 24-group cap and overlap. | Widen. | Fixed, confirmed. 56 to 72 px, at most 23. |
| H-10 | Minor | Panel corners | Overlapped the top bar and the VI banner. | Limit vertical overhang. | Fixed, confirmed. 14 px sideways, 4 px vertical; no overlap in the shots. |
| H-11 | Minor | Kit | At-least-one-kit-part rule missing. | Add it. | Fixed, confirmed. |
| H-12 | Minor | Dev-only plate stand-in, first bullet | The plate is "drawn once at the stage width" and also "scrolls with the mid layer". One scrolled copy leaves part of the band empty; the board tiles it every 1280 px. | Say it repeats every 1,280 px as it scrolls (dev only). | Open |
| H-13 | Minor | Design record "Floor"; fence note | The record still gives only 98.1% for the tag-band share; the dusk finish is now 97.77%. The fence note says OQ-1 is "under Assumptions", but it is under "Open questions". | Give 98.06 / 97.77 and fix the pointer. | Open |

Passed: H-01 to H-11 confirmed against the spec, the board code, `tools/shoot-v21-output.txt` and the re-shot S1 EN, finish dusk EN and VI, finish still EN and UI states VI; six H2 headings in order; panel, banner and Top 10 boxes match the output; tag share 98.06 and 97.77 in Accessibility matches the output; stand-in label exact in EN and VI; no role called official; no YAML. Not opened this round: the S1 VI and UI states EN shots; the board and shoot script were not re-run.

Designer note, 2026-12-24: H-12 and H-13 fixed after round 2 (stand-in repeats every 1,280 px; record figures 98.06% and 97.77%; OQ-1 under Open questions). Not re-reviewed: the review budget is spent.
