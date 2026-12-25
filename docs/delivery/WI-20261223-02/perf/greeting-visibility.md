# Greeting visibility under New Year (WI-20261223-02 AC-FE-13, NFR-96)

Written by `e2e/theme-newyear.spec.ts` (`visibility`) at commit `4dbbd3d7`: harness `arena.html?n=200&clock=60&lang=en&theme=newyear&seed=<1..3>` (the placed art (`public/art/themes/newyear/bg`, settings s1, and `anim`)) at 1920 x 1080, Playwright's paused clock stepped 100 ms per sample through RACING (A-612), version 13's greeting trace. "Clear" counts samples where the chip's board is fully on the stage and its box meets no HTML panel; "shown" counts those where the chip was shown. The last column counts samples with a shown chip over a tag, marker or arch chip, the ranked list or the lead banner, read from the DOM.

| Seed | Chip | RACING samples | Clear | Shown | Shown / clear | Shown over an obstacle (seed) |
|---|---|---|---|---|---|---|
| 1 | b25 | 575 | 60 | 60 | 100.0% | 0 |
| 1 | b75 | 575 | 60 | 60 | 100.0% | 0 |
| 1 | finish | 575 | 70 | 70 | 100.0% | 0 |
| 2 | b25 | 577 | 62 | 62 | 100.0% | 0 |
| 2 | b75 | 577 | 62 | 62 | 100.0% | 0 |
| 2 | finish | 577 | 67 | 67 | 100.0% | 0 |
| 3 | b25 | 572 | 58 | 58 | 100.0% | 0 |
| 3 | b75 | 572 | 59 | 59 | 100.0% | 0 |
| 3 | finish | 572 | 64 | 64 | 100.0% | 0 |

Total samples with a chip shown over an obstacle: 0. Every chip had clear samples in every seed (the case fails otherwise).
