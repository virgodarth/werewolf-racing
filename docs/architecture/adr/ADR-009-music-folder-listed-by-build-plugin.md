# ADR-009: The music folder is listed at build time by a small Vite plugin

**Status:** accepted (Virgo, 2026-12-20, with SB-WI-20261220-01-v1)
**Date:** 2026-12-20
**Decision-makers:** Virgo (at G0 of SB-WI-20261220-01-v1) · **Consulted:** solution-strategist-agent · **Informed:** the FE lane, project-governance-agent
**Work item:** WI-20261220-01 · **Analysis record:** AR-WI-20261220-01 (§3 of `docs/delivery/WI-20261220-01/solution-brief.md`) · **Readiness:** RR-WI-20261220-01-r1 (READY-WITH-ASSUMPTIONS)

> In the context of Virgo adding race music by dropping `.mp3` files into `public/music/`, facing a track list that must be fixed at build, must stop the build on a bad file and must print what will ship, we decided for a small Vite plugin that lists the folder and serves the result as a virtual module, and neglected `import.meta.glob`, a prebuild script and hand-written entries, to achieve no code per file and no listing work in the browser, accepting a build step that every build, dev-server start and unit-test run now depends on.

## Context and problem statement

Until now a music file played only if someone added a `FILES` entry and two strings in code (ADR-008, R-024 clause (2) as of 2026-12-16). Virgo wants every `.mp3` he puts in `public/music/` to appear in the picker, labelled from its file name (requirements version 9 delta, FR-135 to FR-144). A static site cannot list a folder at run time (NG-38), so the list has to be made when the app is built, and the build has to refuse a file over 4 MiB or with a clashing name (Q-109).

## Decision drivers

- DRV-01 No code per file: a new `.mp3` plus a rebuild lists it, with 0 changed lines of code or tests.
- DRV-02 Light download: 0 requests to `music/` before a pick; at most 1,024 B of added gzipped JavaScript over e629d2a, plus 100 B per further file (NFR-61, NFR-62).
- DRV-03 Fail loudly: every file that breaks a rule of FR-142 stops `pnpm build` with a message naming it (Q-109); every build prints the ship list (FR-144).
- DRV-04 Same list everywhere: the build, the dev server and the unit tests see the same tracks.

## Considered options

- OPT-0 Defer: keep a hand-written `FILES` entry and strings per file.
- OPT-1 `import.meta.glob('/public/music/*.mp3')` in `tunes.ts`, with labels made in the browser and the rules checked by a unit test.
- OPT-2 A Vite plugin in `vite.config.ts` that lists the folder, applies FR-136 to FR-142, prints the list and serves `virtual:music-files` as JSON data.
- OPT-3 A Node prebuild script, run from `package.json`, that writes a generated `music-files.gen.ts`.

## Decision outcome

Chosen option: "OPT-2 Vite plugin with a virtual module", because it is the only option that stops `vite build` itself (DRV-03), runs unchanged under `vite`, `vite build` and `vitest` (DRV-04), and ships only `{ id, label, file }` data, since labels and order are made at build (DRV-02).

### Consequences

- Good, because adding a file is a file copy and a rebuild, and a bad file fails the build with its name.
- Good, because the folder rules are one pure function with fixture tests, and the plugin around it is a few lines.
- Bad, because every build, dev start and unit-test run now passes through the plugin, so a fault in it stops all three; this makes the work item `trunk`.
- Bad, because a file added while the dev server runs shows only after a restart (A-468).
- Note (SB-WI-20261220-01-v2, Virgo 2026-12-20): a file whose name is not all ASCII ships and is fetched under an ASCII ship name (`Sói Chạy Đêm.mp3` → `music/soi-chay-dem.mp3`); its label keeps the accents. The plugin also emits that copy in the build, removes the non-ASCII copy from `dist/music/` and serves the ship name in dev. The source file is never renamed. This removes the NFD 404 risk of CH-01 by construction and amends FR-141.

### Confirmation

`src/build/music-files.test.ts` covers the rules on fixture entries. `pnpm build` prints one `music:` line per file and exits non-zero with an over-cap file in the folder (AC-FE-02 of the Brief). `e2e/journey-budget.spec.ts` enforces NFR-62.

## Pros and cons of the options

### OPT-0 Defer

- Good, because nothing changes and nothing new can break.
- Bad, because it contradicts Virgo's answer 2 ("automatic, file name as label"): each file needs an agent and a code change.

### OPT-1 `import.meta.glob`

- Good, because it needs no plugin, and `seam.test.ts` already globs this folder in a test.
- Bad, because a glob cannot stop `vite build` or print sizes: FR-142 and FR-144 would hold only when the unit tests run, which `pnpm build` does not do.
- Bad, because Vite's rule is that `public/` files are served as they are and not imported from code; globbing them for shipped code risks hashed copies under `assets/` instead of the `music/` path FR-141 fetches (judgment, not measured: A-485).
- Bad, because the label rule, the `vi` collation and the cut would ship to the browser, spending NFR-62's bytes.

### OPT-2 Vite plugin with a virtual module

- Good, because it meets DRV-01 to DRV-04 with no new dependency.
- Bad, because it adds a build step on every path (see Consequences).

### OPT-3 Prebuild script

- Good, because it stops `pnpm build` and needs no Vite API.
- Bad, because `vite` (dev) and `vitest` do not run `prebuild`, so the generated file goes stale unless a second script and a committed or ignored generated file are added; it also changes `package.json`.

## More information

Revisit when the game needs to list files without a rebuild (a server or an upload, NG-37 and NG-38), or when Vite's plugin API changes in a major release. Extends ADR-008; does not supersede it.
