**Observer report: solution-brief.md (SB-WI-20261204-05-v3), Gate 2** · 9 findings: 0 Critical, 3 Major, 6 Minor · Verdict: fix then ship

(Round 1. Written to file by the orchestrator, verbatim from the observer's returned report; the observer's tools were read-only.)

Verified against `main` at `c5d02c5`: ~45 references hold (shell.ts lines 52, 92, 101, 132, 139, 165, 242, 247-281, 251, 294, 319, 358; toggles.ts:27-31; flow.ts:5-19; arena.ts:316; seam.test.ts:5; countdown.ts:8; rules.ts:42; game.ts:232/244; harness.ts:228; playwright.config.ts:23; cancelled.ts/results.ts/screens/arena.ts anchors). No phone-half leakage found in kept ACs, tasks or tests. Task order passes (Playwright `webServer` builds `dist/` first).

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| OB-01 | Major | AC-FE-06 (c); T-FE-03, T-FE-07 | T2 | `audio.html` is a second build input importing `synth.ts`, and the app loads the audio module dynamically. Rolldown may split `synth.ts` into a chunk shared by both, so "its chunk" in the manifest can be smaller than the real audio payload; the ≤ 30 KB check could pass while the real audio code is over budget. | Say which manifest entry is measured: sum the dynamic-import chunk and its static imports, or keep `synth.ts` out of the shared chunk. |
| OB-02 | Major | §12 "Decisions for v3", item 1; §1 "Decisions for Virgo" | F5 | Decision 1 "accept v3 as audio only" is the G0 acceptance itself; the split is already Virgo's word "Audio now, phones later" in the settled table. It reads as an open question when it is not one. | Fold it into G0 acceptance, or label it as that. |
| OB-03 | Major | §1 "Changes in version 3" | F1, R1 | The first screen holds a long list of parked ID ranges; it is mostly "what we are not doing", and the same list repeats in §12. | One sentence on the first screen; point to §12 for the ID list. |
| OB-04 | Minor | §1 "Decisions for Virgo" | R1 | Decision 2 is nested under "Blocking:", but §12 marks it non-blocking. | Mark decision 2 non-blocking in §1. |
| OB-05 | Minor | §5 FE lane scope vs T-FE-05 | T2 | T-FE-05 edits `src/app/shell.test.ts`, not listed in the FE lane scope; T-FE-04 says the sound-toggle cases in `e2e/app-setup.spec.ts` and `e2e/app-qa.spec.ts` must still pass and does not list them. | Add `shell.test.ts` to the lane scope. |
| OB-06 | Minor | T-FE-04 vs T-FE-05 | task order | `createToggles(lang, onLang, onSound)` changes in T-FE-04, but its only caller (`shell.ts:294`) changes in T-FE-05; unless `onSound` is optional, typecheck and build fail between the two. | Make `onSound` optional in T-FE-04, or move the call-site edit into T-FE-04. |
| OB-07 | Minor | A-364 line references | R4 | `screens/arena.ts:55` for `finished-count` is line 57; `strings.ts:68` follows a `src/arena/strings.ts` cite but is `src/app/strings.ts:68`. | Correct the line; name the `src/app/` path. |
| OB-08 | Minor | §10 risk row 4 | R4 | `stop-dialog.ts:53` has no path. | Use `src/app/screens/stop-dialog.ts`. |
| OB-09 | Minor | T-FE-06 | T2 | No task names who publishes `window.__audioLog` and `window.__audioState`. | Name T-FE-04 as publisher and list both globals there. |

**Fix first:** OB-01, the only finding that can make an AC pass while its requirement is missed. OB-02 and OB-03 fix the first screen.

**Open for the owner:**
- Virgo: the "Audio now, phones later" quote reaches the Brief through the parent session; confirm wording and date on acceptance.
- Virgo: iOS silent-switch behaviour stays unverified (RK-15, A-238) and the event laptop is the only supported host until phones return; confirm acceptable for launch.
- Brief author, A-362: confirm `skipToResults` returns events if and only if the skip happened.
