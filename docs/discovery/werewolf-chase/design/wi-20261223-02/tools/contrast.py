"""WI-20261223-02 design checks (run: python3 contrast.py): NFR-107 (plate or rim >= 3:1 against every New Year colour,
CIEDE2000 >= 10 from the signal yellow #FFD23F), text pairs >= 4.5:1, and the red-flash share R/(R+G+B) of every burst colour."""
import math
def rgb(h): h = h.lstrip('#'); return [int(h[i:i+2], 16) for i in (0, 2, 4)]
def lum(h):
    c = [x / 255 for x in rgb(h)]; c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
def cr(a, b): la, lb = sorted((lum(a), lum(b)), reverse=True); return (la + 0.05) / (lb + 0.05)
def lab(h):
    c = [x / 255 for x in rgb(h)]; c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    X = (0.4124 * c[0] + 0.3576 * c[1] + 0.1805 * c[2]) / 0.95047; Y = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; Z = (0.0193 * c[0] + 0.1192 * c[1] + 0.9505 * c[2]) / 1.08883
    f = lambda t: t ** (1 / 3) if t > 216 / 24389 else (24389 / 27 * t + 16) / 116
    return 116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))
def de2000(a, b):
    L1, a1, b1 = lab(a); L2, a2, b2 = lab(b)
    C1, C2 = math.hypot(a1, b1), math.hypot(a2, b2); Cb = (C1 + C2) / 2
    G = 0.5 * (1 - math.sqrt(Cb ** 7 / (Cb ** 7 + 25 ** 7))); a1p, a2p = a1 * (1 + G), a2 * (1 + G)
    C1p, C2p = math.hypot(a1p, b1), math.hypot(a2p, b2)
    h1p = math.degrees(math.atan2(b1, a1p)) % 360; h2p = math.degrees(math.atan2(b2, a2p)) % 360
    dL, dC = L2 - L1, C2p - C1p
    dh = 0 if C1p * C2p == 0 else (h2p - h1p if abs(h2p - h1p) <= 180 else h2p - h1p - 360 if h2p > h1p else h2p - h1p + 360)
    dH = 2 * math.sqrt(C1p * C2p) * math.sin(math.radians(dh / 2))
    Lb, Cbp = (L1 + L2) / 2, (C1p + C2p) / 2
    hb = h1p + h2p if C1p * C2p == 0 else ((h1p + h2p) / 2 if abs(h1p - h2p) <= 180 else (h1p + h2p + 360) / 2 if h1p + h2p < 360 else (h1p + h2p - 360) / 2)
    Tt = 1 - 0.17 * math.cos(math.radians(hb - 30)) + 0.24 * math.cos(math.radians(2 * hb)) + 0.32 * math.cos(math.radians(3 * hb + 6)) - 0.20 * math.cos(math.radians(4 * hb - 63))
    SL = 1 + 0.015 * (Lb - 50) ** 2 / math.sqrt(20 + (Lb - 50) ** 2); SC = 1 + 0.045 * Cbp; SH = 1 + 0.015 * Cbp * Tt
    RT = -2 * math.sqrt(Cbp ** 7 / (Cbp ** 7 + 25 ** 7)) * math.sin(math.radians(60 * math.exp(-((hb - 275) / 25) ** 2)))
    return math.sqrt((dL / SL) ** 2 + (dC / SC) ** 2 + (dH / SH) ** 2 + RT * (dC / SC) * (dH / SH))
assert abs(de2000('#FF0000', '#FF0000')) < 1e-9 and 32 < de2000('#FFFFFF', '#808080') < 34.5  # self-check: lightness-only pair, SL-weighted
RIM, SIGNAL = '#C9C3EE', '#FFD23F'
PLATES = {'tag plate #241B5E at 92%': None, 'arch chip #8E3B2E': '#8E3B2E', 'greeting chip #8E1F2A': '#8E1F2A'}
def over(c, a=0.92, fg='#241B5E'): return '#' + ''.join(f'{round(x * a + y * (1 - a)):02X}' for x, y in zip(rgb(fg), rgb(c)))
# scene colours only: sprite colours (outfits, kit, mounts) are held to NFR-107's strip rule (dE from signal) at the sprite gate, not here
COMMON = {'crimson': '#C8323A', 'crimson deep': '#8E1F2A', 'gold': '#E0A548', 'jade': '#4FCB95', 'jade deep': '#1E6B52', 'glow': '#F2A54A', 'đào': '#F2A0B8', 'mai': '#F0A33A', 'bronze': '#7A5226', 'goat': '#E8E2D2',
          'burst gold': '#EBA94A', 'burst crimson': '#C8323A', 'burst jade': '#4FCB95', 'burst silver': '#E6E9F5'}
