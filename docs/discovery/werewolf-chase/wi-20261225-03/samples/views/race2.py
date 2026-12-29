"""Race view after Virgo's design (request-3.md): stone tiles, moody scene, light only from lanterns and spells.
Mockup, nothing here ships. Usage: race2.py <dir with converted roles> <out.png>"""
import json, pathlib, random, sys
from PIL import Image, ImageDraw, ImageFilter
import views as v
src, out = pathlib.Path(sys.argv[1]), sys.argv[2]
ids = [r['id'] for r in json.loads((v.HERE.parents[2] / 'role-roster-195.json').read_text())['roles']]
deal = ids[:]; random.Random(3).shuffle(deal); deal += deal[:5]                       # a stand-in deal, not the engine's
frames = {l: src / deal[l] / f'run-0{(l * 3) % 8}.png' for l in range(200)}
v.VIEWS['B'] = (lambda pos, gap: v.view_B(pos, gap, rows=5), 54)
AMBER, CYAN, VIOLET = '#ffb13d', '#4fe6d4', '#b678ff'

def road_poly(name):
    f = lambda a, c: (850 + a * .985 - .45 * c, 395 + a * .10 + .89 * c); w, far, r = 270, 1400, random.Random(4)
    o = v.poly([f(-far, -w - 14), f(far, -w - 14), f(far, w + 14), f(-far, w + 14)], '#191c2a')
    base = [(70, 75, 93), (76, 81, 99), (66, 70, 88), (73, 77, 97), (80, 84, 101)]
    for i in range(-24, 24):                                    # stone tiles, half a row deep
        for j in range(10):
            a, c, s = i * 58 + (29 if j % 2 else 0), -w + j * 54, r.choice(base); col = '#%02x%02x%02x' % s
            hi = '#%02x%02x%02x' % tuple(min(255, k + 16) for k in s)
            o += v.poly([f(a, c), f(a + 58, c), f(a + 58, c + 54), f(a, c + 54)], col, 'stroke="#2b2f41" stroke-width="1.5"')
            (x1, y1), (x2, y2), (x3, y3) = f(a + 2, c + 52), f(a + 2, c + 2), f(a + 56, c + 2)
            o += f'<path d="M{x1:.0f},{y1:.0f} L{x2:.0f},{y2:.0f} L{x3:.0f},{y3:.0f}" fill="none" stroke="{hi}" stroke-width="1" opacity=".55"/>'
            if r.random() < .13: x, y = f(a + r.uniform(8, 40), c + r.uniform(8, 40)); o += f'<path d="M{x:.0f},{y:.0f} l{r.uniform(6,14):.0f},{r.uniform(2,9):.0f} l{r.uniform(3,10):.0f},{r.uniform(-4,5):.0f}" fill="none" stroke="#2b2f41" stroke-width="1.3"/>'
    for i in range(1, 5):                                       # the five rows
        (x1, y1), (x2, y2) = f(-far, -w + 108 * i), f(far, -w + 108 * i); o += f'<path d="M{x1:.0f},{y1:.0f} L{x2:.0f},{y2:.0f}" stroke="#a9b0c4" stroke-width="2" stroke-dasharray="30 28" opacity=".45"/>'
    for c in (-w, w): (x1, y1), (x2, y2) = f(-far, c), f(far, c); o += f'<path d="M{x1:.0f},{y1:.0f} L{x2:.0f},{y2:.0f}" stroke="#9aa3bb" stroke-width="5"/>'
    return o, f, w

def flame(x, y, col):                                           # a brazier with a coloured flame
    return f'<ellipse cx="{x}" cy="{y}" rx="60" ry="24" fill="{col}" opacity=".12"/><circle cx="{x}" cy="{y-34}" r="34" fill="{col}" opacity=".14"/><path d="M{x-10},{y-20} h20 l-5,20 h-10 Z" fill="#23263a" stroke="#14101C" stroke-width="2.4"/><path d="M{x},{y-56} q14,18 7,30 q-7,9 -14,0 q-7,-12 7,-30 Z" fill="{col}" stroke="#14101C" stroke-width="1.6"/><path d="M{x},{y-42} q6,9 3,15 q-3,4 -6,0 q-3,-6 3,-15 Z" fill="#fff" opacity=".75"/>'
_lamp = v.lamp; n = [0]
def lamp(x, y): n[0] += 1; return _lamp(x, y) if n[0] % 3 else flame(x, y, CYAN if n[0] % 2 else VIOLET)
def stone(x, y): return f'<path d="M{x-10},{y} v-18 q10,-15 20,0 v18 Z" fill="#565c72" stroke="#14101C" stroke-width="2.4"/><path d="M{x-9},{y-18} q9,-13 17,-2" fill="none" stroke="#aab6cf" stroke-width="2"/>'
source = pathlib.Path(v.__file__).read_text(); part = lambda a, b: source[source.index(a):source.index(b)]
house = part('def house(', 'def tree(')
for a, b in (('#4c5383', '#434960'), ('#26284c', '#262a3b'), ('#5c659a', '#4e556d'), ('#2c2447', '#2a2735'), ('#a9c3f0', '#9fb0cc'), ('#1b1733', '#171927'), ('#090817', '#14101C')): house = house.replace(a, b)
scene = part('def scene(', 'def draw(')
for a, b in (('#46588f', '#3a4260'), ('#252d58', '#20253a'), ('#12132d', '#11131f'), ('#5c74ad', '#4e5a72')): scene = scene.replace(a, b)
draw = part('def draw(', 'if __name__')
for a, b in (("sprites = {n: Image.open(HERE.parent / 'code' / f'{n}.png') for n in CAST}", 'sprites = {l: Image.open(frames[l]).convert("RGBA") for l in range(200)}'), ('spr[CAST[(l * 7 + l // 5) % 5]]', 'spr[l]'),
             ('cell = round(h * 240 / 205 * 2)', 'cell = round(h * 256 / 214 * 2)'), ('cell * .95', 'cell * .955'), ('#12132d', '#141624'), ('(190, 208, 245, 34)', '(150, 162, 190, 26)'), ('x - 88, y - 20, x + 88', 'x - 98, y - 20, x + 98'), ('#6d7bb5', '#5d6680')):
    assert a in draw, a; draw = draw.replace(a, b)
ns = v.__dict__; ns.update(frames=frames, road_poly=road_poly, lamp=lamp, stone=stone)
for code in (house, scene, draw): exec(code, ns)
ns['draw']('B', 2, 54, out=out)
