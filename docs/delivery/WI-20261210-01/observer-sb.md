**Observer report: solution-brief.md (SB-WI-20261210-01-v1), with readiness-review-r1.md and ADR-005, Gate 2, round 2** · 6 findings: 0 Critical, 0 Major, 6 Minor · Verdict: ship

Round-1 findings confirmed fixed: M-01 (targets and six G0 questions now in the header), M-02 (kill switch and exposure order in the header), M-03 (Decision split into short sentences), M-04 (A-200 keeps Virgo's "about 1%", passes at ≤ 1.1%, and offers 2% only as a gate decision; readiness CH-05 and its rewrite text agree), M-05 (no number triggers the drawn-figures decision), M-06 (reversal of the package's order stated in the header, A-191 and G0 question 6), M-07 (AC-FE-02 (g) and Q-22 now say lane order only indexes a uniform draw, proved by the per-lane chi-square), M-08 (R-12 raised to "medium until Task 6.b", re-implementation caveat stated; but see m-10). Minors m-01, m-04, m-05, m-07, m-08, m-09 are fixed. Nothing the fixes broke: header numbering of questions matches §12, readiness and ADR-005 carry no stale 2% or "first" wording.

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| m-10 | Minor | §10 risk row "Pacing misses NFR-13 for 1 to 7 runners (R-12)" | S2 | The new gloss "its full range over 10,000 races" and "consistent with that range" is not in the package's R-12, which says only "about ±10% in WI-01's runs". A 5th to 95th percentile of ±3.7% is not a full range, so "consistent" is unproven | Quote R-12 as written and drop "full range over 10,000 races" and "consistent" |
| m-11 | Minor | §1 "Questions for Virgo" item 4 and §12 question 4 vs §12 A-200 (i) | O4 | The widening of the P3 exception (leader–followed pair also exempt from the 20% / 95% test) is stated plainly in A-200 (i), with its reason, but Virgo accepts "A-200's overlap figure" in the question, which names only the 1% figure | Add "and the 20% exemption for the leader–followed pair (design: over 20% in up to 1.1% of frames)" to question 4 |
| m-02 | Minor | §12 FAQ Q-21 to Q-23 vs package Q-21 to Q-25 | R2 | Still unrenamed (round 1, not applied); Key admits the clash | Number FAQ rows FQ-nn |
| m-03 | Minor | §5 AC-FE-01 (a) to (i), AC-FE-08 (a) to (g), AC-FE-26 | R5 | Still 5 to 9 clauses per cell with one proving command (not applied) | Optional: name a test per clause |
| m-06 | Minor | AC-FE-08 (d) and A-199 vs TC-03 example k = 2 | F5 | Still no random-fill statistic for two crossings, place 3 from six (not applied; NFR-24 names only two populations) | Optional: add the population or note it for the owner |
| m-12 | Minor | §1 Header | R1 | The header grew to about 14 bold paragraphs before the metadata; each earns its place but a skim now takes a full screen | Optional: put the metadata block (Brief, Work item, Type, Version) first and the six questions last |

**Fix first:** m-11, one sentence in question 4, so Virgo's G0 acceptance covers the widening explicitly.
**Open for the owner:**
- Virgo: keep "about 1%" (pass at ≤ 1.1%) and the 20% exemption for the leader–followed pair, or name other figures at the Task 6.a gate.
- Virgo: Task 6.b before Task 6.a, reversing the package's order (G0 question 6).
- Strategist: the source of "full range over 10,000 races" for R-12, if it exists outside the package (m-10).
