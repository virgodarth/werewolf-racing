"""Five chibi samples drawn in code (WI-20261225-03). Style exploration only: nothing here ships.
Usage: .venv-art/bin/python chibi.py   -> <name>.png (512 px, transparent) and lineup.png"""
import io, math, pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import resvg_py

HERE = pathlib.Path(__file__).parent
INK = '#0d0b18'
S = 512

def eye(x, y, r, iris, glow, flip=1):
    """Tall sparkling eye: dark rim, iris gradient by two ellipses, two catchlights."""
    return f'''<ellipse cx="{x}" cy="{y}" rx="{r*.86}" ry="{r*1.12}" fill="{INK}"/>
<ellipse cx="{x+.5*flip}" cy="{y+r*.12}" rx="{r*.68}" ry="{r*.9}" fill="{iris}"/>
<ellipse cx="{x+.5*flip}" cy="{y+r*.5}" rx="{r*.5}" ry="{r*.45}" fill="{glow}"/>
<ellipse cx="{x+.5*flip}" cy="{y+r*.02}" rx="{r*.3}" ry="{r*.42}" fill="{INK}"/>
<ellipse cx="{x-r*.24}" cy="{y-r*.42}" rx="{r*.27}" ry="{r*.33}" fill="#fff"/>
<circle cx="{x+r*.3}" cy="{y+r*.46}" r="{r*.13}" fill="#fff"/>
<path d="M{x-r},{y-r*.72} Q{x},{y-r*1.6} {x+r},{y-r*.72}" fill="none" stroke="{INK}" stroke-width="3.4" stroke-linecap="round"/>'''

def p(d, fill, w=4, stroke=INK, extra=''):
    return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" {extra}/>'

def line(d, c=INK, w=2.4, o=1):
    return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" opacity="{o}"/>'

def boots(c1, c2, y=0):
    """Mid-stride: the far leg kicks back to the left, the near leg reaches down-right."""
    far = p(f'M112,{186+y} L92,{206+y} L74,{204+y} Q66,{214+y} 78,{221+y} L98,{222+y} L128,{198+y} Z', c2)
    near = p(f'M134,{188+y} L144,{214+y} L142,{228+y} Q160,{238+y} 176,{229+y} Q176,{220+y} 162,{215+y} L156,{186+y} Z', c1)
    return far, near

def face(skin, blush='#e88f86'):
    return p('M84,98 Q82,62 128,58 Q178,60 178,102 Q176,142 134,144 Q90,142 84,98 Z', skin) + \
        f'<ellipse cx="103" cy="122" rx="8" ry="5" fill="{blush}" opacity=".55"/><ellipse cx="164" cy="122" rx="7" ry="5" fill="{blush}" opacity=".55"/>'

def seer():
    far, near = boots('#4a3550', '#33243c')
    cloak = p('M96,136 Q60,170 44,204 Q62,200 70,212 Q90,204 104,212 Q130,216 160,204 Q176,200 170,176 Q166,150 158,138 Z', '#1d2a5c')
    folds = line('M92,158 Q78,184 74,206', '#0f1738', 3) + line('M112,164 Q106,190 106,208', '#0f1738', 3) + line('M54,202 Q100,196 166,196', '#e2b64a', 3)
    stars = ''.join(f'<path d="M{x},{y-s} L{x+s*.3},{y-s*.3} L{x+s},{y} L{x+s*.3},{y+s*.3} L{x},{y+s} L{x-s*.3},{y+s*.3} L{x-s},{y} L{x-s*.3},{y-s*.3} Z" fill="#f3cf6a"/>' for x, y, s in [(82,184,6),(122,184,5),(98,170,4),(146,186,5)])
    hood = p('M70,112 Q54,44 128,34 Q202,38 190,112 Q186,146 158,150 Q178,124 174,98 Q160,68 128,66 Q92,70 88,100 Q88,132 106,150 Q76,146 70,112 Z', '#26367a')
    trim = line('M106,149 Q88,130 88,100 Q92,70 128,66 Q160,68 174,98 Q178,124 158,149', '#e2b64a', 3.4)
    hair = p('M90,104 Q92,72 128,68 Q164,70 174,100 Q160,92 152,80 Q136,98 112,92 Q100,96 90,104 Z', '#5b3a63', 3)
    arm = p('M140,150 Q160,150 178,162 L172,176 Q152,172 136,170 Z', '#26367a') + '<circle cx="180" cy="168" r="8" fill="#f0c9ae" stroke="#0d0b18" stroke-width="3"/>'
    orb = '<circle cx="198" cy="156" r="26" fill="#8fd6ff" opacity=".22"/><circle cx="198" cy="156" r="16" fill="#6fb7f2" stroke="#0d0b18" stroke-width="3.5"/><circle cx="198" cy="156" r="10" fill="#c9f1ff"/><circle cx="193" cy="150" r="4" fill="#fff"/>'
    return far + cloak + folds + stars + near + face('#f3cdb3') + hair + eye(112,110,15,'#3d7fd0','#9fe0ff') + eye(154,110,14,'#3d7fd0','#9fe0ff',-1) + line('M130,132 Q135,137 141,132', INK, 3) + hood + trim + arm + orb