DIRS = {
 'A': {'sky1': '#0B0E2A', 'sky2': '#10143A', 'sky3': '#171C4A', 'moon': '#F1EBD4', 'far': '#2B2F55', 'far2': '#20244A', 'strip': '#3A4066', 'strip frost': '#AEB6D2', 'fence': '#4A3226', 'track': '#A6AEC6', 'track2': '#A0A8C0', 'lane line': '#B9C2D8', 'frost': '#C8D0E4', 'sheen': '#C0C8DC', 'fore': '#5A6286', 'mist': '#C9CCE6', 'ink': '#16121E', 'wood': '#6A4430', 'stone': '#545B80', 'paper': '#EFE6D2', 'pond': '#1A2244'},
 'B': {'sky1': '#081426', 'sky2': '#0C1C33', 'sky3': '#122640', 'moon': '#EEF2F6', 'far': '#24344E', 'far2': '#1A2840', 'strip': '#2E3E58', 'strip frost': '#A8B8CE', 'fence': '#3E3A3A', 'track': '#A2B0C4', 'track2': '#9AA8BC', 'lane line': '#AEBBD0', 'frost': '#C4D0E0', 'sheen': '#BCCADA', 'fore': '#233248', 'mist': '#BFD0E2', 'water': '#0F2238', 'ink': '#101822', 'wood': '#5A4030', 'stone': '#4A5A74', 'paper': '#EAE6DA'},
 'C': {'sky': '#15131C', 'moon': '#EDE4D0', 'far': '#221E2C', 'far2': '#1B1824', 'strip': '#26222F', 'track': '#6E6878', 'track2': '#676170', 'lane line': '#BDB6C8', 'stone': '#3A3546', 'paper': '#EDE4D0', 'pond': '#1A2244', 'wood C': '#5A3A2A'},
}
fails = 0
for d, own in DIRS.items():
    print(f'\nDirection {d}: plate or rim >= 3:1, and dE2000 from {SIGNAL} >= 10 (NFR-107)')
    for n, c in {**COMMON, **own}.items():
        best = {pn: max(cr(p or over(c), c), cr(RIM, c)) for pn, p in PLATES.items()}; worst = min(best.values()); de = de2000(c, SIGNAL)
        bad = worst < 3 or de < 10; fails += bad
        if True:
            print(f"  {n:14} {c}  weakest plate-or-rim {worst:.2f}  dE {de:5.1f}{'  FAIL' if bad else ''}")
    lumsky = max(lum(c) for k, c in own.items() if k.startswith('sky')); print(f'  sky luminance max {lumsky:.4f} (<= 0.05, as A-567)'); fails += lumsky > 0.05
print('\nText pairs (>= 4.5:1)')
for n, f, b in [('greeting line A #F1EBD4 on plate', '#F1EBD4', '#241B5E'), ('greeting line B #EEF2F6 on plate', '#EEF2F6', '#241B5E'), ('greeting line C #EDE4D0 on plate', '#EDE4D0', '#241B5E'), ('white on 92% tag plate over A track', '#FFFFFF', over('#A6AEC6')),
                ('white on greeting chip #8E1F2A', '#FFFFFF', '#8E1F2A'), ('notice #9E1B12 on #FFF1EE', '#9E1B12', '#FFF1EE'),
                ('Try again #241B5E on white', '#241B5E', '#FFFFFF'), ('Trying again #3D3754 on #E6E3EF', '#3D3754', '#E6E3EF'), ('year sign #EFE6D2 on crimson deep', '#EFE6D2', '#8E1F2A')]:
    v = cr(f, b); fails += v < 4.5; print(f"  {n:38} {v:.2f}{'' if v >= 4.5 else ' FAIL'}")
print('\nNon-text: notice border #9E1B12 on #FFD9B0 (>= 3:1, SC 1.4.11)', f"{cr('#9E1B12', '#FFD9B0'):.2f}")
print('\nRed-flash share R/(R+G+B) per burst colour (WCAG saturated red at >= 0.8)')
for n, c in [(k, v) for k, v in COMMON.items() if k.startswith('burst')] + []:
    r, g, b = rgb(c); print(f'  {n:14} {c} {r / (r + g + b):.2f}')
print(f'\nFAILS: {fails}')
