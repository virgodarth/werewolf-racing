# Launch evidence: WI-20261204-02

Gathered 2026-12-10 on `main` 404ee06, before the first deployment. This file closes no row. Rows change only through `run_ledger.py launch <dir> --set L<n> --status … --evidence … --by "<name>"`. The deploy steps and the shared run log are in [the launch runbook](../launch-runbook.md) and [WI-03's launch evidence](../WI-20261204-03/launch-evidence.md).

**Everything below is local, not the target environment.** Gate decision 5 ("Keep it deployed", 2026-12-09) keeps `arena.html` in `dist/`, so L8 and L13 apply.

## Harness figures

These were taken in Playwright's headless Chrome (channel `chrome`), 1920x1080, 200 runners, on this Mac. Headless frames are paced at about 60 fps, so these figures say nothing about the display and do not re-prove L3; the Task 3.a figures (120.5 median, 106.4 1% low, headed on the 120 Hz display) do.

| Run | Median fps | 1% low fps | uploadLongFrames | Peak texture bytes | Art bytes | popInFrames | finishPlaceholderFrames |
|---|---|---|---|---|---|---|---|
| Pages-shaped static server, seed 1, clock 60 | 59.88 | 59.52 | 0 | 27,271,236 | 1,036,670 | 2 | 1 |
| e2e `vite preview`, seed 1 | 59.88 | 59.52 | 0 | 27,271,236 | 1,036,670 | 1 | 1 |
| e2e `vite preview`, seed 2 | 59.88 | 59.52 | 0 | 27,271,236 | 1,036,670 | 1 | 1 |
| e2e `vite preview`, seed 3 | 59.88 | 59.52 | 0 | 27,271,236 | 1,036,670 | 2 | 1 |

The harness made 929 requests on the Pages-shaped run. All answered 200, all stayed under `/werewolf-racing/`, and every path exists in the pushed tree with the same case. The console was empty on the second run; the first run logged the root favicon 404 (see WI-03's evidence). The e2e arena-cycles test ran 20 races on one arena: heap at cycle 20 / cycle 10 = 0.950, with 48 strips resident every cycle.

## Rows

| Row | Closable when | Local evidence now | What to check, or what Virgo decides |
|---|---|---|---|
| L1 | Site live | e2e 89/89 on 404ee06 | Closed by WI-03 L8 (the app race on the live site), or by L8 here |
| L3 | Now, or confirm live | Today's headless 59.88 / 59.52 fps do not count. Task 3.a: 120.5 median, 106.4 1% low on the 120 Hz display. Bar: 55 / 45 | Optionally rerun `arena.html?n=200&seed=1&clock=60` on the live site on this Mac and read the perf panel |
| L4 | Phone run or waiver | Not measured: no iPhone | `arena.html?n=200&seed=1&clock=60&device=<model>` on an iPhone in Safari, landscape: median ≥ 30 fps. Or Virgo waives it and accepts the risk |
| L5 | Phone run or waiver | 27,271,236 bytes peak on the laptop; set by the 48-strip cap, not by the device | Same phone run: peak texture ≤ 64 MB. Or waiver |
| L6 | Now, or confirm live | Initial download without art 1,872,066 bytes on disk (1,659,498 transferred in the app smoke); art 1,036,670 bytes per 200-runner race; sprite WebP for all 195 roles 1,032,510 bytes. Both under 15 MB. The PNG fallbacks under `dist/art/` are never requested | Live Network tab confirms the same figures |
| L7 | Virgo's ruling | The row names `package-lock.json`, which WI-03 deleted when the project moved to pnpm (R-015). Virgo read the lockfile that replaced it, `pnpm-lock.yaml`, before the WI-03 merge (WI-03 L7) | `done` pointing at WI-03 L7, or `n/a` with that reason |
| L8 | Site live | Pages-shaped harness ran to FINISHED with all sprite requests answering 200 | Open `arena.html?n=200&seed=1&clock=60` on the live site, check one role's sprite is that role, not the placeholder. Closes L1 here, of WI-01 and of WI-04 |
| L9 | Now | Harness on this Mac: Task 3.a runs of 2026-12-09 (`spike/task-3a-report.md`, `shots/task-3a-mac*.json`), `longFrames` 0 on every run | Virgo confirms no error was left open before the gate |
| L10 | Phone run, or `n/a` | Not done: no iPhone | Same phone run over the local network (README "Measure on a phone"), or `n/a` by Virgo's ruling now the site is live |
| L11 | Now | Task 3.a gate held and recorded 2026-12-09 (ledger ruling 08:42Z; report "Gate decisions") | Virgo confirms |
| L12 | Now | Full arena in the harness: e2e 89/89 today, including `arena-*.spec.ts`; harness smoke above with an empty console | Virgo confirms |
| L13 | Site live | Pages-shaped harness: no failed or off-site request; console clean on one run, the root favicon 404 on the other | Console and Network tab on the live `arena.html` |
| L14 | Site live | Pages-shaped app race: no failed or off-site request; one console error, the root favicon 404 (see WI-03's evidence) | Console and Network tab on the live app's race screen |
| L15 | Now | Delivery report section 7 routes every follow-up: features to WI-03 or WI-05, S3/S4 debt to the backlog, the phone to L4 and L5 | Virgo confirms they sit in the backlog, as WI-04 L12 was closed |

## Commands to paste once seen or decided

Run them from the main checkout, where the ledger lives.

```bash
python3 "<skills>/delivery-orchestrator/scripts/run_ledger.py" launch docs/delivery/WI-20261204-02 --set L8 --status done --evidence "<date>, live arena.html?n=200&seed=1&clock=60: role <id> sprite checked; engine ran to FINISHED" --by "Virgo"
```

```bash
python3 "<skills>/delivery-orchestrator/scripts/run_ledger.py" launch docs/delivery/WI-20261204-02 --set L7 --status done --evidence "package-lock.json deleted by WI-03 (pnpm, R-015); its successor pnpm-lock.yaml read by Virgo before the first deployment, WI-03 L7" --by "Virgo"
```

```bash
python3 "<skills>/delivery-orchestrator/scripts/run_ledger.py" launch docs/delivery/WI-20261204-02 --set L4 --status waived --evidence "no iPhone measured; Virgo accepts the phone frame-rate risk for launch" --by "Virgo"
```
