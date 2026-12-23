Evidence pack: WI-20261222-01 (SB-WI-20261222-01-v2) · tier trunk · no flag (the repository has no flag client, and the theme list is itself the switch Virgo asked for: the host picks Normal on Setup, at once, no deploy. Normal runs through the new code, so a defect there needs the revert below) · head 9d57037
Acceptance criteria: 35/43 met · test cases: 18/18 pass
FE: PASS (attempt 6) · tasks proven 25/25 · test seen failing first: yes · 2 screenshot/log artifact(s): `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261222-01-20261222T1640/evidence/fe/landscape-gate/christmas-{s1,s2,s3,bridge,s4,s5,finish}[-reduced].png` (14), `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261222-01-20261222T1640/evidence/fe/setup-theme-success-vi.png`, `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261222-01-20261222T1640/evidence/fe/setup-theme-success-en.png`, `/var/folders/qm/70rq53357tdfqpqsnq5ldfhm0000gp/T/delivery-inbox/RUN-WI-20261222-01-20261222T1640/evidence/fe/theme-art-normal-after-pick.png`
RV[engineering:code-review]: PASS (attempt 1) · tried to break it 29 way(s) · open S1/S2 0, S3/S4 5
RV[nextjs-reviewer-agent]: PASS (attempt 2) · tried to break it 24 way(s) · open S1/S2 0, S3/S4 5
QA: PASS · docs/delivery/WI-20261222-01/qa/run-report/rerun-9d57037.txt
DC: PASS
Read these yourself before approving (trunk):
  `e2e/journey-budget.spec.ts` (+23 −12)
  `src/app/options.ts` (+10 −2)
  `src/app/shell.ts` (+25 −2)
  `src/arena/arena.ts` (+18 −8)
  `src/arena/assets.ts` (+78 −9)
  `src/arena/scenery-draw.ts` (+81 −25)
  `src/styles/themes.ts` (+81 −0)
After the merge: launch checklist (10 checks), `run_ledger.py launch docs/delivery/WI-20261222-01`
