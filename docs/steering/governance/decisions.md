# Decisions

Explicit decisions found in sources, each with where it was made and by which role.

| Date | Decision | Source | Decided by (role) | Rule |
|---|---|---|---|---|
| 2026-12-09 | pnpm replaces npm as the package manager | docs/delivery/WI-20261204-03/solution-brief.md:8 (AC-FE-14) | Virgo (owner) | R-015 |
| 2026-12-17 | Three melodies (Deck the Halls, William Tell, Mountain King) stay as typed from the common melody; no check against printed scores ("Accept, skip scans"). Run-local, not a rule | docs/delivery/WI-20261216-01/run-ledger.md:31 | Virgo (owner) | none |
| 2026-12-23 | The Normal look stays identical when a theme is added or extended; no pixel tolerance without the owner's decision | ADR-011, ADR-012 (accepted at G0); WI-20261223-01 run-ledger.md ruling 2026-12-23T14:19Z | Virgo (owner) | R-025 |
| 2026-12-23 | A theme is data in src/styles/themes.ts; no other non-test source line names a theme | ADR-011, ADR-012; WI-20261223-01 Brief AC-FE-02 (accepted at G0) | Virgo (owner) | R-026 |
| 2026-12-25 | Test races over 60 s are left out of the full test run ("just test on 1 mins, no need test over 60s"). What that leaves out is recorded as not tested, never as passed. An exception to R-022 | Virgo, 2026-12-25 chat message; rule approved the same day with the exception named | Virgo (owner) | R-022 |
