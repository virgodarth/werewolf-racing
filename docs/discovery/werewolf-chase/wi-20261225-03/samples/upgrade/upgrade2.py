"""Trial 2: the same converter matched to Virgo's design (request-3.md): faces turned to the viewer, muted colours,
slate-indigo shade, amber, cyan and violet glows (WI-20261225-03). Nothing here ships.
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
    n_eyes = face(head, parent, mode)
    glow = accents(root)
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
    (d / 'glow.json').write_text(json.dumps(glow)); return d, n_eyes

def box(e):
    v = lambda a, d=0: float(e.get(a, d))
    if e.tag.endswith('rect'): return v('x'), v('y'), v('width'), v('height')
    if e.tag.endswith('circle'): return v('cx') - v('r'), v('cy') - v('r'), 2 * v('r'), 2 * v('r')
    if e.tag.endswith('ellipse'): return v('cx') - v('rx'), v('cy') - v('ry'), 2 * v('rx'), 2 * v('ry')

def face(head, parent, mode):
    """Small ink marks on the face are the eyes. A round human face gets a pair, so it looks toward the viewer."""
    skull = next((e for e in head if e.tag.split('}')[1] in ('circle', 'ellipse', 'path')), None)
    cls = lambda e: set((e.get('class') or '').split())
    x, y, w, h = box(skull) if skull.tag.split('}')[1] != 'path' else (0, 0, 0, 0)
    human = w > 8 and not cls(skull) & {'c-fur', 'c-feather'}
    marks = []
    for e in list(head):
        if not cls(e) & {'c-ink', 'c-hollow', 'c-eye'} or not box(e): continue
        ex, ey, ew, eh = box(e)
        if human and .9 <= ew <= 3 and .6 <= eh <= 3.6 and x + w * .55 < ex + ew / 2 and y + h * .3 < ey + eh / 2 < y + h * .72: marks.append(e)
    if not marks: return 0
    e = marks[0]; colour = None if 'c-eye' not in cls(e) else 'c-eye'
    common = {k: e.get(k) for k in ('transform',) if e.get(k)}; z = max(float(m.get('data-z') or 41) for m in marks); common['data-z'] = f'{z:g}'
    r, cx, cy = w / 2, x + w / 2, y + h / 2
    for m in marks: head.remove(m)
    ell = lambda px, py, rx, ry, **k: ET.SubElement(head, f'{{{NS}}}ellipse', {'cx': f'{px:.2f}', 'cy': f'{py:.2f}', 'rx': f'{rx:.2f}', 'ry': f'{ry:.2f}', **k, **common})
    for px, sx in ((cx + r * .12, 1.0), (cx + r * .68, .82)):
        ell(px, cy + r * .16, r * .155 * sx, r * .25, fill=INK)
        if colour: ell(px, cy + r * .19, r * .10 * sx, r * .17, **{'class': colour})
        ell(px - r * .04, cy + r * .06, r * .065 * sx, r * .085, fill='#ffffff')
    return 2

GLOW = ('flame', 'gem', 'rune', 'glow', 'orb', 'crystal', 'spark', 'magic', 'potion', 'moon', 'ember', 'spirit', 'soul', 'light', 'eye', 'lamp', 'fire', 'star')
def accents(root):
    """Glowing parts keep their place and take one of the design's three accents by their own hue."""
    import colorsys
    out = []
    used = {k for e in root.iter() for k in (e.get('class') or '').split()}
    for st in root.iter(f'{{{NS}}}style'):
        def swap(m):
            name, hexv = m[1], m[2]
            if name not in used or not any(g in name for g in GLOW) or name.endswith('-sh'): return m[0]
            c = [int(hexv[i:i + 2], 16) / 255 for i in (1, 3, 5)]; hh, ss, vv = colorsys.rgb_to_hsv(*c)
            if vv < .45 or ss < .12: return m[0]
            new = '#ffb13d' if hh < .2 or hh > .94 else '#4fe6d4' if hh < .62 else '#b678ff'
            out.append(new); return m[0].replace(hexv, new)
        st.text = re.sub(r'\.(c-[\w-]+)\s*\{[^}]*?fill:(#[0-9a-fA-F]{6})', swap, st.text)
    return sorted(set(out))

rng = np.random.default_rng(7); GRAIN = None
def grain(n):
    """Fixed soft brush texture, the same for every frame, so nothing shimmers."""
    global GRAIN
    if GRAIN is None or GRAIN.shape[0] != n:
        f = lambda k: np.asarray(Image.fromarray((rng.random((k, k)) * 255).astype('uint8')).resize((n, n), Image.BICUBIC)) / 255 - .5
        GRAIN = f(14) * .16 + f(48) * .08
    return GRAIN

