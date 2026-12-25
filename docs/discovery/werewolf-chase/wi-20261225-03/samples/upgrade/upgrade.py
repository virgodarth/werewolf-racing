"""Trial: turn the 195 existing rigs into the new look without redrawing them (WI-20261225-03). Nothing here ships.
Usage: .venv-art/bin/python upgrade.py <out dir> <polish|chibi> <clips> <role id>...|all"""
import copy, json, math, os, pathlib, re, subprocess, sys
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parents[6]
RIG = pathlib.Path.home() / '.claude/plugins/cache/agent-sprite-forge/agent-sprite-forge/0.6.0/skills/codeart2d/scripts/rig_animate.py'
NS = 'http://www.w3.org/2000/svg'; ET.register_namespace('', NS)
CORE = {'hips', 'torso', 'head', 'arm_f', 'arm_b', 'thigh_f', 'thigh_b'}
FOOT = 61.0
INK = '#14101C'

def convert(role, mode, out):
    """Body scaled about the feet, head scaled about the neck. Joints, ids, colours, parts and clip names stay."""
    src = ROOT / f'public/art/sprites/{role}'
    tree = ET.parse(src / f'{role}.rig.svg'); root = tree.getroot(); anim = json.loads((src / f'{role}.anim.json').read_text())
    s, wide, k = (.70, 1.36, 2.2) if mode == 'chibi' else (1.0, 1.0, 1.0)   # body height, extra body width, head size over body
    old = root.get('data-outline') or '#2a1a14'
    root.set('data-outline', INK)
    for st in root.iter(f'{{{NS}}}style'): st.text = re.sub(r'(\.c-out\s*\{[^}]*stroke:)[^;}]+', r'\g<1>' + INK, st.text)
    parent = {c: p for p in root.iter() for c in p}
    head = next(g for g in root.iter() if g.get('id') == 'head'); nx, ny = map(float, head.get('data-pivot').split())
    B = (s * wide, 32 - 32 * s * wide, FOOT - FOOT * s, s)     # x' = m0 x + m1, y' = m3 y + m2
    hx, hy = B[0] * nx + B[1], B[3] * ny + B[2]
    H = (s * k, hx - s * k * nx, hy - s * k * ny, s * k)
    heads = {head} | {g for g in root.iter() if g.get('data-pivot') and g.get('id') not in CORE and parent[g].get('id') in ('torso', 'hips', 'root')
                      and float(g.get('data-pivot').split()[1]) <= ny - 1}   # hoods, hair and veils hung on the torso
    def walk(e, m):
        for c in list(e):
            mm = H if c in heads else m
            if c.tag == f'{{{NS}}}g':
                if c.get('data-pivot'):
                    x, y = map(float, c.get('data-pivot').split()); c.set('data-pivot', f'{mm[0]*x+mm[1]:.3f} {mm[3]*y+mm[2]:.3f}')
                walk(c, mm)
            elif c.tag != f'{{{NS}}}style' and mode == 'chibi':
                t = f'matrix({mm[0]:.4f} 0 0 {mm[3]:.4f} {mm[1]:.4f} {mm[2]:.4f})'
                c.set('transform', f"{t} {c.get('transform')}" if c.get('transform') else t)
                c.set('style', f'stroke-width:{(.95 if mm is H else .85)/math.sqrt(mm[0]*mm[3]):.3f}')
    walk(root, B)
    n_eyes = 0
    for e in list(head.iter()):                                  # small ink marks on the face are the eyes
        if 'c-ink' not in (e.get('class') or '').split() or e not in parent: continue
        v = lambda a, d=0: float(e.get(a, d))
        if e.tag.endswith('rect'): x, y, w, h = v('x'), v('y'), v('width'), v('height')
        elif e.tag.endswith('circle'): x, y, w, h = v('cx') - v('r'), v('cy') - v('r'), 2 * v('r'), 2 * v('r')
        elif e.tag.endswith('ellipse'): x, y, w, h = v('cx') - v('rx'), v('cy') - v('ry'), 2 * v('rx'), 2 * v('ry')
        else: continue
        if not (.9 <= w <= 2.6 and 1.2 <= h <= 3.6 and h >= w * .8): continue
        g = 1.5 if mode == 'chibi' else 1.0; cx, cy, rx, ry = x + w / 2, y + h / 2, max(w, 1.4) * .5 * g, h * .5 * g
        i = list(parent[e]).index(e); z = e.get('data-z'); common = {k2: e.get(k2) for k2 in ('transform', 'data-z') if e.get(k2)}
        new = [ET.Element(f'{{{NS}}}ellipse', {'cx': f'{cx:.2f}', 'cy': f'{cy:.2f}', 'rx': f'{rx:.2f}', 'ry': f'{ry:.2f}', 'fill': INK, **common}),
               ET.Element(f'{{{NS}}}ellipse', {'cx': f'{cx-rx*.2:.2f}', 'cy': f'{cy-ry*.38:.2f}', 'rx': f'{rx*.42:.2f}', 'ry': f'{ry*.34:.2f}', 'fill': '#ffffff', **common})]
        parent[e].remove(e)
        for j, q in enumerate(new): parent_i = i + j; parent[e].insert(parent_i, q)
        n_eyes += 1
    if s != 1:
        for c in anim['clips'].values():
            for t in c['tracks'].values():
                for key in t.get('translate', []):
                    if isinstance(key[1], list): key[1] = [round(v * s, 3) for v in key[1]]
            for leg in c.get('ik', {}).values():
                g = leg.get('gait', {})
                if 'lift' in g: g['lift'] *= s
                if 'x' in g: g['x'] = round(32 + (g['x'] - 32) * s * wide, 3)
            if 'stride_world_units' in c: c['stride_world_units'] *= s
    d = out / role; d.mkdir(parents=True, exist_ok=True)
    tree.write(d / f'{role}.rig.svg'); (d / f'{role}.anim.json').write_text(json.dumps(anim))
    return d, n_eyes

