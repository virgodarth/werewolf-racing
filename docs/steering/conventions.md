# Conventions

The house way. An agent departs from one only with a stated reason. Maintained with `governance.py`; a rule is active only once a person approved it.

## Ownership and responsibility

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|

## Agent personas and roles

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|

## Business and domain

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|

## Code style and naming

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|
| R-014 | Use npm and package-lock.json; run npm run typecheck, npm test and npm run build clean before a merge. | whole project | deprecated | 2026-12-09 | README.md; package.json:6-12 |  |
| R-015 | Use pnpm and pnpm-lock.yaml as the only lockfile; run pnpm typecheck, pnpm test and pnpm build clean before a merge (supersedes R-014). | whole project | active | 2026-12-10 | SB-WI-20261204-03 AC-FE-14; handoff.md 2026-12-09 answers; package.json:27; README.md:12 | Virgo, 2026-12-10 |

## Architecture

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|
| R-009 | Build only what an accepted Solution Brief's acceptance criteria and task list name, through the delivery-orchestrator ledger. | whole project | active | 2026-12-09 | CLAUDE.md; docs/delivery/WI-20261204-02/run-ledger.md | Virgo, 2026-12-09 |
| R-026 | Express every theme difference as data in the theme's entry in src/styles/themes.ts, so that no other non-test file under src names a specific theme. | src (non-test files) | active | 2026-12-24 | ADR-011; ADR-012; WI-20261223-01 AC-FE-02; RV-fe-1-01; RV-cr-2-01 | Virgo, 2026-12-25 |

## Database

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|

## API and integration

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|

## Frontend

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|
| R-010 | Draw all text in HTML over the canvas, in Vietnamese and English, with no clipped string at the accepted sizes. | src/arena and screens | active | 2026-12-09 | ADR-003; SB-WI-20261204-02-v2 AC-FE-08 | Virgo, 2026-12-09 |
| R-011 | Keep initial download at most 15 MB and phone texture memory at most 64 MB; load role art on demand, never all frames at once. | src/arena, public/art | active | 2026-12-09 | handoff.md 2026-12-09 answers 1 to 12; ADR-003 | Virgo, 2026-12-09 |
| R-018 | Lay out race screens spectator-first: on desktop the race area covers at least 75% of the viewport, exactly one ranked list of names is on screen, and secondary controls sit in a band of at most 10% of the viewport height. | src/app, src/arena | active | 2026-12-10 | discovery-package.md v5 SR-2; handoff.md 2026-12-10 rows 7 and 25; ui-review-2026-12-10.md | Virgo, 2026-12-10 |
| R-019 | Use two type styles, Barlow Condensed for display (logo, race clock, countdown, announcements, winner) and Be Vietnam Pro for the UI; use the yellow accent #FFD23F only for active states, the selected or followed runner and key information. | src/app, src/arena, src/styles | active | 2026-12-10 | discovery-package.md v5 SR-3; handoff.md 2026-12-10 rows 7 and 25; P3 errata | Virgo, 2026-12-10 |
| R-020 | Amends R-010: floating name tags may be drawn on the canvas instead of HTML only if the WI-20261210-01 Task 6.a measurement shows HTML tags miss NFR-01 or NFR-02; canvas tags still follow the language toggle, never clip, and stay inside R-011's 64 MB phone texture budget, and all other text stays HTML over the canvas. | src/arena | active | 2026-12-10 | discovery-package.md v5 SR-4; handoff.md 2026-12-10 rows 7 and 25; ADR-003; amends R-010 | Virgo, 2026-12-10 |

## Jira and Agile workflow

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|

## Testing

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|
| R-012 | Keep unit tests beside the module as *.test.ts; slow statistical checks are *.stat.test.ts and run only through npm run test:stat. | src | active | 2026-12-09 | vite.config.ts:6-8; package.json:11 | Virgo, 2026-12-25 |
| R-013 | Run art checks with tools/art/check_sprites.py before any role set enters public/art/sprites, and copy a batch only after Virgo approves its contact sheet. | art/, public/art/sprites | active | 2026-12-09 | art/README.md; ADR-002 | Virgo, 2026-12-09 |
| R-022 | Gate on one full pnpm e2e run that exits 0 on the lane head, run with no other lane's e2e or build on the machine; a re-run of only the stalled tests does not stand in. | e2e, delivery gates | active | 2026-12-16 | WI-20261204-05 run-ledger.md:22; WI-20261204-05 delivery-report.md:87; WI-20261210-01 run-ledger.md:30,32,36; WI-20261204-03 envelopes/FE-2.md, FE-3.md | Virgo, 2026-12-25 |

## DevOps and deployment

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|

## Security and permissions

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|

## Documentation

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|
| R-008 | Write docs in Markdown, Mermaid 12 and DBML with Gherkin acceptance tests; never YAML, except the BPMN and DMN files Virgo asked for. | docs/ | active | 2026-12-09 | CLAUDE.md | Virgo, 2026-12-09 |

