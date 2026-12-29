**Observer report: requirements-delta (WI-20261223-03), Gate 2, round 6 (P2 fold-in only)** · 2 findings: 0 Critical, 1 Major, 1 Minor · Verdict: fix then ship

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| R6-01 | Major | §4 FR-250, NFR-120; §6 Gherkin "The 30 s camera waits"; Tasks 13.a, 13.b; RK-102 | Testability | No listed check runs the shipped FR-250 rule, which belongs at `src/arena/arena.ts:432`. The NFR-120 Vitest runs `viewTarget`, `CameraView` and `TrackScroll` and applies the rule itself, so it passes even if `arena.ts` still tightens on the flow alone. The Gherkin scenario is assigned to no task or test. The browser harness has no shell: its flow leaves `Ready` only through `__arenaTest.setFlow` (`harness.ts:203`). So the 30 s harness speed check never tightens unless the script calls `setFlow('FinalStretch')` at the time trigger, and the harness never shows the "Nước rút" panel (`app/screens/arena.ts:67,134`) that RK-102 expects in the 30 s capture | Put the rule in one exported function used by `arena.ts` and the NFR-120 Vitest (or name an arena-level test: flow FinalStretch, leader below and above 85%, assert the span). Assign the Gherkin scenario to it. Say the RK-102 capture is taken in the app, not the harness |
| R6-02 | Minor | §9 RK-102, Mitigation | S2, unsupported claim | "Accepted by Q-173's answer": the Q-173 question in §8 and the recorded answer ("Gate the last 15% instead") do not mention the panel showing before the camera tightens | State it as a consequence of FR-250, to be shown to Virgo at the gate |

Checked and holding:
- FR-250 matches the code. `arena.ts:432` is the only caller that passes `finalStretch: true`-capable input to `viewTarget`; line 431 passes `false`. The trigger (`flow.ts:63`, `shell.ts:143`), panel, hidden clock, banner and audio cue set hang off the flow as described and need no change. The rule needs no latch, since the leader's position does not go back.
- A-690: over seeds 1 to 200 for 8, 10 and 200 runners, the time trigger never fires below 85% at 90, 120, 180, 300 or 600 s (lowest 0.857 at 90 s), so the 180 s hashes are unaffected.
- `s7.mjs` and `s6.mjs` reproduce the figures in §1, A-681 and Q-173 for the gun-to-85% window.
- `e2e/journey-chrome.spec.ts:200` calls `setFlow('FinalStretch')` and will tighten later under FR-250; its assertions are text fit and font size, not span.
- Version 13's arena worktree diff does not touch `viewTarget` or the FinalStretch input.

**Fix first:** R6-01.
**Open for the owner:** none.

VERDICT FAIL Critical=0 Major=1
