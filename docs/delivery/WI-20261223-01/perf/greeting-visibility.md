# Greeting visibility (WI-20261223-01 AC-FE-14 b, NFR-96)

Harness `arena.html?n=200&clock=60&lang=en&theme=christmas&seed=<1..3>` at 1920 x 1080, Playwright's paused clock stepped 100 ms per sample through RACING (A-612). "Clear" counts samples where the chip's board is fully on the stage and its box meets no HTML panel; "shown" counts those where the chip was shown. The last column counts samples with a shown chip over a tag, marker or arch chip, the ranked list or the lead banner, read from the DOM independently of the overlay's own rule (runner figure boxes are covered by `src/arena/overlay-greeting.test.ts`).

| Seed | Chip | RACING samples | Clear | Shown | Shown / clear | Shown over an obstacle (seed) |
|---|---|---|---|---|---|---|
| 1 | b25 | 575 | 9 | 9 | 100.0% | 0 |
| 1 | b75 | 575 | 12 | 12 | 100.0% | 0 |
| 1 | finish | 575 | 46 | 46 | 100.0% | 0 |
| 2 | b25 | 577 | 10 | 10 | 100.0% | 0 |
| 2 | b75 | 577 | 14 | 14 | 100.0% | 0 |
| 2 | finish | 577 | 46 | 46 | 100.0% | 0 |
| 3 | b25 | 572 | 19 | 19 | 100.0% | 0 |
| 3 | b75 | 572 | 13 | 13 | 100.0% | 0 |
| 3 | finish | 572 | 45 | 45 | 100.0% | 0 |

Total samples with a chip shown over an obstacle: 0. A chip whose board was never clear in a seed counts as 100%.
