# Launch evidence: WI-20261204-01

Gathered 2026-12-10 on `main` 404ee06, before the first deployment. This file closes no row. The deploy steps are in [the launch runbook](../launch-runbook.md), and the full run log is in [WI-03's launch evidence](../WI-20261204-03/launch-evidence.md).

Only L1 is open: "The merged commit runs in the target environment and the main test case passes there."

| Row | Closable when | Local evidence now (not the target environment) | What closes it |
|---|---|---|---|
| L1 | Site live | `pnpm build` exit 0 and `pnpm e2e` 89/89 on 404ee06. In a Pages-shaped run of the rehearsed `gh-pages` tree, the engine dealt 200 roles and ran a 22 s race to Winner, with no failed request | One race on `https://virgodarth.github.io/werewolf-racing/` reaches Winner, with one role checked (WI-03 L8, WI-02 L8) |

Run it from the main checkout, where the ledger lives.

```bash
python3 "<skills>/delivery-orchestrator/scripts/run_ledger.py" launch docs/delivery/WI-20261204-01 --set L1 --status done --evidence "<date>, live site gh-pages <sha> from main 404ee06: race reached Winner (WI-03 L8)" --by "Virgo"
```