def light(im):
    """Cool shade at the lower right, pale moonlit rim at the upper left, dark ink around the whole figure."""
    n = im.width; u = n / 256
    a = np.asarray(im.convert('RGBA')).astype(float) / 255; A = a[..., 3]
    sh = lambda m, dx, dy: np.roll(np.roll(m, round(dy * u), 0), round(dx * u), 1)
    img = lambda m: Image.fromarray((np.clip(m, 0, 1) * 255).astype('uint8'))
    inner = np.asarray(img((A > .6) * 1.).filter(ImageFilter.MinFilter(2 * round(2.5 * u) + 1))) / 255
    rim = np.clip(inner - sh(inner, 3, 3), 0, 1) * .8
    shade = np.asarray(img(np.clip(inner - sh(inner, -9, -7), 0, 1)).filter(ImageFilter.GaussianBlur(2.5 * u))) / 255 * inner * .5
    lum = a[..., :3].mean(-1, keepdims=True); rgb = lum + (a[..., :3] - lum) * 1.08          # keep the palette, a touch richer
    rgb = rgb * (1 - shade[..., None]) + np.array([.10, .10, .28]) * shade[..., None]
    rgb = rgb * (1 - rim[..., None]) + np.array([.80, .90, 1.]) * rim[..., None]
    o = Image.fromarray((np.clip(np.dstack([rgb, A]), 0, 1) * 255).astype('uint8'), 'RGBA')
    ink = Image.new('RGBA', im.size, INK); ink.putalpha(img((A > .5) * 1.).filter(ImageFilter.MaxFilter(2 * round(1.2 * u) + 1)).filter(ImageFilter.GaussianBlur(.5 * u)))
    ink.alpha_composite(o); return ink

def one(args):
    role, mode, clips, out = args
    try:
        d, eyes = convert(role, mode, out)
        r = subprocess.run([sys.executable, str(RIG), '--rig', str(d / f'{role}.rig.svg'), '--anim', str(d / f'{role}.anim.json'), '--route', 'vector', '--zoom', '4',
                            '--clips', clips, '--outline', 'none', '--output-dir', str(d / 'r')], capture_output=True, text=True)
        rep = d / 'r/rig-report.json'                                # exit 4: frames are published, a check failed
        if not rep.exists(): return role, 'error', (r.stderr or r.stdout).strip()[-220:], eyes
        m = re.search(r'QA status fail: (.*?) \(see', r.stderr); q = {'qa': 'fail' if m else 'pass', 'failed_checks': m[1].split(',') if m else []}
        for f in (d / 'r/frames').glob('*.png'): light(Image.open(f)).save(d / f.name)
        return role, q['qa'], ','.join(map(str, q['failed_checks']))[:200], eyes
    except Exception as e: return role, 'error', repr(e)[:200], 0

if __name__ == '__main__':
    out, mode, clips = pathlib.Path(sys.argv[1]).resolve(), sys.argv[2], sys.argv[3]
    ids = sys.argv[4:] if sys.argv[4] != 'all' else [r['id'] for r in json.loads((ROOT / 'docs/discovery/werewolf-chase/role-roster-195.json').read_text())['roles']]
    with ThreadPoolExecutor(max(2, (os.cpu_count() or 4) - 4)) as ex: res = list(ex.map(one, [(i, mode, clips, out) for i in ids]))
    (out / 'result.json').write_text(json.dumps([dict(zip(('role_id', 'qa', 'note', 'eyes'), r)) for r in res], indent=0))
    import collections; print(mode, collections.Counter(r[1] for r in res), 'roles with no eye found:', sum(r[3] == 0 for r in res)); print([r for r in res if r[1] != 'pass'][:6])
