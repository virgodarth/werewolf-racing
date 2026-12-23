# Test execution report — WI-20261222-01 QA (non-browser and lane cases)

**Environment**: feat/WI-20261222-01-int @ 3142dbc, macOS M4 Pro, Chrome · **Date**: 2026-12-23 · **Executed by**: Claude (QA lane)

## Summary

| Total | Pass | Fail | Blocked | Not run | Pass rate (executed) |
|---|---|---|---|---|---|
| 11 | 11 | 0 | 0 | 0 | 100% |

## Results

| ID | Title | Priority | Verdict | Defects |
|---|---|---|---|---|
| TC-03 | Normal draws exactly as before (AC-FE-04, AC-FE-09) | high | ✅ Pass |  |
| TC-04 | Christmas landscape and part fallback (AC-FE-05, 06, 14, 15, 26) | high | ✅ Pass |  |
| TC-05 | Snow: lane unit part (AC-FE-07) | high | ✅ Pass |  |
| TC-06 | Tag rim: contrast and canvas rims (AC-FE-08 b, canvas a) | high | ✅ Pass |  |
| TC-07 | Fairness seam (AC-FE-11 b) | high | ✅ Pass |  |
| TC-08 | Frame rate under Christmas, reference M4 Pro (AC-FE-13) | high | ✅ Pass |  |
| TC-09 | Only gated sets ship; normal sets untouched (AC-FE-24, AC-FE-25) | high | ✅ Pass |  |
| TC-10 | Art tools and shipped sets (AC-FE-20 to 24) | high | ✅ Pass |  |
| TC-11 | Whole suite and documents (AC-FE-16, AC-DC-01, AC-DC-02) | high | ✅ Pass |  |
| TC-Q03u | Options lock (unit part of TC-Q03) | high | ✅ Pass |  |
| TC-Q17 | Exactly one default (unit, AC-FE-01 a) | high | ✅ Pass |  |

## Passed cases — evidence

- TC-03 Normal draws exactly as before (AC-FE-04, AC-FE-09) — `docs/delivery/WI-20261222-01/qa/run-report/lane.txt`, `docs/delivery/WI-20261222-01/qa/run-report/lane.txt`, `docs/delivery/WI-20261222-01/qa/run-report/run-report.md`
- TC-04 Christmas landscape and part fallback (AC-FE-05, 06, 14, 15, 26) — `docs/delivery/WI-20261222-01/qa/run-report/lane.txt`, `docs/delivery/WI-20261222-01/qa/run-report/run-report.md`
- TC-05 Snow: lane unit part (AC-FE-07) — `docs/delivery/WI-20261222-01/qa/run-report/lane.txt`
- TC-06 Tag rim: contrast and canvas rims (AC-FE-08 b, canvas a) — `docs/delivery/WI-20261222-01/qa/run-report/lane.txt`
- TC-07 Fairness seam (AC-FE-11 b) — `docs/delivery/WI-20261222-01/qa/run-report/lane.txt`
- TC-08 Frame rate under Christmas, reference M4 Pro (AC-FE-13) — `docs/delivery/WI-20261222-01/qa/frame-rate-christmas-qa.md`
- TC-09 Only gated sets ship; normal sets untouched (AC-FE-24, AC-FE-25) — `docs/delivery/WI-20261222-01/qa/run-report/art.txt`, `docs/delivery/WI-20261222-01/qa/run-report/art.txt`, `art/themes/christmas/gates.md`, `docs/delivery/WI-20261222-01/landscape-gate.md`
- TC-10 Art tools and shipped sets (AC-FE-20 to 24) — `docs/delivery/WI-20261222-01/qa/run-report/art.txt`, `docs/delivery/WI-20261222-01/qa/run-report/art.txt`, `docs/delivery/WI-20261222-01/qa/run-report/staging.txt`, `art/themes/christmas/gates.md`, `docs/delivery/WI-20261222-01/qa/run-report/art.txt`
- TC-11 Whole suite and documents (AC-FE-16, AC-DC-01, AC-DC-02) — `docs/delivery/WI-20261222-01/qa/run-report/art.txt`, `docs/delivery/WI-20261222-01/qa/run-report/run-report.md`, `docs/delivery/WI-20261222-01/qa/run-report/junit.xml`
- TC-Q03u Options lock (unit part of TC-Q03) — `docs/delivery/WI-20261222-01/qa/run-report/lane.txt`
- TC-Q17 Exactly one default (unit, AC-FE-01 a) — `docs/delivery/WI-20261222-01/qa/run-report/lane.txt`