def plague():
    far, near = boots('#2b2733', '#1b1822')
    coat = p('M98,136 Q74,168 56,208 L82,204 L92,214 L118,206 L136,214 L172,202 Q172,160 158,138 Z', '#26222f')
    d = line('M122,148 Q118,180 122,206', '#4a4359', 3) + ''.join(f'<circle cx="{131}" cy="{y}" r="3" fill="#b98d4d"/>' for y in (158,172,186)) + p('M88,176 L164,172 L165,181 L86,186 Z', '#5a3d2c', 3) + '<rect x="122" y="172" width="13" height="12" fill="#b98d4d" stroke="#0d0b18" stroke-width="2.5"/>'
    cape = p('M88,136 Q124,120 168,136 Q180,150 172,160 Q130,146 80,162 Q78,146 88,136 Z', '#38324a')
    head = p('M82,98 Q80,62 128,58 Q178,60 178,100 Q176,142 134,144 Q88,142 82,98 Z', '#1f1b29')
    mask = p('M92,100 Q92,74 132,72 Q172,74 174,98 Q180,112 214,136 Q220,144 208,144 Q176,144 156,138 Q96,142 92,100 Z', '#e6dcc4') + line('M174,112 Q192,126 210,140', '#8d7f66', 2.6) + line('M166,132 L176,136 M150,134 l6,4', '#8d7f66', 2.4) + line('M100,92 L92,88 M100,122 L92,128', '#5a3d2c', 5)
    lens = lambda x, y, r: f'<circle cx="{x}" cy="{y}" r="{r+3}" fill="#6b4a2b" stroke="#0d0b18" stroke-width="3"/><circle cx="{x}" cy="{y}" r="{r-1}" fill="#d9821f"/><circle cx="{x}" cy="{y+4}" r="{r*.6}" fill="#ffc64d"/><ellipse cx="{x-5}" cy="{y-5}" rx="4.6" ry="5.4" fill="#fff"/><circle cx="{x+5}" cy="{y+5}" r="2.2" fill="#fff"/>'
    hat = p('M52,72 Q126,40 206,70 Q208,82 190,82 Q126,62 68,84 Q50,84 52,72 Z', '#1b1824') + p('M88,60 Q90,20 124,14 Q164,16 170,58 Q128,46 88,60 Z', '#26222f') + line('M89,56 Q128,42 169,54', '#8c2f3a', 7)
    lamp = p('M138,150 Q160,152 176,160 L172,174 Q152,170 136,168 Z', '#38324a') + line('M180,164 L186,172', INK, 4) + '<circle cx="188" cy="190" r="30" fill="#ffb648" opacity=".2"/>' + p('M177,176 L199,176 L202,204 L174,204 Z', '#4a3a2a', 3.5) + '<rect x="180" y="180" width="16" height="20" rx="3" fill="#ffd473"/><circle cx="188" cy="192" r="5" fill="#fff6d0"/>'
    return far + coat + d + near + cape + head + mask + lens(116,104,14) + lens(154,104,13) + hat + lamp

