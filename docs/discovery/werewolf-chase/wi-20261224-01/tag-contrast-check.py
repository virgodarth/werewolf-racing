"""Tag contrast on the New Year track while the night tint rises (A-874, NFR-169). Run: python3 tag-contrast-check.py
Colours and method as in src/arena/journey-contrast.test.ts at main 399b8c46: a tag passes when its 92% plate or its
1 px rim has 3:1 against the ground. Track colours: src/styles/themes.ts (New Year). Night navy: A-874."""
PLATE, RIM, SIGNAL, NAVY = '#241B5E', '#C9C3EE', '#FFD23F', '#0E1A3A'
TRACK = {'road': '#C8704F', 'roadDark': '#C06A4A', 'speck': '#B5603F'}
LANE = '#FFF2D5'  # drawn at alpha 0.65 on the road

rgb = lambda s: [int(s[i:i + 2], 16) for i in (1, 3, 5)]
over = lambda fg, a, bg: [round(f * a + b * (1 - a)) for f, b in zip(fg, bg)]


def lum(c):
    r = [v / 255 for v in c]
    r = [v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4 for v in r]
    return 0.2126 * r[0] + 0.7152 * r[1] + 0.0722 * r[2]


def ratio(a, b):
    x, y = sorted((lum(a), lum(b)), reverse=True)
    return (x + 0.05) / (y + 0.05)


grounds = {k: rgb(v) for k, v in TRACK.items()}
grounds['laneLine'] = over(rgb(LANE), 0.65, grounds['road'])
best = lambda g, rim: max(ratio(over(rgb(PLATE), 0.92, g), g), ratio(rgb(rim), g))
print('| Tint | ' + ' | '.join(f'{k}: plate / rim' for k in grounds) + ' |')
print('|---' * (len(grounds) + 1) + '|')
for i in range(0, 11):
    a = i * 0.05
    row = []
    for g0 in grounds.values():
        g = over(rgb(NAVY), a, g0)
        p, r = ratio(over(rgb(PLATE), 0.92, g), g), ratio(rgb(RIM), g)
        row.append(f'{p:.2f} / {r:.2f}' + (' FAIL' if max(p, r) < 3 else ''))
    print(f'| {a:.2f} | ' + ' | '.join(row) + ' |')
print()
for rim in (RIM, '#D0CBF1', '#D4CFF2', '#DAD6F4', '#FFFFFF'):
    out = []
    for k, g0 in grounds.items():
        vals = [(best(over(rgb(NAVY), a / 200, g0), rim), a / 200) for a in range(0, 101)]
        bad = [a for v, a in vals if v < 3]
        out.append(f'{k} {min(vals)[0]:.2f} at {min(vals)[1]:.3f}' + (f', under 3 from {min(bad):.3f} to {max(bad):.3f}' if bad else ''))
    print(f'rim {rim}, lowest over tint 0 to 0.50 in steps of 0.005: ' + '; '.join(out))
edges = [SIGNAL, RIM, '#FFFFFF', PLATE]  # the leader's gold tag has a white and a plate edge as well
print('gold leader tag, lowest of its best edge:', round(min(max(ratio(rgb(e), over(rgb(NAVY), a / 200, g0)) for e in edges) for g0 in grounds.values() for a in range(101)), 2))
for a in (0.10, 0.15, 0.20, 0.25, 0.30): print(f'road luminance at {a:.2f}: {lum(over(rgb(NAVY), a, grounds["road"])):.3f}')
