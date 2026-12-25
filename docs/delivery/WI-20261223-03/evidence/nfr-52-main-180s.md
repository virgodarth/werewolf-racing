# Name tags at 180 s on main (NFR-52)

The lane's seeded check from `e2e/journey-tags.spec.ts` (branch commit c6e11624), run on main's game code at 0bb89f6a in a temporary worktree, 2026-12-25, 1 worker, load average 10 to 20. Result: 3 passed, 3 failed. The branch at ef579f32 gave 86.9%, 85.6%, 91.5% (leader) and 80.0%, 80.5%, 80.1% (found).

```text
seed 1 leader: tagCollisionFrames 0 keyTagMissingFrames 0 visibleTagsMean 18.94121134275269 (Task 6.a 21.8, 86.9%) visibleTagsMax 25 roleLineShare 0.332 followedXShare 1 longestPanMs 384.69999998807907 racingFrames 10121
seed 2 leader: tagCollisionFrames 0 keyTagMissingFrames 0 visibleTagsMean 18.490331491712706 (Task 6.a 21.6, 85.6%) visibleTagsMax 27 roleLineShare 0.315 followedXShare 1 longestPanMs 384.9000000357628 racingFrames 10136
seed 3 leader: tagCollisionFrames 0 keyTagMissingFrames 0 visibleTagsMean 19.111617312072894 (Task 6.a 20.9, 91.4%) visibleTagsMax 26 roleLineShare 0.306 followedXShare 1 longestPanMs 383.80000001192093 racingFrames 10097
seed 1 found: tagCollisionFrames 0 keyTagMissingFrames 0 visibleTagsMean 19.682343641932615 (Task 6.a 24.6, 80.0%) visibleTagsMax 26 roleLineShare 0.369 followedXShare 1 longestPanMs 381.60000002384186 racingFrames 10121
seed 2 found: tagCollisionFrames 0 keyTagMissingFrames 0 visibleTagsMean 18.81945540647198 (Task 6.a 23.4, 80.4%) visibleTagsMax 26 roleLineShare 0.352 followedXShare 1 longestPanMs 382 racingFrames 10136
seed 3 found: tagCollisionFrames 0 keyTagMissingFrames 0 visibleTagsMean 19.316034465682876 (Task 6.a 24.1, 80.1%) visibleTagsMax 27 roleLineShare 0.349 followedXShare 1 longestPanMs 382.0999999642372 racingFrames 10097
  3 failed
  3 passed (17.4m)
```
