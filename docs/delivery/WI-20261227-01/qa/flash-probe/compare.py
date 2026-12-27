import json, glob, os, sys
D = sys.argv[1]
def load(side, seed):
    p = f"{D}/{side}-{seed}.json"
    return json.load(open(p)) if os.path.exists(p) else None
share = lambda r: [max(a, b) for a, b in zip(r["peak"]["general"], r["peak"]["red"])]
for seed in (1, 2, 3):
    got = {s: load(s, seed) for s in ("base", "head")}
    if not all(got.values()): print(f"seed {seed}: MISSING a run"); continue
    print(f"== seed {seed}")
    for side, g in got.items():
        for name in ("on", "off"):
            r, s = g[name], share(g[name])
            assert all((x >= .25) == (m > 3) for x, m in zip(s, r["most"])), "peak share disagrees with the scanner's own count"
            print(f"  {side} suite {name}: {r['over']} of {r['windows']} windows over, mean share {100*sum(s)/len(s):.2f}%, max flashes {r['max']}, windows at 24 to 26%: {sum(.24 <= x < .26 for x in s)}")
        a = [w for w, (m, o) in enumerate(zip(g["on"]["most"], g["off"]["most"])) if m > 3 >= o]
        lost = sum(o > 3 >= m for m, o in zip(g["on"]["most"], g["off"]["most"]))
        print(f"  {side}: added by the suite {len(a)}, removed by it {lost}")
        d = sorted((x - y for x, y in zip(share(g["on"]), share(g["off"]))), reverse=True)
        print(f"  {side}: largest rises of a window's share with the suite, points: {[round(100*x, 2) for x in d[:5]]}")
    for w in [w for w, (m, o) in enumerate(zip(got["head"]["on"]["most"], got["head"]["off"]["most"])) if m > 3 >= o]:
        x, y = got["head"]["on"]["wins"][w]
        print(f"  ADDED w{w} at x {x} to {x+341}, y {y} to {y+256}; peak share against 25%: " + ", ".join(f"{s} {n} {100*share(got[s][n])[w]:.3f}%" for s in ("base", "head") for n in ("on", "off")))
        for f in sorted(glob.glob(f"{D}/head-{seed}-w{w}-*.json")):
            j = json.load(open(f)); t = j.pop("track")
            px = sum((b[1]-a[1])/b[2] - (b[3]-a[3]) for a, b in zip(t, t[1:])) * 1280
            print(f"    {os.path.basename(f)}: ground px in the last second {px:.0f}; {j}")
