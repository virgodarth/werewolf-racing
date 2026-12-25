# Flash scan, the finish fireworks (AC-FE-46, NFR-139)

Harness `arena.html?theme=newyear&force=1&phasestep=1` (every New Year switch on, fireworks and dusk included), layers and sheets from the placed art (`public/art/themes/newyear/bg`, settings s1, and `anim`), reduced motion off, 1280 x 720; 3600 frames per view at a phase stepped by 1000/60 ms (A-695), each screenshotted and scanned in the page. A window is 341 x 256 px, every 32 px. A transition is a luminance change of at least 0.1 from the pixel's last extreme, over any number of frames, with the darker side below 0.8 (or a saturated-red change over 20), ; a flash is a pair of opposing transitions. A window's flashes in a 60-frame span: as many as at least 25% of its pixels each had, together or not, so the count can only be too high. Written by `e2e/theme-newyear.spec.ts` (`flash`).

| View | Centre | Frames | Windows | Max general flashes in 1 s | Max red flashes in 1 s | Windows over 3 |
|---|---|---|---|---|---|---|
| the finish (S5) | 0.99 | 3600 | 450 | 0 | 0 | 0 |

Frames with at least one burst drawn: 1785 of 3600.

windows over 3: 0
