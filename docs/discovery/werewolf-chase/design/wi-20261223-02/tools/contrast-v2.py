"""Design revision 2 checks (run: python3 contrast-v2.py): NFR-134 for the colours New Year adds in code (track, lane lines,
UI ornaments, fireworks, finish burst, chips), and text pairs of the race UI. Image layers are measured on the board instead."""
exec(open(__file__.replace('contrast-v2.py', 'contrast.py')).read().split('RIM, SIGNAL')[0])
RIM, SIGNAL, PLATE = '#C9C3EE', '#FFD23F', '#241B5E'
def over(c, a=0.92, fg=PLATE): return '#' + ''.join(f'{round(x * a + y * (1 - a)):02X}' for x, y in zip(rgb(fg), rgb(c)))
fails = 0
print('Track colours: 92% tag plate or rim >= 3:1, and the leader tag (signal, plate edge) >= 3:1 by its better side; dE from signal >= 10')
for n, c in [('track', '#C8704F'), ('track 2', '#C06A4A'), ('track speck', '#B5603F'), ('lane line', '#FFF2D5')]:
    t = max(cr(over(c), c), cr(RIM, c)); m = max(cr(SIGNAL, c), cr(PLATE, c)); de = de2000(c, SIGNAL); bad = t < 3 or m < 3 or de < 10; fails += bad
    print(f"  {n:12} {c}  tag {t:.2f}  leader mark {m:.2f}  dE {de:.1f}{'  FAIL' if bad else ''}")
print('\nColours New Year adds in code: dE from signal >= 10 (NFR-134)')
for n, c in [('ny.gold (Golden Yellow shifted from #FFCA3A)', '#F4A93A'), ('mai corner dark', '#E8902A'), ('ny.peach', '#FFADBD'), ('peach dark', '#F27A9A'), ('ny.red (lì xì)', '#E63946'), ('ny.ivory', '#FFF2D5'), ('ny.outline', '#603B32'),
             ('burst gold', '#EBA94A'), ('burst crimson', '#C8323A'), ('burst jade', '#4FCB95'), ('burst silver', '#E6E9F5'), ('ny.chip', '#8E1F2A'), ('dusk tint', '#2A1A5E')]:
    de = de2000(c, SIGNAL); fails += de < 10; print(f"  {n:46} {c}  dE {de:5.1f}{'  FAIL' if de < 10 else ''}")
print(f"  (prompt Golden Yellow #FFCA3A is dE {de2000('#FFCA3A', SIGNAL):.1f}: not used)")
print('\nText and UI pairs (text >= 4.5:1, borders >= 3:1)')
for n, f, b, need in [('panel label white on plate', '#FFFFFF', PLATE, 4.5), ('panel clock signal on plate', SIGNAL, PLATE, 4.5), ('banner text white on plate', '#FFFFFF', PLATE, 4.5),
                      ('Top 10 rows white on 92% plate over track', '#FFFFFF', over('#C8704F'), 4.5), ('Top 10 title signal on 92% plate over wall #F8A334', SIGNAL, over('#F8A334'), 4.5),
                      ('gold border on plate (inner edge)', '#F4A93A', PLATE, 3), ('gold border vs wall #F8A334 (outer edge; plate side carries it)', '#F4A93A', '#F8A334', 0),
                      ('greeting chip white on #8E1F2A', '#FFFFFF', '#8E1F2A', 4.5), ('setup greeting #FFF2D5 on plate', '#FFF2D5', PLATE, 4.5), ('scenery notice #9E1B12 on #FFF1EE', '#9E1B12', '#FFF1EE', 4.5)]:
    v = cr(f, b); bad = v < need; fails += bad; print(f"  {n:62} {v:.2f}{'  FAIL' if bad else ''}")
print(f'\nFAILS: {fails}')
