# RR-WI-20261220-01-r1: Readiness review, round 1

**Readiness review:** RR-WI-20261220-01-r1
**Work item:** WI-20261220-01
**Type:** feature
**Round:** 1
**Date:** 2026-12-20
**Documents reviewed:**
- `docs/discovery/werewolf-chase/wi-20261220-01/requirements-delta.md` (requirements version 9 delta, accepted by Virgo at P2 on 2026-12-20, with Q-107 to Q-109 answered as recommended) and `handoff.md` section WI-20261220-01.
- `docs/delivery/WI-20261216-01/solution-brief.md` v2 and ADR-008 (the picker this item extends).
- Code on `main` at `3ba45ba`: `vite.config.ts`, `tsconfig.json`, `package.json`, `src/app/audio/tunes.ts`, `loader.ts`, `harness.ts`, `index.ts`, `synth.ts` (`prepareFile`), `src/app/strings.ts`, `src/app/options.ts`, `src/app/screens/setup.ts`, `src/app/seam.test.ts`, `src/app/audio/tunes.test.ts`, `inv1.test.ts`, `e2e/journey-budget.spec.ts`, `e2e/audio-budget.spec.ts`, `e2e/audio-levels.spec.ts`, `e2e/app-setup.spec.ts`, `e2e/audio-file.spec.ts`; `docs/delivery/WI-20261218-01/merge-base-js-e629d2a.json`; `README.md` deploy steps; `docs/steering/principles.md` R-024; `git config core.precomposeunicode` (true).

**Run mode:** a shape-only subagent run with nobody to ask. Each challenge is closed by an `A-nn` assumption (awaiting Virgo at G0) or by a lane-level answer. Nothing was built or run.

## 1. Verdict

**Readiness verdict:** READY-WITH-ASSUMPTIONS

The delta is precise: EARS requirements, worked label examples, measured files, numbers on every NFR. Three gaps would surface only during the build or after the first deploy, and the lane cannot close them on its own:

- A Vietnamese file name can play on the Mac and return 404 on the live site (CH-01).
- The build cannot read the six synthesised tracks' names to check clashes without loading the arena and Phaser (CH-02).
- The build tooling has no Node types, so a plugin that reads the folder does not typecheck as the repository stands (CH-03).

Each is closed by an assumption (A-479 to A-481). None changes an accepted number.

## 2. Challenge log

| ID | Target | Lens | Counter-argument | Evidence | Proposed resolution | Asked of | Status | Blocking |
|---|---|---|---|---|---|---|---|---|
| CH-01 | FR-141 ("the file name exactly as copied into `dist/` … not NFC-normalised"), FR-142 | edge-case | The repository has `core.precomposeunicode=true`, and the README deploy copies `dist/` into a `gh-pages` worktree and commits it. Git then stores a decomposed (NFD) name as NFC, so GitHub Pages serves the NFC name. A fetch of the NFD bytes, as FR-141 says, passes on the Mac (`vite preview`) and gets a 404 on the live site, where it falls back to "Race beat" with no build error. The three files of §2 are ASCII and unaffected | `git config core.precomposeunicode` = true; `README.md:196-238`; FR-141 | Add a build rule to FR-142: IF a listed file's name is not in NFC, THE SYSTEM SHALL stop the build with a message naming the file and the NFC name to rename it to. Then the name on disk, in `dist/`, on `gh-pages` and in the fetch are the same bytes, and FR-141 holds as written | A-479 (awaiting Virgo, §12 item 1 of the Brief) | accepted-risk | no |
| CH-02 | FR-142 ("its ID equals another track's ID, or its full label … equals another track's") | feasibility | "Another track" includes the six synthesised tracks and North Pole GP, whose names live in `src/app/strings.ts`. That file imports `../arena`, whose index re-exports the Phaser arena, so the build config cannot import it to run the clash check. A check that only compares files with each other misses `jingle-bells.mp3` ("Jingle Bells") and `race-beat.mp3` | `src/app/strings.ts:4`; `src/arena/index.ts:2` | Move the seven track-name pairs into a data-only module, `src/app/audio/track-names.ts`, with no imports. `strings.ts` spreads it, so the strings and their typecheck are unchanged, and the build reads IDs and both languages' labels from it | A-480 | accepted-risk | no |
| CH-03 | FR-135, FR-142, FR-144 (a build step that reads the folder) | feasibility | `tsc --noEmit` checks `src` and `vite.config.ts` with `types: ["vite/client"]`, and `node_modules/@types` holds no `node`. A plugin that imports `node:fs` fails `pnpm typecheck`, and adding `@types/node` changes `package.json`, which every audio Brief so far kept frozen | `tsconfig.json`; `ls node_modules/@types` (chai, deep-eql, estree) | Keep the folder rules in a pure function over `{ name, bytes }` entries, tested without the file system. The plugin's only file-system call (list the folder with sizes) is typed by a 10-line ambient declaration under `src/build/`. No dependency is added | A-481 | accepted-risk | no |
| CH-04 | NFR-62 | nfr | The bound is clear, but the guard that enforces it still reads the `8c2f911` base and the 64,213 B allowance: as written, `journey-budget.spec.ts` would pass this item with 63 KB of growth | `e2e/journey-budget.spec.ts:18-28` | The spec reads `docs/delivery/WI-20261218-01/merge-base-js-e629d2a.json` and bounds growth at 1,024 + 100 × max(0, N − 3) B, where N counts the `.mp3` files in `dist/music/` (AC-FE-06 of the Brief) | lane | answered | no |
| CH-05 | FR-135, FR-143 with BR-24 | security-compliance | The list is turned into JavaScript at build. A file name such as `a'};alert(1);//.mp3` written into generated source as text would run in every visitor's browser | the virtual-module approach of the Brief | The generated module is `export default ` followed by `JSON.stringify` of the data, and nothing else; names reach the page only through `textContent` (R-016) and the URL only through `encodeURIComponent`. A unit case plants that name | lane | answered | no |
| CH-06 | NFR-61, the tests that count seven tracks | edge-case | The unit tests run through the same Vite config, so they see the real folder. A test that pins nine tracks fails the first time Virgo adds a file, which turns "no code per file" into "a test edit per file" | `vite.config.ts` (one config for build and `vitest`); `tunes.test.ts:57-61`; `e2e/app-setup.spec.ts:285` | Exact lists are pinned only on fixture entries in the pure function's tests. Tests over the real folder compare against the folder's own listing, and pin only the first seven tracks and "Race beat" as default | A-482 | accepted-risk | no |

