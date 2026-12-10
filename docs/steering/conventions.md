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

## Jira and Agile workflow

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|

## Testing

| ID | Rule | Scope | Status | Since | Evidence | Approved by |
|---|---|---|---|---|---|---|
| R-012 | Keep unit tests beside the module as *.test.ts; slow statistical checks are *.stat.test.ts and run only through npm run test:stat. | src | proposed | 2026-12-09 | vite.config.ts:6-8; package.json:11 | |
| R-013 | Run art checks with tools/art/check_sprites.py before any role set enters public/art/sprites, and copy a batch only after Virgo approves its contact sheet. | art/, public/art/sprites | active | 2026-12-09 | art/README.md; ADR-002 | Virgo, 2026-12-09 |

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

