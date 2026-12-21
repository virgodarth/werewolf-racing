# Observer report: SB-WI-20261220-01-v2, changed parts only, round 1

**Observer:** a fresh subagent given the v1→v2 diff, the v2 Brief, the ADR-009 note and the requirements delta · **Date:** 2026-12-20 · **Verdict:** fix then ship · 1 Critical, 4 Major, 5 Minor

| ID | Severity | Finding | Fix applied |
|---|---|---|---|
| C1 | Critical | TC-01's clash example (`soi chay dem.mp3`) is ASCII, so it ships unchanged and does not clash | fixed: the example is now `soi-chay-dem.mp3`; AC-FE-12 says ASCII names are compared as they ship |
| M1 | Major | the delta still states FR-141, FR-142 and A-470 the v1 way | fixed in the Brief: a §12 line says the Brief overrides the delta on those three until the BA's next version (the delta is not edited in this step) |
| M2 | Major | AC-FE-14 cleanup: `pnpm` wrapper killed, `sleep` race, stale `dist/` | fixed: runs `./node_modules/.bin/vite` and waits on it, `curl --retry-connrefused`, removes `dist/` and the downloaded copy whatever the result; T-FE-07 runs it before AC-FE-09, which rebuilds |
| M3 | Major | T-FE-02 builds the emit, remove and dev hooks but never proves them | fixed: T-FE-02 serves AC-FE-14 and runs its command, which now copies `north-pole-gp.mp3`, so it needs no other file |
| M4 | Major | AC-FE-02 e has no command | fixed: it points to AC-FE-14 a |
| m1 | Minor | A-491 rests on Vite's copy order | fixed: fallback stated (rename in `writeBundle`) |
| m2 | Minor | A-492 "ahead of the public handler" is inaccurate; dev and build differ on the original URL | fixed: reworded, with the difference noted as harmless |
| m3 | Minor | A-493 (empty fold stops the build) goes beyond the owner's words | fixed: named as the one exception in §12 item 3 for G0 |
| m4 | Minor | AC-FE-03 c's ship-name path has no named test | fixed: a `tunes.test.ts` case named `AC-FE-03 c ship name` |
| m5 | Minor | "ship name" used before it is defined; long cells | fixed: defined in the Changes line; the fold is numbered steps. AC-FE-12 and AC-FE-14 stay long single cells |

**Rounds run:** one, on the changed parts only, as instructed.
