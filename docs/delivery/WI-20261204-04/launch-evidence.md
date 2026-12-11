# Launch evidence: WI-20261204-04

Gathered 2026-12-10 on `main` 404ee06, before the first deployment. This file closes no row. The deploy steps are in [the launch runbook](../launch-runbook.md), and the full run log is in [WI-03's launch evidence](../WI-20261204-03/launch-evidence.md).

Only L1 is open: "The merged commit runs in the target environment and the main test case passes there."

| Row | Closable when | Local evidence now (not the target environment) | What closes it |
|---|---|---|---|
| L1 | Site live | The rehearsed `gh-pages` tree holds `art/sprites/` for all 195 roles, with names in the same case as the build. In a Pages-shaped run the app requested the 195 roles' strips (781 requests) and every one answered 200. Sprite WebP total 1,032,510 bytes | On the live site, one dealt role's card and race sprite show that role, not the grey placeholder (WI-03 L8 or WI-02 L8) |

Run it from the main checkout, where the ledger lives.

```bash
python3 "<skills>/delivery-orchestrator/scripts/run_ledger.py" launch docs/delivery/WI-20261204-04 --set L1 --status done --evidence "<date>, live site gh-pages <sha> from main 404ee06: role <id> art loaded from art/sprites on Pages (WI-03 L8)" --by "Virgo"
```
