"""WCAG 2.2 contrast for the WI-20261211-01 tokens, alpha composited over each setting's real grounds.
Usage: python3 tools/contrast.py  (prints a Markdown table)."""

def lin(c):
    c /= 255
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def rgb(h):
    h = h.lstrip('#')
    return [int(h[i:i + 2], 16) for i in (0, 2, 4)]

def lum(h):
    r, g, b = (lin(x) for x in rgb(h))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b

def ratio(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)

def over(fg, a, bg):
    return '#' + ''.join(f'{round(x * a + y * (1 - a)):02x}' for x, y in zip(rgb(fg), rgb(bg)))

PLATE, PLATE2, SIGNAL, WHITE, MUTED, ROAD, ROAD2 = '#241b5e', '#3a2f7a', '#ffd23f', '#ffffff', '#c9c3ee', '#c98b5a', '#b87c4d'
# every colour a tag, chip or the leaderboard can sit on, per setting (sky bands, strip ground and props, fence)
GROUNDS = {
    'S1 Village square': ['#FFC9A0', '#FFD3AA', '#FFDDB6', '#E6B08F', '#E2BE8C', '#F3D9B8', '#A8524A', '#3F7F56', '#4F9C6E', '#B5654F', '#7A4D2F', '#C0503F', '#FFF1E0', '#6E9FC0', '#C98A70', '#B0705E', '#8E4540', '#2A2233', '#E0A87A', '#3A6EA5'],
    'S2 Rice fields': ['#B8DCE8', '#C6E3EC', '#D6ECEE', '#A9C9B8', '#86AE9E', '#9CCB5B', '#86B84A', '#6FA8C8', '#B8A26A', '#B08850', '#7A4D2F', '#8A6A48', '#4F9C6E', '#A8D0E0', '#FFFFFF', '#E8A23A', '#8A6A3A'],
    'S3 Riverside': ['#A6D2EC', '#B5DAEF', '#C6E2F1', '#B4C6D4', '#8FA6BC', '#6DBE8B', '#4F8FB8', '#8EC3DA', '#8FBF6A', '#8A5A3A', '#7A4D2F', '#C9A26A', '#3F7AA0', '#9A6A40', '#6E4A2C', '#3F7F56', '#2A2233', '#C0503F', '#E8B04A', '#8e3b2e'],
    'S4 Bamboo grove': ['#D6E5B5', '#DFEBC4', '#E8F0D2', '#8FA585', '#6F8E6C', '#4F7F45', '#6FAE4E', '#5A9A42', '#3E6E2E', '#8AA04A', '#2A2233', '#A9D16A', '#8CBF52', '#4E8A3A', '#8A6A3A'],
    'S5 Lantern festival': ['#F29E7A', '#F6B48A', '#FBCB9C', '#A65A55', '#8E4A50', '#C9845A', '#B5724E', '#D94A3A', '#F29A3A', '#8A5A3A', '#5A6EA8', '#C0503F', '#E8B04A', '#3F7F56', '#8062A8', '#2F5F8A', '#2A2233', '#E0A87A', '#5A3A2A', '#7A3328', '#5AA0D0', '#FFFFFF'],
    'Track (every setting)': [ROAD, ROAD2, '#9C6A42', '#E8C39A'],
}

rows = []
for name, gs in GROUNDS.items():
    tag_text = min(ratio(WHITE, over(PLATE, 0.92, g)) for g in gs)
    lead_text = ratio(PLATE, SIGNAL)
    plate_edge = min(ratio(PLATE, g) for g in gs)
    two_w = min(max(ratio(WHITE, g), ratio(PLATE, g)) for g in gs)
    two_s = min(max(ratio(SIGNAL, g), ratio(PLATE, g)) for g in gs)
    rows.append((name, tag_text, lead_text, plate_edge, two_w, two_s))

print('| Ground | White text on a 92% plate tag, chip or list (worst) | Plate text on a signal tag | Plate alone vs ground (worst) | Two-tone white + plate edge mark (ring, followed pointer): better of the two, worst ground | Two-tone signal + plate edge mark (leader pointer) |')
print('|---|---|---|---|---|---|')
for r in rows:
    print(f'| {r[0]} | {r[1]:.2f} | {r[2]:.2f} | {r[3]:.2f} | {r[4]:.2f} | {r[5]:.2f} |')

print()
fixed = [
    ('Location label: white on plate (top bar)', WHITE, PLATE, 4.5),
    ('Bar leader label and crown: signal on plate', SIGNAL, PLATE, 4.5),
    ('Bar followed label and triangle: white on plate', WHITE, PLATE, 4.5),
    ('Bar ends and participant count: muted on plate', MUTED, PLATE, 4.5),
    ('Bar bridge icon: muted on plate', MUTED, PLATE, 3),
    ('Bar flag: white cells on plate', WHITE, PLATE, 3),
    ('Find row sub-line: muted on plate', MUTED, PLATE, 4.5),
    ('Find selected row: white on plate-2', WHITE, PLATE2, 4.5),
    ('Find selected row outline: signal on plate', SIGNAL, PLATE, 3),
    ('Landmark chip: white on #8E3B2E', WHITE, '#8e3b2e', 4.5),
    ('Leader glyphs: plate on signal tag', PLATE, SIGNAL, 3),
    ('Followed glyphs: white on plate tag (92% over road)', WHITE, over(PLATE, 0.92, ROAD), 3),
    ('Followed ring: white on road', WHITE, ROAD, 3),
    ('Followed ring edge: plate on road', PLATE, ROAD, 3),
    ('Leader pointer: signal on road', SIGNAL, ROAD, 3),
    ('Follow status: white on plate', WHITE, PLATE, 4.5),
] + [
    (f'Leaderboard muted rank on its 92% plate over {n} (worst)', MUTED, min((over(PLATE, 0.92, g) for g in gs), key=lambda b: ratio(MUTED, b)), 4.5)
    for n, gs in GROUNDS.items() if n.startswith('S')
]
print('| Pair | Ratio | Need | Result |')
print('|---|---|---|---|')
for n, a, b, need in fixed:
    r = ratio(a, b)
    print(f'| {n} | {r:.2f} | {need} | {"pass" if r >= need else "fails alone; see edge"} |')
