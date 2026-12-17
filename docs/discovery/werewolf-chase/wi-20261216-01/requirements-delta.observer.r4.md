**Observer report: requirements-delta.md (WI-20261216-01, race music picker), Gate 2, round 4** · 4 findings: 0 Critical, 1 Major, 3 Minor · Verdict: fix then ship

Round 3 check: m-01 (NFR-52 now links the readiness review once), m-02 (the buffer-timing rule is inside FR-123 and mapped in § 9) and m-03 (§ 9 marks NFR-50, NFR-52 and NFR-56 "none: checked in tests", FR-126 now precedes FR-127) are fixed. The four findings below are new, from the changed rows.

| ID | Severity | Location | Check | Problem | Fix |
|---|---|---|---|---|---|
| M-01 | Major | § 5 A-403 ("8 to 16 bars and at most 20 s, at a fixed tempo between 110 and 160 bpm") | R4 | The three limits cannot all hold in 4/4. 16 bars take 35 s at 110 bpm and 24 s at 160 bpm; 20 s allows about 9 bars at 110 bpm and 13 at 160. The 16-bar end of the range is unreachable. A build lane cannot tell which limit wins | Make the limits agree: state the bar range per tempo, or drop the bar range and keep the 20 s cap |
| m-02 | Minor | § 7 RK-31 ("so a 32-bar tune does not finish once"); § 1 "Biggest risk" | F3, R4 | A-403 now caps every tune at 8 to 16 bars and 20 s, so no 32-bar tune exists. The risk still describes the old tune length. § 1 says "a long tune" without a length | Restate the risk with the cap: a tune of up to 20 s may not finish once in the 17 s on the 30 s preset |
| m-03 | Minor | § 1 "Virgo decides" ("Q-63, whether to keep 'We Wish You a Merry Christmas'") | F3, R3 | Q-63 now covers two melodies (the carol and the modern Jingle Bells chorus). § 1 still names one | Say "Q-63, the two melodies with no print before 1931" |
| m-04 | Minor | § 6 Q-63 recommended answer ("Both melodies are traditional"); § 3.1 `jingle-bells` row; § 5 A-403, A-404; § 3.2 NFR-52 | S2, F3 | Two gaps. (a) Calling the modern Jingle Bells chorus "traditional" is not supported: § 3.1 credits the song to Pierpont (1857) and says only that the chorus changed and was in use by 1898. (b) A-403 loops one section per tune, but nothing says which section `jingle-bells` loops. NFR-52 tests only the verse, while Q-63 asks Virgo to approve the chorus. If the verse loops, Q-63 part 2 has no effect; if the chorus loops, NFR-52 tests a part that is not played | Replace "traditional" with what the sources show. Name the section `jingle-bells` loops, and align NFR-52 and Q-63 to it |

**Fix first:** M-01. A-403's bar, length and tempo limits contradict each other, and the build lane sizes the tunes and the 4 MB buffer cap from them.
**Open for the owner:**
- Virgo: Q-63, keep both no-print melodies. The answer depends on which Jingle Bells section the track loops (m-04).
- Virgo: Q-60 (default track), Q-61 (the list, two classical themes beyond the carols), Q-62 (Vietnamese names).
- Virgo or the design lane: Q-64, skipping the design step.
- Build lane: A-403's 4 MB buffer cap holds for mono at 20 s (about 3.5 to 3.8 MB) but not for stereo. The channel count is not stated.
