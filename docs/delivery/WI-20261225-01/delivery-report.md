# Delivery report: WI-20261225-01, full Tết outfits

**All 195 characters have an approved Tết outfit, live since 26 December 2026.** Merged as `399b8c46`; Virgo: "Release now"; pushed at 16:58, and Vercel reported the deployment complete at 16:59. The merge and release rest on Virgo's words, not on passed gates: G2, G3 and G4 are not claimed. The launch is not closed (G5).

**Checked on https://werewolf-racing.vercel.app:** one 30 s race with 200 names per theme (New Year pinned to 27 December, Christmas to 26 December, Normal to 1 March) went from Setup to Results with no console error and no failed file, each theme being its date's default. New Year art loaded for all 195 roles. All 993 New Year pictures equal the ones in `main`.

## Checked on the final version

| Check | Result |
|---|---|
| Outfit checks and fresh build, all 195 | pass; every placed file equals the fresh build byte for byte |
| Speed race, 60 s, 200 names, headed, seed 1 | 120.5 fps median, 107.5 fps 1% low (at least 55 and 45): `perf/frame-rate.md` on `main` |
| Race, 30 s, 200 names, Setup to Results | 0 console errors, 0 failed files, New Year art for all 195 roles: `e2e/outfits-smoke.spec.ts` |
| Typecheck, 782 unit tests, build, download size | pass |
| Game code, Normal, Christmas, New Year scenery | unchanged from `d1a7972c` |
| New Year folder | 5,524,908 bytes (cap 10,000,000; 8,548,887 before) |

Coverage: 78 companions (at most 80), Fire Goat most used, 65 Tết hand items (at least 56), all zodiac animals and cuts used, no two characters alike.

## Known and accepted

- V017, V031, I131 and I133 keep faults a reader named. Virgo saw all seven faults and chose "Fix V004, N178, N180". Details: `evidence/frame-look-1.md`.
- Many outfits have small open points: `evidence/frame-look-1.md` to `-5.md`.
- V004 has no extra item, so the style switch on the review page does nothing for her.

## Not done

- No independent review of the art tool scripts in `tools/art`.
- Readers judged still frames only; nobody has reported judging the outfits in motion.
- The Normal and Christmas races were not repeated, because their files did not change.
- The second read of the evidence notes, after its 8 findings were fixed.
- The five optional companions: Eastern dragon, Qilin, Dawn rooster, Fortune cat, Muntjac.

## Undo

On `main`: `git revert -m 1 399b8c46`. The New Year kits of `d1a7972c` come back. Push the revert too, with Virgo's yes. The undo was tried in a throwaway copy: its files equal `d1a7972c`.