def wolf():
    far, near = boots('#3e4257', '#2b2e40')
    tail = p('M88,178 Q50,180 30,150 Q22,130 34,118 Q42,140 58,142 Q52,132 56,124 Q74,150 100,160 Z', '#4c5168') + line('M36,124 Q40,152 72,164', '#aeb7d2', 3.4)
    coat = p('M96,138 Q78,170 62,210 L80,200 L90,212 L106,200 L122,210 L140,200 L156,208 L172,196 Q172,160 160,138 Z', '#6d1f33')
    d = line('M126,150 Q122,178 124,204', '#3f0e1c', 3.4) + line('M94,164 Q84,186 80,198', '#3f0e1c', 3) + ''.join(p(f'M116,{y} L138,{y-2} L138,{y+4} L116,{y+6} Z', '#c9d0e0', 2.4) for y in (158,174))
    ruff = p('M82,140 Q92,130 128,134 Q166,130 176,142 L168,146 L172,158 L156,152 L150,164 L136,154 L124,164 L114,154 L98,162 L98,152 L82,156 L90,148 Z', '#6b718c')
    earb = p('M88,74 Q70,30 82,10 Q108,26 120,60 Z', '#4c5168') + p('M91,62 Q82,38 87,26 Q102,38 108,58 Z', '#8a5566', 2)
    earf = p('M144,60 Q160,24 186,12 Q194,40 176,80 Z', '#575d78') + p('M156,60 Q166,38 181,28 Q184,48 171,68 Z', '#a46a78', 2)
    head = p('M80,98 Q78,58 128,54 Q180,56 182,98 L190,112 L178,116 L180,128 L166,128 Q154,146 134,146 Q110,146 98,130 L84,132 L86,120 L72,116 Z', '#575d78')
    mz = p('M122,118 Q144,104 168,116 Q178,126 166,136 Q146,146 126,136 Q116,128 122,118 Z', '#b9bfd3', 3) + '<ellipse cx="157" cy="117" rx="9" ry="6.5" fill="#0d0b18"/><circle cx="154" cy="115" r="2" fill="#fff"/>' + line('M156,124 Q152,134 138,133', INK, 3) + '<path d="M146,133 L150,141 L154,131 Z" fill="#fff" stroke="#0d0b18" stroke-width="1.6"/>'
    tuft = p('M112,62 Q118,78 112,86 Q126,80 128,68 Q136,80 146,84 Q138,68 144,58 Z', '#8a91ad', 2.6)
    arm = p('M144,150 Q168,152 186,168 L176,182 Q156,176 138,170 Z', '#83283f') + p('M178,166 Q194,164 200,176 L194,180 L196,188 L186,184 L180,188 L174,180 Z', '#575d78', 3.4)
    return tail + far + coat + d + near + earb + ruff + head + earf + tuft + eye(110,102,15,'#e0a51c','#ffe873') + eye(156,99,13,'#e0a51c','#ffe873',-1) + mz + arm

