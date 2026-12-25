"""WCAG 2.2 contrast checks for the WI-20261223-01 design tokens (run: python3 contrast.py)."""
def lum(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16) / 255 for i in (0, 2, 4)]
    c = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
def cr(a, b):
    la, lb = sorted((lum(a), lum(b)), reverse=True); return (la + 0.05) / (lb + 0.05)
RIM = '#C9C3EE'
PLATES = {'tag/marker plate #241B5E': '#241B5E', 'arch chip #8E3B2E': '#8E3B2E', 'greeting chip #1E5A36': '#1E5A36'}
NEW = {
 'moon': '#F4EFD8', 'moon shade': '#D9D2B4', 'bright star': '#FFF6D6', 'window': '#F2A54A',
 'sleigh body': '#B3262B', 'sleigh runner': '#C9A24A', 'santa suit': '#C42B2B', 'santa trim': '#F4F8FF', 'santa face': '#E8B89A',
 'reindeer': '#8A5A3C', 'antler': '#D8C3A0', 'harness': '#3A1E14',
 'sack': '#5A3A26', 'banner board': '#1E5A36', 'snowman': '#F4F8FF', 'coal': '#2A2233', 'carrot': '#A8521A',
 'present red': '#C0392B', 'present green': '#2E7D4F', 'present blue': '#3A5BA0', 'ribbon': '#F4F8FF',
 'cane red': '#C42B2B', 'bell brass': '#C9A24A', 'big tree': '#1E5A36', 'ornament blue': '#6FC0FF', 'ornament green': '#4AD06A',
}
fails = 0
print('Arena: each new colour vs each plate; pass when the plate or its #C9C3EE rim reaches 3:1 (NFR-92)')
for n, c in NEW.items():
    row = []
    for pn, p in PLATES.items():
        best = max(cr(p, c), cr(RIM, c)); ok = best >= 3; fails += not ok
        row.append(f"{pn.split()[0]} {cr(p,c):.2f}/{cr(RIM,c):.2f}{'' if ok else ' FAIL'}")
    print(f"  {n:15} {c}  " + ' | '.join(row))
print('\nText pairs (>= 4.5:1, SC 1.4.3)')
TEXT = [('white on greeting chip', '#FFFFFF', '#1E5A36'), ('white on arch chip', '#FFFFFF', '#8E3B2E'),
        ('greeting line #FFFFFF on plate', '#FFFFFF', '#241B5E'), ('greeting line #241B5E on sky #FFD9B0', '#241B5E', '#FFD9B0'),
        ('greeting line #8E3B2E on sky #FFD9B0', '#8E3B2E', '#FFD9B0'), ('ink #2A2233 on sky', '#2A2233', '#FFD9B0'),
        ('greeting #F4EFD8 on plate', '#F4EFD8', '#241B5E'), ('tag text white on tag plate', '#FFFFFF', '#241B5E'),
        ('greeting #1E5A36 on sky #FFD9B0', '#1E5A36', '#FFD9B0'), ('star lantern text #241B5E on #FFF6D6', '#241B5E', '#FFF6D6')]
for n, f, b in TEXT:
    v = cr(f, b); fails += v < 4.5; print(f"  {n:40} {v:.2f}{'' if v >= 4.5 else ' FAIL'}")
print('\nDécor vs screen ground, non-text (informative, décor is aria-hidden and decorative, SC 1.4.11 does not apply)')
for n, f, b in [('moon on plate', '#F4EFD8', '#241B5E'), ('window on plate', '#F2A54A', '#241B5E'), ('roof #3A2F7A on plate', '#3A2F7A', '#241B5E'), ('snow cap on plate', '#F4F8FF', '#241B5E'), ('roof #3A2F7A on sky', '#3A2F7A', '#FFD9B0')]:
    print(f"  {n:40} {cr(f,b):.2f}")
print(f'\nFAILS: {fails}')
