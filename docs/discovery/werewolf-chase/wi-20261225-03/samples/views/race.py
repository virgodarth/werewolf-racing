"""The upgraded characters on the wide road, 5 rows as today (WI-20261225-03). Usage: race.py <dir with converted roles> <out.png>"""
import json, pathlib, random, sys
from PIL import Image
import views as v
src, out = pathlib.Path(sys.argv[1]), sys.argv[2]
ids = [r['id'] for r in json.loads((v.HERE.parents[2] / 'role-roster-195.json').read_text())['roles']]
deal = ids[:]; random.Random(3).shuffle(deal); deal += deal[:5]                       # a stand-in deal, not the engine's
v.VIEWS['B'] = (lambda pos, gap: v.view_B(pos, gap, rows=5), 54)
frames = {(l): src / deal[l] / f'run-0{(l * 3) % 8}.png' for l in range(200)}
class Cast(dict):
    def __missing__(self, l): self[l] = Image.open(frames[l]).convert('RGBA'); return self[l]
code = pathlib.Path(v.__file__).read_text()
code = code[code.index('def draw('):code.index("if __name__")]
code = code.replace("sprites = {n: Image.open(HERE.parent / 'code' / f'{n}.png') for n in CAST}", 'sprites = {l: Image.open(frames[l]).convert("RGBA") for l in range(200)}')
code = code.replace('spr[CAST[(l * 7 + l // 5) % 5]]', 'spr[l]').replace('cell = round(h * 240 / 205 * 2)', 'cell = round(h * 256 / 214 * 2)').replace('cell * .95', 'cell * .955')
road = pathlib.Path(v.__file__).read_text(); road = road[road.index('def road_poly('):road.index('def scene(')].replace('w, rows = 270, 9', 'w, rows = 270, 5')
ns = v.__dict__; ns['frames'] = frames; exec(road, ns); exec(code, ns); ns['draw']('B', 2, 54, out=out)