## 3. Lens scorecard

| Requirement | clarity | completeness | consistency | conflict | feasibility | value | simpler-alternative | edge-case | nfr | security-compliance |
|---|---|---|---|---|---|---|---|---|---|---|
| FR-135, FR-143 | clean | clean | clean | clean | CH-03 | clean | clean (OPT-0 weighed in the Brief §3) | CH-06 | clean | CH-05 |
| FR-136, FR-137 | clean (worked examples) | clean | clean | clean | clean | clean | clean | clean (the 40-character cut counts code points, Brief FAQ) | clean | CH-05 |
| FR-138, FR-139, FR-140 | clean | clean | clean | clean | clean | clean | clean | clean | clean | clean |
| FR-141 | clean | clean | clean | CH-01 | clean | clean | clean | CH-01 | clean | clean |
| FR-142, FR-144 | clean | clean | clean | clean | CH-02, CH-03 | clean | clean | CH-01 | clean | clean |
| BR-24 | clean | clean | clean | clean (R-024 wording approved, Q-108) | clean | clean | clean | clean | clean | clean |
| NFR-61, NFR-63 | clean | clean | clean | clean | clean | clean | clean | CH-06 | clean | clean |
| NFR-62 | clean | clean | clean | clean | clean | clean | clean | clean | CH-04 | clean |
| NFR-64 | clean | clean | clean | clean | clean | clean | clean | clean | clean (render time with more files, A-486) | clean |

## 4. Definition of Ready scorecard

| # | Criterion | Status | Note |
|---|---|---|---|
| DoR-01 | INCOSE C1–C15 pass | met | one testable statement per FR; worked label table |
| DoR-02 | Testable behaviour (EARS / Gherkin) | met | EARS FR-135 to FR-144; Story 8.4 Gherkin |
| DoR-03 | Measurable NFRs | met | NFR-61 to NFR-64 carry numbers; CH-04 points the guard at them |
| DoR-04 | Glossary, one meaning per term | met | "file track" defined (delta D5) |
| DoR-05 | No conflict with ADRs or invariants | met | ADR-008 (tune as a C4 parameter) holds; R-024 clause (2) amended with Virgo's approved wording (Q-108); INV-1 extended by NFR-63 |
| DoR-06 | Data known at field level | met | ID, label, file, bytes; nothing persisted |
| DoR-07 | Dependencies and owners named | met | Virgo supplies files and runs the listening check (Task 8.a); R-024 edit goes through project-governance-agent |
| DoR-08 | Out of scope listed | met | NG-37 to NG-41 |
| DoR-09 | Blocking challenges closed | met | none blocking; CH-01 to CH-03 and CH-06 carried by A-479 to A-482 |

## 5. Requirement rewrites

**FR-142, one rule added (CH-01, A-479).** Current: "IF a listed file is larger than 4 MiB …, or its ID equals another track's ID, or its full label … equals another track's ignoring case, THE SYSTEM SHALL stop the build …". Proposed addition: "IF a listed file's name is not in Unicode NFC, THE SYSTEM SHALL stop the build with a message naming the file and the NFC name to rename it to."

```gherkin
Scenario: A decomposed Vietnamese file name
  Given "đêm trăng.mp3" is saved in public/music/ with a decomposed (NFD) name
  When the app is built
  Then the build stops with a message naming the file and asking for it to be renamed to its NFC form
```

**FR-142, "another track" made explicit (CH-02, A-480).** "Another track" means every track of the build: the six synthesised tracks and North Pole GP by their IDs and their English and Vietnamese labels, and every other file track.

## 6. Assumptions

| ID | Assumption | Accepted by |
|---|---|---|
| A-479 | A file name that is not NFC stops the build (FR-142 gains the rule of §5), so the fetched name, the `dist/` name and the `gh-pages` name are the same bytes | awaiting confirmation (Virgo, G0) |
| A-480 | The seven track-name pairs move to a data-only module `src/app/audio/track-names.ts` that `strings.ts` spreads and the build reads | awaiting confirmation (Virgo, G0) |
| A-481 | No `@types/node`: the folder rules are a pure function; the plugin's one folder read is typed by a local ambient declaration | awaiting confirmation (Virgo, G0) |
| A-482 | Tests over the real folder derive the expected file tracks from the folder; only fixture tests pin exact lists | awaiting confirmation (Virgo, G0) |

## 7. Next step

READY-WITH-ASSUMPTIONS: options and decision in `SB-WI-20261220-01-v1` §3 (AR-WI-20261220-01) and ADR-009. A-479 goes to Virgo at G0 as a non-blocking question with a recommended answer.
