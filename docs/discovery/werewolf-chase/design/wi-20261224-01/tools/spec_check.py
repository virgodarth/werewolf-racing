"""Proves the design spec's numbers: burst limits (NFR-174), sky pass table (requirements 4d), prop density (FR-320)."""
W, LIFE = 341, 1.8

def windows(bursts):
    """Every 341 px window that can matter starts at a burst's right edge or left edge."""
    for x0 in {x - r for x, r, _ in bursts} | {x + r - W for x, r, _ in bursts}:
        yield [b for b in bursts if b[0] + b[1] > x0 and b[0] - b[1] < x0 + W]

def check(name, bursts, open_max, cap, cycle=None):
    reps = [0] if cycle is None else [-cycle, 0, cycle]
    ev = [(x, r, t + k) for x, r, t in bursts for k in reps]
    starts = max(sum(1 for b in w if t <= b[2] <= t + 1) for w in windows(ev) for t in {b[2] for b in w})
    opened = max(sum(1 for b in w if b[2] <= t < b[2] + LIFE) for w in windows(ev) for t in {b[2] for b in w})
    total = max(sum(1 for b in ev if b[2] <= t < b[2] + LIFE) for t in {b[2] for b in ev})
    print(f'{name}: starts per 1 s per window {starts}, open per window {opened}, open on screen {total}')
    assert starts <= 2 and opened <= cap and total <= open_max

first = [(60, 23, 0), (165, 24, 0), (270, 22, 1.05), (375, 24, 1.05), (600, 22, 0), (700, 24, 1.05), (805, 23, 0), (1000, 22, 0)]
check('finale', first + [(x, r, 2.2) for x, r, t in first if t == 0], 8, 8)
OFF = [0, 1.2, .4, 1.6, .8, 2.0]
PODIUM = {
    'scene 1': [(338, 34), (420, 34), (545, 40), (735, 40), (860, 34), (942, 34)],
    'scene 2': [(150, 38), (330, 34), (545, 24), (735, 24), (948, 34), (1130, 38)],
    'scene 3': [(150, 38), (330, 34), (545, 40), (735, 40), (948, 34), (1130, 38)],
}
for name, cells in PODIUM.items():
    check('podium ' + name, [(x, r, t) for (x, r), t in zip(cells, OFF)], 6, 4, 2.4)
check('podium scene 2, stand 1', [(150, 38, 0), (330, 34, 1.2), (948, 34, .6), (1130, 38, 1.8)], 6, 4, 2.4)
check('podium stand 3', [(362, 30, 0), (918, 30, 1.2)], 6, 4, 2.4)
check('results', [(440, 28, 0), (640, 28, .8), (840, 28, 1.6)], 3, 3, 2.4)
TABLE = {30: [0], 60: [18], 90: [18, 58], 120: [18, 38, 58], 180: [18, 58, 98, 138], 300: range(18, 219, 40), 600: range(18, 499, 40)}
for clock, starts in TABLE.items():
    d = 8 if clock == 30 else 10
    for s in starts:
        assert s + d <= .9 * clock - 10, (clock, s, 'panel')
        assert all(s + d <= 8 + 40 * k or s >= 18 + 40 * k for k in range(16) if 18 + 40 * k <= clock), (clock, s, 'lion')
    print(f'sky pass {clock} s: {len(starts)} clear of the panel and the lion dance')
T = 2730.67
STALL = [(300, 2), (640, 3), (1090, 3), (1660, 2), (1980, 3), (2430, 3)]
DECOR = [(52, 'mai tree'), (900, 'đào tree'), (1285, 'câu đối'), (1768, 'firecrackers'), (2250, 'câu đối')]
NEAR = [(110, 'bánh'), (565, 'flower'), (1020, 'bánh'), (1475, 'flower'), (1930, 'bánh'), (2385, 'flower')]
see = lambda slots, o: [v for x, v in slots for k in (0, 1) if 0 <= x + k * T - o <= 1280]
mid = [sum(see(STALL, o)) + len(see(DECOR, o)) for o in range(0, 2731)]
near = [see(NEAR, o) for o in range(0, 2731)]
lo, hi = min(mid) + min(map(len, near)), max(mid) + max(map(len, near))
print(f'props per 1,920 px: {lo} to {hi}, mean {sum(mid) / len(mid) + sum(map(len, near)) / len(near):.1f}')
assert 6 <= lo and hi <= 14 and all({'bánh', 'flower'} <= set(n) for n in near)