def girl():
    far, near = boots('#6b4a35', '#4a3225', 0)
    dress = p('M102,138 Q82,170 64,200 Q76,208 90,202 Q104,212 120,204 Q138,212 152,203 Q166,204 174,196 Q166,160 156,138 Z', '#5d5058')
    patch = p('M88,178 L106,174 L108,192 L90,194 Z', '#7d5a45', 2.4) + line('M86,182 l-5,1 M88,190 l-5,2 M110,180 l5,-1 M111,188 l5,0', '#d8c7a8', 2) + p('M140,180 L156,180 L155,194 L141,194 Z', '#443b52', 2.4) + line('M66,198 Q120,204 172,194', '#cbb9a0', 2.6)
    collar = p('M100,138 Q130,130 160,138 L152,156 L132,146 L112,158 Z', '#efe6d6', 3)
    hairb = p('M74,112 Q58,48 126,38 Q198,40 190,108 L198,126 L182,124 L184,142 L168,134 Q130,150 96,136 L80,146 L82,130 L66,132 Z', '#8a4b2a')
    hair = p('M82,104 Q84,64 128,58 Q172,60 180,102 Q168,98 162,84 L156,98 L144,82 L134,100 L120,84 L112,102 L100,88 Q92,96 82,104 Z', '#a65c31', 3) + line('M100,66 Q114,54 134,54', '#e39a5c', 4) + line('M126,38 Q130,22 144,26 M126,40 Q116,26 106,30', '#8a4b2a', 6)
    bow = p('M168,56 L190,42 L192,66 Z', '#8c2f3a', 3) + p('M168,56 L150,42 L150,64 Z', '#a83a47', 3) + '<circle cx="169" cy="56" r="5" fill="#d3606a" stroke="#0d0b18" stroke-width="2.5"/>'
    doll = p('M174,150 Q170,128 178,126 Q184,130 182,150 Z', '#cfc4b4', 3) + p('M190,150 Q194,128 202,132 Q204,140 196,154 Z', '#cfc4b4', 3) + '<circle cx="187" cy="162" r="15" fill="#ded4c4" stroke="#0d0b18" stroke-width="3.4"/>' + p('M176,176 Q172,200 180,204 L196,204 Q202,196 198,176 Z', '#b9ad9d', 3) + '<circle cx="183" cy="161" r="2.8" fill="#0d0b18"/>' + line('M190,158 l6,6 M196,158 l-6,6', INK, 2.4) + line('M184,170 l8,0', INK, 2)
    arm = p('M144,150 Q162,156 178,176 L168,188 Q150,178 136,168 Z', '#6c5d66') + '<circle cx="176" cy="184" r="8" fill="#f5d2ba" stroke="#0d0b18" stroke-width="3"/>'
    return hairb + far + dress + patch + near + collar + face('#f7d6bf') + eye(110,110,17,'#5a8f5a','#c9f0a0') + eye(154,110,16,'#5a8f5a','#c9f0a0',-1) + '<ellipse cx="134" cy="134" rx="5" ry="6" fill="#7a2f35" stroke="#0d0b18" stroke-width="2.4"/>' + hair + bow + doll + arm

def hound():
    b1, b2, dk = '#9a6238', '#7a4a29', '#54301c'
    tail = p('M58,150 Q30,140 24,110 Q38,118 48,130 Q58,138 72,142 Z', b2)
    legs = p('M70,176 L46,206 Q42,216 56,218 L70,214 L92,186 Z', dk) + p('M120,186 L104,214 Q104,224 120,222 L130,214 L142,190 Z', dk)
    body = p('M56,160 Q56,132 96,130 Q140,126 156,152 Q160,190 124,196 Q66,202 56,160 Z', b1) + p('M70,138 Q96,126 120,134 Q116,158 88,160 Q70,156 70,138 Z', dk, 0) + '<ellipse cx="112" cy="188" rx="26" ry="7" fill="#dcb489" opacity=".7"/>'
    near = p('M80,180 L74,214 Q72,228 90,226 L100,218 L104,184 Z', b2) + p('M138,178 L160,206 L164,222 Q180,228 184,214 L172,196 L160,170 Z', b2)
    collar = p('M122,150 Q146,166 172,158 L174,170 Q146,180 118,162 Z', '#4a2530', 3) + ''.join(f'<circle cx="{x}" cy="{y}" r="3" fill="#c9d0e0"/>' for x, y in ((130,160),(144,166),(160,167))) + '<circle cx="150" cy="180" r="9" fill="#8b93a8" stroke="#0d0b18" stroke-width="3"/>'
    head = p('M98,98 Q98,56 142,52 Q188,54 194,92 Q206,112 210,126 Q206,146 176,146 Q104,150 98,98 Z', b1) + p('M134,54 Q150,50 160,54 Q160,84 168,100 Q150,96 146,80 Z', '#dcb489', 0)
    mz = p('M152,118 Q176,102 206,116 Q220,130 204,142 Q176,152 156,140 Q144,130 152,118 Z', '#dcb489', 3) + '<ellipse cx="203" cy="118" rx="11" ry="8.5" fill="#0d0b18"/><ellipse cx="199" cy="115" rx="3.4" ry="2.4" fill="#fff"/>' + line('M200,128 Q194,140 178,138', INK, 3)
    earb = p('M176,58 Q206,58 212,92 Q210,106 200,100 Q196,80 180,72 Z', dk)
    earf = p('M112,60 Q84,58 74,96 Q66,140 84,158 Q106,160 112,124 Q116,92 126,72 Z', b2) + line('M90,96 Q82,128 90,148', dk, 3)
    brow = line('M130,84 Q138,78 146,84', dk, 4) + line('M168,82 Q174,76 182,82', dk, 4)
    return tail + legs + body + near + collar + earb + head + earf + eye(138,104,14,'#7a4a1c','#f0b050') + eye(176,101,12,'#7a4a1c','#f0b050',-1) + brow + mz

