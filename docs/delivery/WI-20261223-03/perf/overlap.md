# NFR-19 figure overlap at 30 s and 60 s (WI-20261223-03 AC-FE-10, NFR-125; reported, not gated)

Takeaway: the wider view draws 199.9 to 200.0 of the 200 runners on average, against 79.3 to 198.9 before this item. Some pair of figures overlaps by more than half in every racing frame of every run, against 93.4 to 100.0% of racing frames before. Overlap is reported, not gated; name tags are gated by NFR-45 and NFR-46 (the tags tests).

Measured by `e2e/same-speed.spec.ts` (overlap) on 2026-12-25 at 1920x1080, on the harness with 200 runners, with the seeds race-layout.spec.ts uses (101, 202, 303), leader followed and find=5 (the runner ranked 5th, 2 s after GO, followed). "base" is overlap-60.json, measured at 60 s on the build of commit 8f6256a, the merge base before this item's code. (The branch was later moved onto 0bb89f6; these base figures were not taken again.)

| Column | Meaning |
|---|---|
| over20 | share of racing frames in which some pair of drawn figures overlaps by more than 20% of a figure (any pair except the leader with the followed runner) |
| over50 | the same share for overlap above 50% (the spec prints it as a frame count, over50OtherFrames; here divided by that run's racing frames) |
| leader–followed 50 | with another runner followed: share of frames in which the leader's and the followed runner's figures overlap by more than 50% |
| drawn | mean number of figures drawn per racing frame |
| frames | racing frames in the run (about 60 per second of racing) |

| Clock | Seed | Follow | over20 | base | over50 | base | leader–followed 50 | base | drawn | base | frames | base frames |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 30 s | 101 | leader | 1.000 | 1.000 | 1.000 | 0.974 | 0.000 | 0.000 | 200.0 | 92.7 | 1777 | 3460 |
| 30 s | 202 | leader | 1.000 | 0.994 | 1.000 | 0.934 | 0.000 | 0.000 | 200.0 | 79.3 | 1761 | 3489 |
| 30 s | 303 | leader | 1.000 | 1.000 | 1.000 | 0.998 | 0.000 | 0.000 | 200.0 | 96.3 | 1756 | 3481 |
| 30 s | 101 | find=5 | 1.000 | 1.000 | 1.000 | 1.000 | 0.091 | 0.056 | 200.0 | 189.1 | 1777 | 3460 |
| 30 s | 202 | find=5 | 1.000 | 1.000 | 1.000 | 1.000 | 0.000 | 0.000 | 200.0 | 198.9 | 1761 | 3489 |
| 30 s | 303 | find=5 | 1.000 | 1.000 | 1.000 | 1.000 | 0.009 | 0.000 | 200.0 | 190.5 | 1756 | 3481 |
| 60 s | 101 | leader | 1.000 | 1.000 | 1.000 | 0.974 | 0.000 | 0.000 | 200.0 | 92.7 | 3460 | 3460 |
| 60 s | 202 | leader | 1.000 | 0.994 | 1.000 | 0.934 | 0.000 | 0.000 | 199.9 | 79.3 | 3489 | 3489 |
| 60 s | 303 | leader | 1.000 | 1.000 | 1.000 | 0.998 | 0.000 | 0.000 | 199.9 | 96.3 | 3481 | 3481 |
| 60 s | 101 | find=5 | 1.000 | 1.000 | 1.000 | 1.000 | 0.055 | 0.056 | 200.0 | 189.1 | 3460 | 3460 |
| 60 s | 202 | find=5 | 1.000 | 1.000 | 1.000 | 1.000 | 0.000 | 0.000 | 200.0 | 198.9 | 3489 | 3489 |
| 60 s | 303 | find=5 | 1.000 | 1.000 | 1.000 | 1.000 | 0.003 | 0.000 | 200.0 | 190.5 | 3481 | 3481 |
