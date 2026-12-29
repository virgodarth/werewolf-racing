"""Camera-view mockups with 200 runners at real engine positions (WI-20261225-03). Mockup only, nothing here ships.
Usage: .venv-art/bin/python views.py measure | draw"""
import io, json, math, pathlib, random, sys
import resvg_py
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = pathlib.Path(__file__).parent
W, H, TOP, BOT = 1280, 720, 48, 655
POS = json.loads((HERE / 'positions-60s.json').read_text())
CAST = ['seer', 'plague-doctor', 'alpha-wolf', 'little-girl', 'bloodhound']
SPAN = .15  # today's camera at 60 s: 1280 px show 15% of the course

def jit(lane, rows):  # a fixed place inside the row, from the lane number alone, as the game does today
    return ((lane // rows * 7) % 16 + .5) / 16 - .5

def view_A(pos, gap, rows=10, width=600):
    """Diagonal road, true 2:1 isometric, runs to the lower right."""
    lead = max(pos); k = W / SPAN * gap; ax, ay = 800, 415
    u, v = (.894, .447), (.894, -.447)
    out = []
    for l, p in enumerate(pos):
        a = (p - lead) * k; c = ((l % rows) + .5 + jit(l, rows)) / rows * width - width / 2
        out.append((ax + a * u[0] + c * v[0], ay + a * u[1] + c * v[1]))
    return out

def view_B(pos, gap, rows=9, width=500):
    """Wide road from above, runs left to right with a slight slope."""
    lead = max(pos); k = W / SPAN * gap; ax, ay = 850, 395
    u, v = (.985, .10), (-.45, .89)
    return [(ax + (p - lead) * k * u[0] + (((l % rows) + .5 + jit(l, rows)) / rows - .5) * width * v[0],
             ay + (p - lead) * k * u[1] + (((l % rows) + .5 + jit(l, rows)) / rows - .5) * width * v[1]) for l, p in enumerate(pos)]

ROAD_C = [(90, 190), (930, 190), (1010, 275), (930, 360), (190, 360), (110, 445), (190, 530), (1200, 530)]
def along_C(t):
    seg = [math.dist(a, b) for a, b in zip(ROAD_C, ROAD_C[1:])]; d = max(0, min(1, t)) * sum(seg)
    for (a, b), s in zip(zip(ROAD_C, ROAD_C[1:]), seg):
        if d <= s: break
        d -= s
    f = min(1, d / s); dx, dy = (b[0] - a[0]) / s, (b[1] - a[1]) / s
    return a[0] + dx * s * f, a[1] + dy * s * f, dx, dy

def view_C(pos, gap, rows=5, width=92):
    """Whole winding course in one still picture, no scrolling."""
    out = []
    for l, p in enumerate(pos):
        x, y, dx, dy = along_C(p); c = (((l % rows) + .5 + jit(l, rows)) / rows - .5) * width
        out.append((x - dy * c, y + dx * c + 8))
    return out

VIEWS = {'A': (view_A, 58), 'B': (view_B, 58), 'C': (view_C, 34)}

def crowding(pts, h, w_ratio=.72):
    """Share of runners in view whose body box overlaps another's by more than half (the measure of WI-20261225-02)."""
    w = h * w_ratio
    vis = [(x, y) for x, y in pts if -w / 2 < x < W + w / 2 and TOP < y < BOT + h]
    hit = sum(any(i != j and max(0, w - abs(x - a)) * max(0, h - abs(y - b)) > .5 * w * h for j, (a, b) in enumerate(vis)) for i, (x, y) in enumerate(vis))
    return 100 * hit / len(vis), len(vis)

def measure():
    print('view height gap  10%  30%  50%  70%  90%  mean  fewest in view')
    for name, (f, h0) in VIEWS.items():
        for h in ([h0] if name == 'C' else [58, 48]):
            for gap in ([1] if name == 'C' else [1, 2, 3]):
                rows = {q: [crowding(f(POS[s][q], gap), h) for s in POS] for q in POS['1']}
                m = [sum(r[0] for r in v) / len(v) for v in rows.values()]
                print(f"{name:>4} {h:>5} {gap:>4} " + ' '.join(f'{x:4.0f}' for x in m) + f"  {sum(m)/len(m):4.0f}  {min(r[1] for v in rows.values() for r in v)}")

# ---------- drawing ----------
def poly(pts, fill, extra=''):
    return f'<polygon points="{" ".join(f"{x:.1f},{y:.1f}" for x, y in pts)}" fill="{fill}" {extra}/>'

def house(x, y, s, seed):
    r = random.Random(seed); w, d, h = 62 * s, 50 * s, r.uniform(48, 74) * s; roof = r.uniform(50, 80) * s
    a, b, c = (x - w, y - w * .5), (x, y), (x + d, y - d * .5)
    up = lambda q, k=h: (q[0], q[1] - k)
    ap1 = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - h - roof); ap2 = (ap1[0] + d, ap1[1] - d * .5)
    ink = 'stroke="#090817" stroke-width="2.4" stroke-linejoin="round"'
    o = poly([a, b, up(b), up(a)], '#4c5383', ink) + poly([b, c, up(c), up(b)], '#26284c', ink)
    o += poly([up(a), up(b), ap1], '#5c659a', ink) + poly([up(b), up(c), ap2, ap1], '#2c2447', ink)
    o += f'<path d="M{ap1[0]},{ap1[1]} L{ap2[0]},{ap2[1]}" stroke="#a9c3f0" stroke-width="2.6"/><path d="M{up(a)[0]},{up(a)[1]} L{ap1[0]},{ap1[1]}" stroke="#a9c3f0" stroke-width="2.2"/>'
    for t in (.28, .68):  # lit windows on the near walls
        px, py = b[0] + d * t, b[1] - d * .5 * t - h * .45
        o += f'<ellipse cx="{px}" cy="{py-6*s}" rx="{17*s}" ry="{20*s}" fill="#ffb648" opacity=".16"/>' + poly([(px - 5*s, py + 2.5*s), (px + 5*s, py - 2.5*s), (px + 5*s, py - 16*s), (px, py - 22*s), (px - 5*s, py - 11*s)], '#ffc65c', 'stroke="#090817" stroke-width="1.8"')
    px, py = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    return o + poly([(px - 8*s, py - 4*s), (px + 8*s, py + 4*s), (px + 8*s, py - 22*s), (px, py - 34*s), (px - 8*s, py - 30*s)], '#1b1733', 'stroke="#090817" stroke-width="2"')

def tree(x, y, s, seed):
    r = random.Random(seed); o = ''
    def br(x, y, a, l, w):
        nonlocal o
        x2, y2 = x + math.cos(a) * l, y - math.sin(a) * l
        o += f'<path d="M{x:.1f},{y:.1f} L{x2:.1f},{y2:.1f}" stroke="#15122b" stroke-width="{w:.1f}" stroke-linecap="round"/><path d="M{x-w*.3:.1f},{y:.1f} L{x2-w*.3:.1f},{y2:.1f}" stroke="#7d93c9" stroke-width="{w*.2:.1f}"/>'
        if w > 2:
            for d in (r.uniform(.3, .7), -r.uniform(.3, .7)): br(x2, y2, a + d, l * .72, w * .62)
    br(x, y, 1.57 + r.uniform(-.1, .1), 32 * s, 9 * s); return o

def lamp(x, y):
    return f'<ellipse cx="{x}" cy="{y}" rx="46" ry="20" fill="#ffb648" opacity=".16"/><path d="M{x},{y} v-46" stroke="#0b0a1a" stroke-width="5"/><circle cx="{x}" cy="{y-54}" r="24" fill="#ffb648" opacity=".22"/><rect x="{x-6}" y="{y-63}" width="12" height="17" rx="2" fill="#ffd67c" stroke="#0b0a1a" stroke-width="2.6"/><path d="M{x-9},{y-63} L{x},{y-73} L{x+9},{y-63} Z" fill="#0b0a1a"/>'

def stone(x, y): return f'<path d="M{x-9},{y} v-16 q9,-14 18,0 v16 Z" fill="#737ca8" stroke="#090817" stroke-width="2.2"/><path d="M{x-8},{y-16} q8,-12 15,-2" fill="none" stroke="#c5d8f7" stroke-width="2"/>'

def road_poly(name):
    if name == 'A':
        f = lambda a, c: (800 + a * .894 + c * .894, 415 + a * .447 - c * .447); w, rows = 330, 10; far = 1600
    else:
        f = lambda a, c: (850 + a * .985 - .45 * c, 395 + a * .10 + .89 * c); w, rows = 270, 9; far = 1400
    o = poly([f(-far, -w - 16), f(far, -w - 16), f(far, w + 16), f(-far, w + 16)], '#171a38') + poly([f(-far, -w), f(far, -w), f(far, w), f(-far, w)], '#424a78')
    r = random.Random(4)
    for _ in range(620):  # cobbles that follow the ground
        a, c = r.uniform(-far, far), r.uniform(-w, w - 12); l = r.uniform(12, 24)
        o += poly([f(a, c), f(a + l, c), f(a + l, c + 11), f(a, c + 11)], r.choice(['#4a5386', '#3b426d', '#525c92']))
    for i in range(1, rows):
        c = -w + 2 * w * i / rows; (x1, y1), (x2, y2) = f(-far, c), f(far, c)
        o += f'<path d="M{x1:.0f},{y1:.0f} L{x2:.0f},{y2:.0f}" stroke="#9fb2e0" stroke-width="1.6" stroke-dasharray="26 22" opacity=".5"/>'
    for c in (-w, w):
        (x1, y1), (x2, y2) = f(-far, c), f(far, c); o += f'<path d="M{x1:.0f},{y1:.0f} L{x2:.0f},{y2:.0f}" stroke="#c9dcff" stroke-width="4"/>'
    return o, f, w

def scene(name):
    o = f'<defs><radialGradient id="m" cx=".2" cy=".1" r="1.1"><stop offset="0" stop-color="#46588f"/><stop offset=".5" stop-color="#252d58"/><stop offset="1" stop-color="#12132d"/></radialGradient></defs><rect width="{W}" height="{H}" fill="url(#m)"/>'
    r = random.Random(9)
    for _ in range(260):
        x, y = r.uniform(0, W), r.uniform(TOP, BOT); o += f'<path d="M{x:.0f},{y:.0f} l3,-7 l3,7" stroke="#5c74ad" stroke-width="1.5" fill="none" opacity=".45"/>'
    items = []
    if name == 'C':
        d = 'M' + ' L'.join(f'{x},{y}' for x, y in ROAD_C)
        for w, c in ((116, '#c9dcff'), (108, '#424a78')): o += f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round"/>'
        o += f'<path d="{d}" fill="none" stroke="#9fb2e0" stroke-width="1.6" stroke-dasharray="20 18" opacity=".55"/>'
        items = [(275, 'h', 330, .62), (282, 'h', 560, .7), (276, 't', 760, .8), (448, 'h', 470, .66), (452, 'h', 760, .7), (445, 't', 940, .9), (640, 'h', 420, .62), (645, 't', 180, .9), (640, 'h', 900, .7), (430, 'h', 1190, .8), (120, 't', 60, .7), (640, 's', 640, 1), (278, 's', 440, 1), (450, 'l', 350, 1), (280, 'l', 860, 1), (640, 'l', 1060, 1)]
        items = [(y, k, x, s) for y, k, x, s in items]
    else:
        rd, f, w = road_poly(name); o += rd
        if name == 'A':
            for a in range(-1000, 1100, 170): items += [(*reversed(f(a, w + 62)), 'h', 1)]; items += [(*reversed(f(a + 85, w + 30)), 'l', 1)]
            for a in range(-500, 700, 150): items += [(*reversed(f(a, -w - 120)), 't' if a % 300 else 'h', 1.05)]; items += [(*reversed(f(a + 60, -w - 48)), 's', 1)]
        else:
            for a in range(-1000, 700, 150): items += [(*reversed(f(a, -w - 24)), 'h', .82)]; items += [(*reversed(f(a + 78, -w - 14)), 'l', 1)]
            for a in range(-800, 700, 170): items += [(*reversed(f(a, w + 34)), 's' if a % 340 else 't', .8)]
        items = [(y, k, x, s) for y, x, k, s in items]
    for i, (y, k, x, s) in enumerate(sorted(items)):
        o += {'h': lambda: house(x, y, s, i), 't': lambda: tree(x, y, s, i), 'l': lambda: lamp(x, y), 's': lambda: stone(x, y)}[k]()
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W*2}" height="{H*2}">{o}</svg>'
    return Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=svg)))).convert('RGBA')

