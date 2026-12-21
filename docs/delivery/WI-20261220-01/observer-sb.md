# Observer report: SB-WI-20261220-01-v1 (with ADR-009), Gate 2, round 1

**Observer:** a fresh subagent given only `observer_brief.py` output (sources: requirements delta, RR-WI-20261220-01-r1, ADR-009) · **Date:** 2026-12-20 · **Verdict:** fix then ship · 9 findings: 0 Critical, 5 Major, 4 Minor

| ID | Severity | Location | Problem | Resolution in the Brief |
|---|---|---|---|---|
| M-01 | Major | AC-FE-03 c, Q-05, DBML | North Pole GP's loop points and approval note seemed to change | fixed: AC-FE-03 c states 0/0 and −8 dB are its values today (`tunes.ts` at 3ba45ba); the note goes under R-024's approved clause (2) |
| M-02 | Major | AC-FE-01 d, DRV-03, TC-01 | the NFC stop rule (A-479) built in unconditionally | fixed: AC-FE-01 d and DRV-03 apply it only if Virgo confirms A-479 |
| M-03 | Major | 12,861 B, 1920×1080, seed 4602, 100 ms, 110 s, "a few minutes" | figures without a cited basis | fixed: each now cites the existing spec or WI-20261216-01 Brief it comes from |
| M-04 | Major | FAQ Q-08, Q-12 | repository claims without the check shown | fixed: Q-08 names the commands run; Q-12 marked judgment, confirmed by the lane in T-FE-02 |
| M-05 | Major | AC-FE-01, AC-FE-05 | no case for North Pole GP absent, no extra files, or an undecodable file | fixed: AC-FE-01 e and AC-FE-05 c2 added |
| m-01 | Minor | §3, FAQ | repetition | partly fixed: Q-01 and Q-03 now point back; the Y-statement stays in §3 and ADR-009 as the contract asks |
| m-02 | Minor | AC-FE-06 b | a subfolder `.mp3` would fail the check | fixed: scoped to files directly in `dist/music/` |
| m-03 | Minor | §2, T-FE-02, R-024 timing | "moved" vs copied; interim R-024 gap | fixed: §2 says copied, root copies removed after merge; the Tasks note orders T-DC-02 before the merge |
| m-04 | Minor | tier line, "reserved names", figure title, T-FE-02 command, `test-results/` | readability and a command that cannot fail | fixed: tier line shortened, reserved names defined in AC-FE-01 d, figure retitled, T-FE-02 compares the count to 3, AC-FE-02 creates `test-results/` |

**Rounds run:** Gate 1 as a self-review only; Gate 2 one round. No second round was run on the fixed draft.
