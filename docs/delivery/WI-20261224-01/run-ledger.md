# Run ledger: WI-20261224-01

**Run:** RUN-WI-20261224-01-20261226T1229
**Work item:** WI-20261224-01
**Brief:** SB-WI-20261224-01-v1
**Not applicable lanes:** DB,WF,BE,MO
**Reviewers:** engineering:code-review, ui-ux-designer-agent
**Contract:** ICD-SSA-DO v1.8
**Size:** full
**Started:** 2026-12-26T12:29Z

| Time (UTC) | Run | Step | Attempt | Verdict | S1/S2 open | Artifacts | Note |
|---|---|---|---|---|---|---|---|
| 2026-12-26T12:29Z | RUN-WI-20261224-01-20261226T1229 | G0 | 1 | PASS | 0 | SB-WI-20261224-01-v1 | intake accepted |
| 2026-12-26T13:09Z | RUN-WI-20261224-01-20261226T1229 | Ruling | - | - | - | - | The Cancelled button keeps the Tết wording (NG-111 yields) / why: design spec and the board Virgo saw show it; it shares its text with the Podium's button / cost if wrong: one condition in stringsFor |
| 2026-12-26T14:01Z | RUN-WI-20261224-01-20261226T1229 | Ruling | - | - | - | - | Flash scan of a whole moving race is judged against the same race without the suite: no window over the limit that was not over it before; everything else (sky band, held camera, Podium, Results, Rules, Cancelled) must be 0 / why: the scan counts moving legs and stripes: at e941b53a 356 to 374 of 450 windows are already over in a 200-runner race, Normal had 142 in its first 10 s / cost if wrong: a new flash inside a window below the sky that is already over the limit would not be seen; shown to Virgo at the gate |
| 2026-12-26T16:34Z | RUN-WI-20261224-01-20261226T1229 | Ruling | - | - | - | - | Lanes ran as direct agents with written reports, not ledger envelopes; gates G2 to G4 are not claimed by the scripts / why: speed; every report was checked by the lead, code and design were reviewed separately / cost if wrong: the ledger's gate view stays open; the evidence is in delivery-report.md, perf/, records/ and review/ |