def draw(name, gap, h, q='0.3', seed='3', out=None):
    f, _ = VIEWS[name]; img = scene(name); pts = f(POS[seed][q], gap); pos = POS[seed][q]
    sprites = {n: Image.open(HERE.parent / 'code' / f'{n}.png') for n in CAST}
    cell = round(h * 240 / 205 * 2)  # the figure fills about 205 of the 240 units
    spr = {n: im.resize((cell, cell), Image.LANCZOS) for n, im in sprites.items()}
    lead = pos.index(max(pos)); dr = ImageDraw.Draw(img, 'RGBA')
    for l in sorted(range(200), key=lambda l: pts[l][1]):
        x, y = pts[l][0] * 2, pts[l][1] * 2
        dr.ellipse((x - h * .62, y - h * .17, x + h * .62, y + h * .17), fill=(6, 6, 20, 120))
        if l == lead: dr.ellipse((x - h * .9, y - h * .3, x + h * .9, y + h * .3), outline='#FFD23F', width=6)
        img.alpha_composite(spr[CAST[(l * 7 + l // 5) % 5]], (max(0, round(x - cell / 2)), max(0, round(y - cell * .95)))) if -cell / 2 < x < W * 2 + cell / 2 and x - cell / 2 < W * 2 and y > 0 else None
    mist = Image.new('RGBA', img.size); md = ImageDraw.Draw(mist); r = random.Random(2)
    for _ in range(26):
        x, y, a = r.uniform(0, W * 2), r.uniform(200, BOT * 2), r.uniform(200, 460); md.ellipse((x - a, y - a * .16, x + a, y + a * .16), fill=(190, 208, 245, 34))
    img.alpha_composite(mist.filter(ImageFilter.GaussianBlur(46)))
    dr = ImageDraw.Draw(img, 'RGBA'); fnt = lambda s: ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf', s)
    dr.rectangle((0, 0, W * 2, TOP * 2), fill='#12132d'); dr.rectangle((0, BOT * 2, W * 2, H * 2), fill='#12132d')
    dr.text((24, 20), 'MA SÓI RACE', font=fnt(46), fill='#FFD23F'); dr.text((430, 8), '0:40', font=fnt(76), fill='#fff')
    dr.rounded_rectangle((520, 1364, 2400, 1372), 4, fill='#4a5386'); dr.ellipse((520 + 1880 * float(q) - 14, 1354, 520 + 1880 * float(q) + 14, 1382), fill='#FFD23F')
    order = sorted(range(200), key=lambda l: -pos[l])
    dr.rounded_rectangle((2150, 116, 2540, 640), 18, fill=(18, 19, 45, 225), outline='#6d7bb5', width=3); dr.text((2176, 128), 'Top 10', font=fnt(38), fill='#FFD23F')
    for i, l in enumerate(order[:10]): dr.text((2176, 180 + i * 44), f'{i+1:>2}  Người chạy {l+1:03}', font=fnt(29), fill='#e8ecff')
    placed = []
    for l in order[:14]:
        x, y = pts[l][0] * 2, pts[l][1] * 2 - h * 2 - 26; box = (x - 88, y - 20, x + 88, y + 20)
        if any(not (box[2] < b[0] or box[0] > b[2] or box[3] < b[1] or box[1] > b[3]) for b in placed) or box[2] > 2140 and y < 660: continue
        placed.append(box); dr.rounded_rectangle(box, 9, fill='#FFD23F' if l == lead else (18, 19, 45, 215)); dr.text((x, y), f'Người chạy {l+1:03}', font=fnt(25), fill="#12132d" if l == lead else '#fff', anchor='mm')
    img.convert('RGB').resize((1920, 1080), Image.LANCZOS).save(out or HERE / f'view-{name}.png')

if __name__ == '__main__':
    if sys.argv[1] == 'measure': measure()
    else: draw('A', 2, 54); draw('B', 2, 54); draw('C', 1, 34)