def light(img):
    """Moon from the upper left: pale rim there, cool shade lower right, one heavier outer ink line."""
    a = np.asarray(img).astype(float) / 255
    A = a[..., 3]
    sh = lambda m, dx, dy: np.roll(np.roll(m, dy, 0), dx, 1)
    solid = (A > .6).astype(float)
    inner = np.asarray(Image.fromarray((solid * 255).astype('uint8')).filter(ImageFilter.MinFilter(9))) / 255  # skip the ink line
    rim = np.clip(inner - sh(inner, 6, 6), 0, 1)
    shade = np.clip(inner - sh(inner, -26, -18), 0, 1)
    shade = np.asarray(Image.fromarray((shade * 255).astype('uint8')).filter(ImageFilter.GaussianBlur(5))) / 255 * inner
    yy, xx = np.mgrid[0:S, 0:S] / S
    g = np.clip(1.10 - .34 * (xx * .5 + yy * .8), 0, 1.1)
    rgb = a[..., :3] * g[..., None]
    rgb = rgb * (1 - .42 * shade[..., None]) + np.array([.09, .08, .26]) * (.30 * shade[..., None])
    rgb = rgb * (1 - .86 * rim[..., None]) + np.array([.80, .90, 1.0]) * (.86 * rim[..., None])
    out = Image.fromarray((np.clip(np.dstack([rgb, A]), 0, 1) * 255).astype('uint8'), 'RGBA')
    big = Image.fromarray((A * 255).astype('uint8')).point(lambda v: 255 if v > 150 else 0).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.8))
    ink = Image.new('RGBA', (S, S), INK); ink.putalpha(big)
    ink.alpha_composite(out)
    return ink

CAST = {'seer': seer, 'plague-doctor': plague, 'alpha-wolf': wolf, 'little-girl': girl, 'bloodhound': hound}

def render(name):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="{S}" height="{S}">{CAST[name]()}</svg>'
    img = Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=svg)))).convert('RGBA')
    return light(img)

if __name__ == '__main__':
    sheet = Image.new('RGB', (5 * 420, 640), '#1a2140')
    px = np.linspace(0, 1, 640)[:, None, None]
    sheet = Image.fromarray((np.array([20, 24, 58]) * (1 - px) + np.array([52, 62, 104]) * px).repeat(2100, 1).astype('uint8'))
    dr = ImageDraw.Draw(sheet, 'RGBA')
    for i, n in enumerate(CAST):
        im = render(n); im.save(HERE / f'{n}.png')
        dr.ellipse((i * 420 + 70, 435, i * 420 + 370, 485), fill=(8, 8, 24, 130))
        sheet.paste(im.resize((440, 440), Image.LANCZOS), (i * 420 - 10, 45), im.resize((440, 440), Image.LANCZOS))
        for k, h in enumerate((96, 64, 44)):
            t = im.resize((h, h), Image.LANCZOS); sheet.paste(t, (i * 420 + 90 + [0, 110, 190][k], 620 - h), t)
    sheet.save(HERE / 'lineup.png')