def light(im, glow=()):
    """Cool shade at the lower right, pale moonlit rim at the upper left, dark ink around the whole figure."""
    n = im.width; u = n / 256
    a = np.asarray(im.convert('RGBA')).astype(float) / 255; A = a[..., 3]
    sh = lambda m, dx, dy: np.roll(np.roll(m, round(dy * u), 0), round(dx * u), 1)
    img = lambda m: Image.fromarray((np.clip(m, 0, 1) * 255).astype('uint8'))
    inner = np.asarray(img((A > .6) * 1.).filter(ImageFilter.MinFilter(2 * round(2.5 * u) + 1))) / 255
    rim = np.clip(inner - sh(inner, 3, 3), 0, 1) * .62
    shade = np.asarray(img(np.clip(inner - sh(inner, -13, -10), 0, 1)).filter(ImageFilter.GaussianBlur(4 * u))) / 255 * inner * .62
    lum = a[..., :3].mean(-1, keepdims=True); rgb = (lum + (a[..., :3] - lum) * .80) * .93                # muted, moody
    lit = np.zeros(A.shape)
    for g in glow: lit = np.maximum(lit, (np.abs(a[..., :3] - np.array([int(g[i:i + 2], 16) / 255 for i in (1, 3, 5)])).sum(-1) < .05) * (A > .9))
    yy, xx = np.mgrid[0:n, 0:n] / n
    rgb = rgb * (1.16 - .30 * yy - .10 * xx + grain(n))[..., None]                                       # light from the upper left, brushed
    rgb = rgb * (1 - shade[..., None]) + np.array([.13, .14, .30]) * shade[..., None]
    rgb = rgb * (1 - rim[..., None]) + np.array([.80, .90, 1.]) * rim[..., None]
    o = Image.fromarray((np.clip(np.dstack([rgb, A]), 0, 1) * 255).astype('uint8'), 'RGBA')
    ink = Image.new('RGBA', im.size, INK); ink.putalpha(img((A > .5) * 1.).filter(ImageFilter.MaxFilter(2 * round(1.2 * u) + 1)).filter(ImageFilter.GaussianBlur(.5 * u)))
    ink.alpha_composite(o)
    if lit.any():
        halo = np.asarray(img(lit).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(5 * u))) / 255
        core = np.asarray(ink).astype(float) / 255; col = np.zeros((n, n, 3)); 
        for g in glow:
            c = np.array([int(g[i:i + 2], 16) / 255 for i in (1, 3, 5)]); w = np.asarray(img((np.abs(a[..., :3] - c).sum(-1) < .05) * lit).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(6 * u))) / 255
            col += w[..., None] * c
        k = np.clip(halo * 1.5, 0, .62); tint = col / np.maximum(col.max(-1, keepdims=True), 1e-3)
        out_a = np.maximum(core[..., 3], k * .8)
        base = np.where(core[..., 3:] > .02, core[..., :3], tint)
        rgb2 = base + (tint - base) * (k * .55)[..., None]
        rgb2 = np.where(lit[..., None] > 0, np.clip(a[..., :3] * 1.05 + .06, 0, 1), rgb2)
        ink = Image.fromarray((np.clip(np.dstack([rgb2, out_a]), 0, 1) * 255).astype('uint8'), 'RGBA')
    return ink

def one(args):
    role, mode, clips, out = args
    try:
        d, eyes = convert(role, mode, out)
        r = subprocess.run([sys.executable, str(RIG), '--rig', str(d / f'{role}.rig.svg'), '--anim', str(d / f'{role}.anim.json'), '--route', 'vector', '--zoom', '4',
                            '--clips', clips, '--outline', 'none', '--output-dir', str(d / 'r')], capture_output=True, text=True)
        rep = d / 'r/rig-report.json'                                # exit 4: frames are published, a check failed
        if not rep.exists(): return role, 'error', (r.stderr or r.stdout).strip()[-220:], eyes
        m = re.search(r'QA status fail: (.*?) \(see', r.stderr); q = {'qa': 'fail' if m else 'pass', 'failed_checks': m[1].split(',') if m else []}
        for f in (d / 'r/frames').glob('*.png'): light(Image.open(f), json.loads((d / 'glow.json').read_text())).save(d / f.name)
        return role, q['qa'], ','.join(map(str, q['failed_checks']))[:200], eyes
    except Exception as e: return role, 'error', repr(e)[:200], 0

if __name__ == '__main__':
    out, mode, clips = pathlib.Path(sys.argv[1]).resolve(), sys.argv[2], sys.argv[3]
    ids = sys.argv[4:] if sys.argv[4] != 'all' else [r['id'] for r in json.loads((ROOT / 'docs/discovery/werewolf-chase/role-roster-195.json').read_text())['roles']]
    with ThreadPoolExecutor(max(2, (os.cpu_count() or 4) - 4)) as ex: res = list(ex.map(one, [(i, mode, clips, out) for i in ids]))
    (out / 'result.json').write_text(json.dumps([dict(zip(('role_id', 'qa', 'note', 'eyes'), r)) for r in res], indent=0))
    import collections; print(mode, collections.Counter(r[1] for r in res), 'roles with no eye found:', sum(r[3] == 0 for r in res)); print([r for r in res if r[1] != 'pass'][:6])
