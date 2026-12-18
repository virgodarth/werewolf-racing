# Context scan: werewolf-chase (MA SÓI RACE)

**Initiative:** werewolf-chase
**Written by:** solution-strategist-agent, for WI-20261204-01 (shared with WI-20261204-02 to -05)
**Date:** 2026-12-04

## Repository

`/home/claude/werewolf-chase` is a git repository with no commits and no code. It holds only `docs/` (discovery package, this scan, delivery folders) and a `design-canvas/` folder from the design step. No ADR folder existed before ADR-001. No Jira context, no CodeGraph, no flag client, nothing deployed.

## Tool versions (Task 1.a, verified 2026-12-04)

Method: npm registry `dist-tags` and `time` fields (`https://registry.npmjs.org/<package>`), read 2026-12-04; Phaser support position from the vendor's own news pages.

| Package | Current stable | Published | Used from | Note |
|---|---|---|---|---|
| typescript | 7.0.2 | 2026-07-08 | WI-01 | `latest` tag; ships `bin/tsc`; 7.1.0 is beta |
| vite | 8.4.1 | 2026-12-02 | WI-01 | engines `node ^20.19.0 \|\| >=22.12.0` |
| vitest | 5.1.2 | 2026-11-25 | WI-01 | engines `node ^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0`; peer `vite ^6.4 \|\| ^7 \|\| ^8` |
| phaser | 4.2.1 | 2026-07-09 | WI-02 | last 3.x is 3.90.0 (2025-05-23); 4.0.0 published 2026-04-10; MIT; bundles its own types |
| react | 19.3.1 | 2026-10-14 | WI-03 | |
| @vitejs/plugin-react | 6.3.1 | 2026-12-02 | WI-03 | |
| tailwindcss | 4.3.5 | 2026-11-06 | WI-03 | |
| Node.js (this workspace) | v22.23.5 | - | WI-01 | meets both engine ranges above |

**Update 2026-12-18.** `phaser` is 4.3.0 (`package.json`) since WI-20261218-01. The 4.2.1 row above is the scan as dated. The upgrade ran with `sdfShapes: false` and `miterLimit: 1` on the progress bar, kept the 4.2.1 look (0 px difference), and passed the not-worse frame gate. Gzipped JS grew by 64,213 B over `8c2f911` (Virgo, Q-103). Evidence: `docs/delivery/WI-20261218-01/spike/measure-after2-report.md`.

**Phaser 3 or 4.** The spec names Phaser 3 (C-01). No 3.x release has shipped since 3.90.0 on 2025-05-23, and the vendor's comparison page (phaser.io/news/2026/05/phaser-3-vs-phaser-4) says "If you're starting a new project, there's no reason to start on Phaser 3." Its migration notes (phaser.io/news/2026/04/migrating-from-phaser-3-to-phaser-4-what-you-need-to-know) say standard sprites, text and tilemaps carry over largely unchanged. Neither page states an end-of-support date for Phaser 3. Recommendation: Phaser 4.2.1 for WI-02, recorded as A-38 and put to Virgo as a non-blocking question. The race engine (WI-01) imports no renderer, so this choice does not touch it.

## Contexts and modules

From discovery-package.md D13: Role Catalog, Race Setup, Race (core), Race Spectacle. WI-01 builds Role Catalog's deal and the Race context; Race Setup validation (ParticipantManager) belongs to WI-03, Spectacle to WI-02.
