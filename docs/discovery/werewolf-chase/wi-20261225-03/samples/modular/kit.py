"""Modular characters, first trial (WI-20261225-03, Virgo 2026-12-26): shared skeletons + equipment parts = one role.
Original drawings in code, in the finish of reference/style-rotation.webp. Nothing here ships.
A skeleton gives joints for any moment of a run. A part draws itself on a joint. A role is a recipe of parts and colours.
All units: a 256 x 256 cell, feet on y 240, facing right."""
import colorsys, io, math, pathlib, sys
import numpy as np
import resvg_py
from PIL import Image, ImageFilter

INK = '#14101C'
sin, cos, pi = math.sin, math.cos, math.pi
def mix(a, b, t):
    A, B = [[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in (a, b)]
    return '#%02x%02x%02x' % tuple(round(x + (y - x) * t) for x, y in zip(A, B))
lt = lambda c, t=.28: mix(c, '#dfe6ff', t)      # moonlit
dk = lambda c, t=.42: mix(c, '#12112a', t)      # slate-indigo shade
_n = [0]; DEFS = []
def grad(c, x1=0, y1=0, x2=.7, y2=1, a=.20, b=.42):
    _n[0] += 1; i = f'g{_n[0]}'
    DEFS.append(f'<linearGradient id="{i}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"><stop offset="0" stop-color="{lt(c, a)}"/><stop offset=".45" stop-color="{c}"/><stop offset="1" stop-color="{dk(c, b)}"/></linearGradient>')
    return f'url(#{i})'
def P(d, fill, w=3.2, stroke=INK, x=''): return f'<path d="{d}" fill="{fill}" stroke="{stroke}" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" {x}/>'
def L(d, c=INK, w=1.7, o=1): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" opacity="{o}"/>'
def E(x, y, rx, ry, fill, w=0, stroke=INK, o=1): return f'<ellipse cx="{x:.2f}" cy="{y:.2f}" rx="{rx}" ry="{ry}" fill="{fill}" stroke="{stroke if w else "none"}" stroke-width="{w}" opacity="{o}"/>'
def G(x, y, r, s, sx=1, sy=1): return f'<g transform="translate({x:.2f} {y:.2f}) rotate({r:.2f}) scale({sx} {sy})">{s}</g>'
def limb(pts, w, c, taper=1):
    """A jointed limb: ink under colour, a moonlit line and a shaded line, one path however the joints bend."""
    d = 'M' + ' L'.join(f'{x:.2f},{y:.2f}' for x, y in pts); o = 'M' + ' L'.join(f'{x - w * .2:.2f},{y - w * .12:.2f}' for x, y in pts); q = 'M' + ' L'.join(f'{x + w * .24:.2f},{y + w * .1:.2f}' for x, y in pts)
    return L(d, INK, w + 5.4) + L(d, c, w) + L(q, dk(c, .35), w * .42) + L(o, lt(c, .22), w * .26)

# ---------------------------------------------------------------- skeletons
def human(t):
    """Joints of the shared human skeleton at moment t (0 to 1) of a run."""
    j = {}
    def leg(ph, hx):
        a = 46 * sin(2 * pi * ph) * pi / 180; k = (14 + 70 * max(0, cos(2 * pi * ph))) * pi / 180
        h = (hx, 0); kn = (hx + 19 * sin(a), 19 * cos(a)); an = (kn[0] + 19 * sin(a - k), kn[1] + 19 * cos(a - k)); return h, kn, an, -(a - k * .75) * 180 / pi * .8
    n, f = leg(t, 130), leg(t + .5, 119)
    low = max(p[1] + 12 for p in (n[2], f[2])); up = 5 * sin(2 * pi * t) ** 2; hy = 239 - low - up
    mv = lambda l: tuple((p[0], p[1] + hy) for p in l[:3]) + (l[3],)
    j.update(leg_n=mv(n), leg_f=mv(f), hip=(125, hy), t=t, swing=sin(2 * pi * t), up=up)
    j['sho'] = (128, hy - 44); j['neck'] = (131, hy - 50); j['lean'] = 5; j['nod'] = 2.2 * sin(4 * pi * t)
    j['wave'] = lambda k=0: sin(2 * pi * (2 * t) + k)
    return j

def U(j, s, lean=8):
    """Everything above the hips leans into the run."""
    x, y = j['hip']; return f'<g transform="rotate({lean + 1.5 * sin(4 * pi * j["t"]):.2f} {x} {y:.2f})">{s}</g>'
def fit(s, k): return f'<g transform="translate({126 * (1 - k):.2f} {240 * (1 - k):.2f}) scale({k})">{s}</g>'

# ---------------------------------------------------------------- body parts
def boot(c, buckle=None):
    s = P('M-9,-11 L9,-11 L9.5,1 Q20,2 22.5,10 L22,13 L-9.5,13 Q-11,2 -9,-11 Z', grad(c)) + L('M-9.5,10 L22,10', dk(c, .6), 2.6) + P('M-10.5,-14 L10.5,-14 L10,-7.5 L-10,-7.5 Z', lt(c, .12), 2.4) + L('M10,3 Q15,4 18,7', lt(c, .4), 1.5)
    return s + (P('M-8.5,-3 L9.5,-3 L9.5,1.5 L-9,1.5 Z', dk(c, .3), 1.4) + P('M1,-4.5 h6 v7.5 h-6 Z', buckle, 1.4) if buckle else '')
def greave(c): return P('M-10,-15 L10,-15 L9.5,0 Q21,1 24,11 L23,14 L-10,14 Q-12,0 -10,-15 Z', grad(c)) + L('M-10,-5 L10,-5 M-10,2 L12,2 M12,4 L15,13', INK, 1.6) + L('M-6,-13 L-6,-7', lt(c, .6), 2)
def legs(j, which, trouser, foot, w=13):
    h, k, a, r = j[which]; return limb([h, k, a], w, trouser) + G(a[0], a[1], r, foot)
def coat(j, c, trim=None, long=30, flare=1.0, buttons=None, open_=True):
    """Coat or robe: chest to hem; the hem follows the run."""
    x, y = j['sho']; w = j['wave'](0) * 3.2; s = j['swing'] * 5; h = 44 + long
    hem = f'M{x-20},{y-6} Q{x-27},{y+24} {x-31*flare-6+w:.1f},{y+h-3+w*.6:.1f} Q{x-16+s*.4:.1f},{y+h+5} {x-2+s:.1f},{y+h:.1f} Q{x+12+s*.5:.1f},{y+h+4} {x+27*flare+s*.7:.1f},{y+h-5-abs(s)*.5:.1f} Q{x+23},{y+22} {x+17},{y-6} Q{x},{y-13} {x-20},{y-6} Z'
    o = P(hem, grad(c, a=.16)) + L(f'M{x-15},{y+14} Q{x-19},{y+34} {x-22+w:.1f},{y+h-6} M{x-7},{y+30} Q{x-9},{y+44} {x-10+s*.3:.1f},{y+h-3} M{x+15},{y+26} Q{x+18},{y+40} {x+18+s*.6:.1f},{y+h-8}', dk(c, .55), 2)
    o += L(f'M{x-18},{y+8} Q{x-23},{y+28} {x-27+w:.1f},{y+h-8}', lt(c, .34), 1.6)
    if open_: o += L(f'M{x+7},{y-4} Q{x+10},{y+24} {x+8+s:.1f},{y+h}', INK, 2) + L(f'M{x+9.6},{y+4} Q{x+12},{y+24} {x+10.6+s:.1f},{y+h-3}', dk(c, .5), 1.6)
    if trim: o += L(f'M{x-31*flare-3+w:.1f},{y+h-7+w*.6:.1f} Q{x-16+s*.4:.1f},{y+h+.5} {x-2+s:.1f},{y+h-4:.1f} Q{x+12+s*.5:.1f},{y+h-.5} {x+26*flare+s*.7:.1f},{y+h-9-abs(s)*.5:.1f}', trim, 2.6) + L(f'M{x+3},{y+2} Q{x+6},{y+24} {x+4+s:.1f},{y+h-4} M{x+12},{y+2} Q{x+15},{y+24} {x+13+s:.1f},{y+h-5}', trim, 1.9)
    if buttons: o += ''.join(E(x + 2.6 + i * .7, y + 6 + i * 8.5, 1.9, 2, buttons, 1.1) for i in range(3))
    return o
def capelet(j, c, trim=None, clasp=None, jag=False):
    x, y = j['sho']; w = j['wave'](.6) * 2
    low = f'L{x-28+w:.1f},{y+14} L{x-21},{y+13} L{x-17+w:.1f},{y+20} L{x-9},{y+14} L{x-3},{y+20} L{x+5},{y+14} L{x+11},{y+19} L{x+16},{y+12} L{x+24},{y+11}' if jag else f'Q{x-31+w:.1f},{y+8} {x-29+w:.1f},{y+15} Q{x-4},{y+25} {x+25},{y+12} Q{x+25},{y+2} {x+17},{y-9}'
    d = f'M{x-15},{y-11} {low} L{x+16},{y-10} Q{x},{y-16} {x-15},{y-11} Z'
    o = P(d, grad(c, a=.26)) + L(f'M{x-17},{y-3} Q{x-21},{y+6} {x-20+w:.1f},{y+15} M{x-6},{y-2} Q{x-7},{y+8} {x-6},{y+18} M{x+14},{y-2} Q{x+17},{y+5} {x+17},{y+12}', dk(c, .5), 1.7) + L(f'M{x-14},{y-8} Q{x-24},{y} {x-25+w:.1f},{y+11}', lt(c, .45), 1.6)
    if trim and not jag: o += L(f'M{x-27+w:.1f},{y+12.5} Q{x-4},{y+21.5} {x+23},{y+9.5}', trim, 2.2)
    if clasp: o += E(x + 6, y - 4, 4.6, 4.6, grad(clasp), 1.8) + E(x + 5, y - 5.2, 1.3, 1.3, '#fff', o=.8)
    return o
def cloak_back(j, c, long=66):
    x, y = j['sho']; a, b = j['wave'](1.2) * 6, j['wave'](2.2) * 7
    return P(f'M{x-6},{y-10} Q{x-34},{y+4} {x-44},{y+34+a*.4:.1f} Q{x-54},{y+50} {x-66+a:.1f},{y+long-8+b:.1f} L{x-52+b*.6:.1f},{y+long-7} L{x-47},{y+long+2+a:.1f} L{x-35},{y+long-7} L{x-24},{y+long} Q{x-10},{y+30} {x+6},{y-6} Z', grad(c, a=.1, b=.55)) + L(f'M{x-20},{y+6} Q{x-36},{y+34} {x-48+a*.6:.1f},{y+long-12} M{x-12},{y+14} Q{x-24},{y+38} {x-34},{y+long-10}', dk(c, .6), 2) + L(f'M{x-12},{y-4} Q{x-36},{y+10} {x-46},{y+38+a*.4:.1f}', lt(c, .35), 1.5)
def belt(j, c, metal, pouch=None, strap=False):
    x, y = j['hip']; y -= 8; o = ''
    if strap: o += L(f'M{x-17},{y-32} L{x+15},{y+1}', INK, 6.4) + L(f'M{x-17},{y-32} L{x+15},{y+1}', c, 3.8) + L(f'M{x-15},{y-31.5} L{x+14},{y-1}', lt(c, .3), 1)
    o += P(f'M{x-22},{y-1} Q{x},{y+8} {x+23},{y-2} L{x+23.5},{y+5} Q{x},{y+15} {x-23},{y+6} Z', grad(c), 2.4) + P(f'M{x+5},{y+1.5} h9 v9.5 h-9 Z', grad(metal), 1.8) + P(f'M{x+7.6},{y+4} h4 v4.5 h-4 Z', dk(c, .5), 1)
    if pouch: o += G(x - 13, y + 10 + j['wave'](.4), j['wave'](1) * 4, P('M-11,-5 L11,-5 L12.5,11 Q12,15 8,15 L-8,15 Q-12.5,15 -12,11 Z', grad(pouch), 2.4) + P('M-12,-6 L12,-6 L11,4 Q0,11 -11,4 Z', lt(pouch, .12), 2) + L('M-8,1 Q0,6.5 8,1', dk(pouch, .5), 1, .9) + E(0, 6.5, 2.2, 2.2, metal, 1.1) + L('M-9,-3.5 L8,-3.5', lt(pouch, .5), 1.1))
    return o
def arm(j, near, c, hand, pose='hold', cuff=None, w=11.5, item='', plate=None):
    """pose hold: forearm forward with the item; run: pumping; up: raised palm."""
    x, y = j['sho']; s = j['swing'] * (1 if near else -1)
    a = (x - 11, y + 4) if near else (x + 13, y + 2)
    if pose == 'hold': el = (a[0] + 4 - s * 2.5, a[1] + 18); ha = (el[0] + 24 + s * 2, el[1] - 1 + s * 2 + j['wave'](0))
    elif pose == 'up': el = (a[0] + (3 if near else 9), a[1] + 19); ha = (el[0] + (17 if near else 27) + s * 1.5, el[1] - 7 + j['wave'](.5) * 1.5)
    elif pose == 'back': el = (a[0] - 9 - s * 2, a[1] + 17); ha = (el[0] - 19 - s * 2, el[1] - 5 + j['wave'](.5) * 1.5)
    elif pose == 'down': el = (a[0] + 6 - s * 2, a[1] + 15); ha = (el[0] + 17 + s * 2, el[1] + 10)
    else: el = (a[0] - 6 - s * 9, a[1] + 15); ha = (el[0] + 15 - s * 3, el[1] + 4 - s * 7)
    o = limb([a, el, ha], w, c)
    if plate: o += G(a[0] - 1, a[1], -8, P('M-13,-4 Q-10,-15 2,-14 Q14,-12 13,2 Q8,8 -2,8 Q-12,7 -13,-4 Z', grad(plate, a=.5), 2.6) + L('M-11,1 Q0,7 12,0 M-9,-5 Q0,0 12,-5', INK, 1.4) + L('M-8,-7 Q-4,-12 3,-11', '#ffffff', 1.8, .75))
    r = math.degrees(math.atan2(ha[1] - el[1], ha[0] - el[0]))
    if cuff: o += G(ha[0] - 5 * cos(math.radians(r)), ha[1] - 5 * sin(math.radians(r)), r, P('M-5,-8.4 L3,-8.8 L3,8.8 L-5,8.4 Z', grad(cuff), 2.2) + L('M-3,-6 L-3,5', lt(cuff, .5), 1.2))
    return o + G(ha[0], ha[1], 0, item) + G(ha[0] + 1, ha[1], r * .5, P('M-6,-5 Q0,-8 6,-5 Q9,-1 7,4 Q2,8 -4,6 Q-8,2 -6,-5 Z', grad(hand), 2.4) + L('M2,-3 Q6,-2 6.5,1 M1,1.5 Q4,2.5 5,4', dk(hand, .5), 1.2))

# ---------------------------------------------------------------- heads (drawn round the neck joint, about 92 high)
def H(j, s): return G(j['neck'][0], j['neck'][1], j['nod'] + 2, s)
def eye(x, y, r, iris='#5b6f8a', w=1.0): return E(x, y, r * .82 * w, r, '#f3efe6', 1.8) + E(x + r * .16, y + r * .06, r * .56 * w, r * .74, iris) + E(x + r * .2, y + r * .1, r * .34 * w, r * .5, INK) + E(x - r * .1, y - r * .34, r * .24, r * .28, '#fff')
def face(skin, iris='#5b6f8a', brow='#4a342a', glasses=None, mouth='M20,-16 Q24,-13.5 28,-16.5', blush=True):
    o = P('M-30,-40 Q-32,-78 4,-80 Q38,-79 39,-44 Q40,-30 34,-19 Q24,-4 8,-3 Q-24,-5 -30,-40 Z', grad(skin, a=.12, b=.24)) + P('M-27,-38 Q-37,-43 -35,-32 Q-33,-23 -24,-26 Z', grad(skin, b=.3), 2.4) + L('M-31,-35 Q-28,-33 -28,-29', dk(skin, .4), 1.4)
    o += eye(12, -33, 9.4, iris) + eye(32, -34, 8.6, iris, .8) + L('M3,-47 Q11,-51 19,-46 M27,-47 Q32,-51 38,-46', brow, 3) + L('M25,-25 Q27.5,-23.5 26.5,-21.5', dk(skin, .45), 1.7) + L(mouth, dk(skin, .75), 2.1)
    if blush: o += E(6, -20, 5.4, 3, '#d9766a', o=.4) + E(35, -21, 3.4, 2.6, '#d9766a', o=.4)
    if glasses: o += ''.join(E(x, y, rx, ry, 'none', 2.6, glasses) for x, y, rx, ry in ((12, -33, 12, 12), (33, -34, 9, 11.4))) + L('M24,-35 Q24.5,-36.5 25,-35 M0,-35 L-22,-39', glasses, 2.2) + L('M5,-39 L9,-43 M29,-40 L31.5,-43', '#fff', 1.6, .8)
    return o
def hair_bob(c): return P('M-33,-20 Q-47,-52 -30,-74 Q-4,-94 26,-80 Q40,-72 40,-54 Q30,-58 24,-68 Q18,-56 2,-54 Q-10,-53 -14,-40 Q-12,-24 -20,-10 Q-30,-6 -38,-12 Q-34,-14 -33,-20 Z', grad(c)) + L('M-28,-24 Q-36,-48 -22,-66 M-20,-18 Q-26,-42 -10,-60 M2,-60 Q14,-62 20,-72 M-16,-72 Q0,-82 18,-77', dk(c, .5), 1.8) + L('M-24,-62 Q-10,-78 12,-79', lt(c, .5), 2.4)
def hood(c, trim=None, inner='#0b0912', eyes=None, horns=None, point=False, facein=None, badge=None):
    o = ''
    horn = lambda s: G(0, 0, 0, P('M0,0 Q-10,-8 -9,-22 Q-8,-34 4,-42 Q1,-28 9,-18 Q13,-9 12,1 Z', grad(horns), 2.6) + L('M-5,-8 Q3,-11 10,-7 M-8,-16 Q0,-20 7,-15 M-8,-25 Q-2,-28 3,-24', dk(horns, .55), 1.7) + L('M-4,-12 Q-6,-24 0,-34', lt(horns, .55), 1.4), s)
    if horns: o += G(24, -70, 16, horn(1), .8, .85)
    o += P('M-36,-2 Q-52,-48 -30,-76 Q-8,-98 20,-88 Q42,-78 45,-50 Q47,-24 36,-4 Q22,8 0,7 Q-24,8 -36,-2 Z', grad(c, a=.24)) + P('M2,-8 Q-9,-40 6,-60 Q20,-76 36,-66 Q46,-52 43,-30 Q40,-12 30,-3 Q14,2 2,-8 Z', inner, 2.4)
    o += L('M-26,-10 Q-38,-44 -22,-68 M-14,-6 Q-24,-40 -8,-66 Q2,-78 16,-82', dk(c, .5), 2) + L('M-34,-30 Q-38,-56 -22,-74 Q-6,-88 12,-86', lt(c, .5), 2.3)
    if facein: o += facein
    if eyes: o += G(16, -36, 14, E(0, 0, 5.2, 3.4, eyes)) + G(34, -36, -14, E(0, 0, 4.4, 3.2, eyes))
    if trim: o += L('M2,-8 Q-9,-40 6,-60 Q20,-76 36,-66 Q46,-52 43,-30 Q40,-12 30,-3', INK, 6) + L('M2,-8 Q-9,-40 6,-60 Q20,-76 36,-66 Q46,-52 43,-30 Q40,-12 30,-3', trim, 3.2) + L('M20,-72 Q4,-92 -18,-86', trim, 2)
    if badge: o += P('M22,-77 l5,6 l-4,7 l-6,-6 Z', badge, 1.6)
    if horns: o += G(-12, -72, -16, horn(1), .95, .95)
    return o
def beak(bone='#e3dac3', lens='#23202c', wrap='#2b2934'):
    o = P('M-33,-4 Q-42,-44 -26,-68 Q0,-86 28,-70 Q38,-50 34,-24 Q22,2 -4,3 Q-24,4 -33,-4 Z', grad(wrap)) + L('M-27,-14 Q-32,-40 -20,-58 M-16,-6 Q-20,-20 -16,-32', dk(wrap, .5), 1.8)
    o += P('M-8,-34 Q-8,-60 18,-60 Q38,-59 42,-42 Q62,-30 74,2 Q75,8 68,5 Q46,-12 26,-12 Q-4,-10 -8,-34 Z', grad(bone, a=.3, b=.34), 3) + L('M40,-40 Q56,-24 69,1 M24,-15 Q42,-16 60,-4 M34,-24 L40,-21 M44,-19 L49,-15', dk(bone, .45), 1.6) + L('M4,-54 Q16,-58 28,-55 M46,-34 Q56,-24 62,-14', '#ffffff', 2, .8)
    o += L('M-8,-40 L-30,-46 M-6,-24 L-28,-22', '#4a382a', 3.6) + ''.join(E(x, y, r, r, dk('#7a6546', .1), 2.2) + E(x, y, r - 3, r - 3, lens, 1.4) + E(x - 2, y - 2.6, 2, 2.3, '#cfe0ff', o=.9) + E(x + 1.8, y + 2.4, 1.1, 1.1, '#8fb0d8', o=.8) for x, y, r in ((10, -40, 9.4), (32, -41, 7.6)))
    return o
def hat_flat(c, band): return P('M-54,-60 Q-52,-70 -30,-70 L36,-73 Q60,-72 62,-62 Q56,-53 6,-52 Q-48,-50 -54,-60 Z', grad(c)) + P('M-28,-66 Q-33,-86 -29,-99 Q2,-108 34,-101 Q38,-84 34,-68 Q4,-60 -28,-66 Z', grad(c, a=.3)) + P('M-29.5,-76 Q2,-68 36,-78 L34.6,-68 Q4,-59 -28.5,-65.5 Z', band, 2) + L('M-20,-94 Q-22,-86 -20,-80 M20,-98 Q22,-90 21,-82 M-46,-60 Q0,-50 54,-62', dk(c, .55), 1.7) + L('M-24,-98 Q2,-104 28,-99 M-46,-64 Q-38,-67 -30,-67', lt(c, .6), 1.9)
def hat_witch(c, band, metal): return P('M-26,-66 Q-22,-96 -10,-112 Q-16,-128 -44,-122 Q-32,-140 -6,-134 Q16,-122 36,-72 Q8,-58 -26,-66 Z', grad(c, a=.26)) + L('M-10,-112 Q-4,-118 2,-114 M-14,-84 Q-8,-100 0,-106 M14,-86 Q10,-100 4,-110 M-34,-125 Q-22,-128 -12,-122', dk(c, .5), 1.9) + L('M-20,-74 Q-16,-98 -6,-112 M-30,-128 Q-16,-134 -4,-129', lt(c, .5), 2) + P('M-28,-76 Q4,-66 33,-81 L37,-70 Q6,-54 -29,-65 Z', grad(band), 2.2) + P('M-64,-52 Q-48,-70 -26,-68 Q6,-58 38,-73 Q60,-74 70,-62 Q58,-46 8,-46 Q-46,-42 -64,-52 Z', grad(c)) + L('M-52,-54 Q-10,-46 56,-62 M-36,-60 Q-28,-62 -20,-61', dk(c, .5), 1.8) + L('M-56,-55 Q-44,-65 -30,-65', lt(c, .55), 2) + P('M6,-80 l12,-2 l2,12 l-12,2 Z', grad(metal), 2) + P('M10,-76.5 l5,-1 l1,5 l-5,1 Z', dk(band, .4), 1.1)
def helm(c, eyes='#ffb13d'):
    return P('M-34,-8 Q-46,-46 -28,-74 Q-6,-96 22,-88 Q42,-78 44,-52 L46,-12 Q34,2 14,2 Q-18,6 -34,-8 Z', grad(c, a=.45, b=.5)) + P('M-28,-74 Q-6,-100 22,-89 L24,-82 Q2,-90 -20,-68 Z', grad(lt(c, .2), a=.5), 2.2) + P('M2,-54 L45,-54 L46,-41 L4,-40 Z', '#0b0912', 2.2) + E(17, -47, 6, 2.7, eyes) + E(36, -47.5, 4.8, 2.5, eyes) + P('M0,-39 L47,-41 L45,-12 Q32,4 14,2 L2,-2 Z', grad(c, a=.5), 2.4) + ''.join(L(f'M{x},{-31} L{x-.6},{-10}', INK, 2.8) for x in (12, 20, 28, 36)) + E(-15, -40, 8, 8.5, grad(lt(c, .1), a=.5), 2.2) + E(-15, -40, 2.6, 2.8, dk(c, .3), 1.2) + L('M-26,-16 Q-36,-46 -22,-66 M-12,-28 L-10,2', dk(c, .55), 1.8) + L('M-30,-34 Q-32,-58 -18,-72 M4,-34 L42,-36 M6,-76 Q18,-80 28,-74', '#ffffff', 2.1, .6) + ''.join(E(x, y, 1.3, 1.3, lt(c, .6), .8) for x, y in ((-26, -12), (-4, -4), (42, -34), (4, -8)))

# ---------------------------------------------------------------- items (drawn round the hand)
AMB, CYA, VIO = '#ffb13d', '#4fe6d4', '#b678ff'
def lantern(glow=AMB, metal='#5a4632'): return L('M0,0 L1,10', INK, 4.6) + L('M0,0 L1,10', metal, 2) + G(1, 10, 0, P('M-7,4 Q0,-6 7,4 Z', grad(metal), 2.2) + P('M-9,4 L9,4 L10,8 L-10,8 Z', grad(metal), 2) + P('M-8,8 L8,8 L9,27 L-9,27 Z', dk(glow, .18), 2.4) + P('M-5.5,10 L5.5,10 L6,25 L-6,25 Z', glow, 0) + P('M0,12 Q4.5,18 0,24 Q-4.5,18 0,12 Z', '#fff6d8', 0) + L('M-2.6,9 L-3,26 M3,9 L3.4,26', metal, 1.7) + P('M-11,27 L11,27 L9,32 L-9,32 Z', grad(metal), 2))
def orb(glow=VIO): return G(4, -20, 0, E(0, 0, 11, 11, dk(glow, .2), 2.2) + E(0, 0, 9, 9, glow) + E(-1, -1, 5, 5, '#f6ecff') + E(12, -12, 2.2, 2.2, glow) + E(-11, -13, 1.6, 1.6, glow) + E(15, 5, 1.5, 1.5, glow))
def flame(glow=AMB, k=1): return G(4, -7, 0, P('M0,2 Q-13,-4 -8,-18 Q-6,-12 -3,-13 Q-6,-25 4,-34 Q3,-24 9,-18 Q10,-22 9,-25 Q16,-14 11,-4 Q7,3 0,2 Z', glow, 2, dk(glow, .45)) + P('M1,0 Q-6,-5 -2,-13 Q1,-9 3,-17 Q9,-9 6,-3 Q4,1 1,0 Z', '#fff3cf', 0) + E(-10, -30, 1.6, 1.8, glow) + E(13, -33, 1.4, 1.6, glow), k, k)
def book(c='#6b2f35', page='#e8dcc0'): return G(6, -7, -14, P('M-17,-9 L19,-13 L22,9 L-14,14 Z', grad(c), 2.6) + P('M-15,-10 Q-5,-16 2,-11 Q10,-17 20,-13.5 L21,5 Q12,1 3,8 Q-6,3 -13,10 Z', grad(page, a=.3, b=.2), 2) + L('M2,-11 L3,8 M-11,-7 Q-5,-10 -1,-7 M-11,-3 Q-5,-6 0,-3 M-10,1 Q-4,-2 0,1 M6,-9 Q11,-12 17,-9 M6,-5 Q11,-8 17,-5 M7,-1 Q12,-4 18,-1', '#8d7a5c', 1.2))
def sword(blade='#b9c4d6', grip='#7a5a2e'): return G(2, 0, -26, P('M10,-4.6 L56,-4 L67,.6 L56,4.6 L10,4.6 Z', grad(blade, 0, 0, 0, 1, .6, .3), 2.4) + L('M12,0 L58,.4', dk(blade, .35), 1.6) + L('M13,-2.4 L55,-2', '#fff', 1.4, .9) + P('M5,-11 L10,-11 L11,11 L6,11 Z', grad(grip, a=.5), 2) + P('M-11,-2.8 L5,-2.8 L5,2.8 L-11,2.8 Z', dk(grip, .3), 2) + E(-13, 0, 3.6, 3.6, grad(grip, a=.5), 1.8))
def shield(c, edge): return G(6, 2, 4, P('M-16,-22 Q2,-28 19,-22 Q22,6 2,28 Q-18,8 -16,-22 Z', grad(edge, a=.5), 2.8) + P('M-11,-17 Q2,-22 14.5,-17 Q16,4 2,20 Q-12.5,5 -11,-17 Z', grad(c, a=.4), 1.8) + L('M2,-19 L2,19 M-11,-4 L15,-4', dk(edge, .2), 2.4) + L('M-8,-14 Q-9,0 -3,9', '#fff', 1.8, .55) + ''.join(E(x, y, 1.4, 1.4, lt(edge, .6), .8) for x, y in ((-12.6, -18.6), (16, -18.6), (2, 23.6))))
def knife(): return G(2, 0, -18, P('M6,-3 L26,-2.4 L32,1 L25,3.4 L6,3 Z', grad('#b9c4d6', a=.6), 2) + P('M-8,-2.6 L6,-2.6 L6,2.8 L-8,2.8 Z', '#4a382a', 1.8))

# ---------------------------------------------------------------- the wolf skeleton
def fur(pts, c, depth=6, step=13, w=3, **k):
    """A closed outline that breaks into tufts."""
    out = []
    n = len(pts)
    for i in range(n):
        (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % n]; d = math.hypot(x2 - x1, y2 - y1); m = max(1, round(d / step))
        for q in range(m):
            f = q / m; x, y = x1 + (x2 - x1) * f, y1 + (y2 - y1) * f; g = (q + .62) / m; X, Y = x1 + (x2 - x1) * g, y1 + (y2 - y1) * g
            v = depth * (.55 + .95 * abs(sin(i * 2.7 + q * 1.9))); out += [(x, y), (X + (y2 - y1) / d * v + (x2 - x1) / d * v * .7, Y - (x2 - x1) / d * v + (y2 - y1) / d * v * .7)]
    return P('M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in out) + ' Z', grad(c, **k), w)
def wolf(t, c, belly, cloth, plate=None, eyes=AMB, leather='#5a3a26', claw='#e6dcc8'):
    s = sin(2 * pi * t); w1, w2 = sin(4 * pi * t), sin(4 * pi * t + 1.2)
    def leg(ph, hx):
        a = 40 * sin(2 * pi * ph) * pi / 180; k = (34 + 46 * max(0, cos(2 * pi * ph))) * pi / 180; b = a - k; q = b + (52 - 16 * max(0, cos(2 * pi * ph))) * pi / 180
        h = (hx, 0); kn = (hx + 6 + 23 * sin(a), 21 * cos(a)); ho = (kn[0] + 19 * sin(b), kn[1] + 19 * cos(b)); fo = (ho[0] + 13 * sin(q), ho[1] + 13 * cos(q)); return h, kn, ho, fo, q
    n, f = leg(t, 108), leg(t + .5, 122); low = max(n[3][1], f[3][1]) + 8; hy = 239 - low - 6 * s * s
    foot = lambda: P('M-9,-6 Q2,-11 11,-5 Q20,-3 22,6 Q10,10 -8,8 Q-13,2 -9,-6 Z', grad(c), 2.6) + L('M8,0 Q9,4 9,7 M14,0 Q15,3 15,6', INK, 1.6) + ''.join(P(f'M{x},{y} l6,2 l-6,3 Z', claw, 1.4) for x, y in ((20, 1), (15, 5), (9, 6)))
    def L_(l): q = [(x, y + hy) for x, y in l[:4]]; return limb(q[:2], 21, c) + L(f'M{q[0][0]-4:.1f},{q[0][1]+4:.1f} q6,2 9,8 M{q[0][0]+4:.1f},{q[0][1]+12:.1f} q4,1 6,5', dk(c, .5), 1.7) + limb(q[1:], 11.5, c) + G(q[3][0], q[3][1], 0, foot())
    def A_(near):
        sw = s * (-1 if near else 1); a = (128, hy - 40) if near else (150, hy - 44); e = (a[0] + 6 - sw * 14, a[1] + 24); h = (e[0] + 20 - sw * 8, e[1] + 13 - sw * 9)
        def seg(p, q, r1, r2):
            d = math.degrees(math.atan2(q[1] - p[1], q[0] - p[0])); n_ = math.hypot(q[0] - p[0], q[1] - p[1])
            return G(p[0], p[1], d, P(f'M-9,{-r1*.7} Q2,{-r1*1.25} {n_*.55:.1f},{-r1} Q{n_*.9:.1f},{-r2*1.05} {n_+3:.1f},{-r2*.8} L{n_+3:.1f},{r2*.8} Q{n_*.85:.1f},{r2*1.1} {n_*.62:.1f},{r1*.95} l-3,6 l-5,-5 l-4,6 l-5,-6 Q-2,{r1} -9,{r1*.7} Z', grad(c, .1, 0, .3, 1), 2.8) + L(f'M0,{-r1*.35} Q{n_*.4:.1f},{-r1*.7} {n_*.75:.1f},{-r2*.4} M{n_*.2:.1f},{r1*.4} q6,-2 9,-6', dk(c, .5), 1.7) + L(f'M-3,{-r1*.75} Q{n_*.4:.1f},{-r1*1.02} {n_*.8:.1f},{-r2*.75}', lt(c, .5), 1.7))
        o = seg(a, e, 12, 9) + seg(e, h, 9.5, 7) + G((e[0] + h[0]) / 2 + 2, (e[1] + h[1]) / 2, math.degrees(math.atan2(h[1] - e[1], h[0] - e[0])), P('M-8,-9.5 L7,-9 L7,9 L-8,9.5 Z', grad(leather), 2.4) + L('M-4,-8 L-4,8 M3,-8 L3,8', dk(leather, .5), 1.4) + E(-.5, -1, 2, 2, '#c7a45a', 1))
        o += G(h[0] + 3, h[1] + 2, 24, P('M-8,-8 Q2,-12 10,-6 Q14,0 10,7 Q0,12 -8,7 Z', grad(c), 2.6) + ''.join(P(f'M{x},{y} Q{x+9},{y+1} {x+13},{y+7} Q{x+5},{y+6} {x-1},{y+5} Z', claw, 1.6) for x, y in ((9, -7), (10, -1), (7, 4))))
        if near and plate: o += G(a[0] - 2, a[1] - 3, -14, P('M-17,-2 Q-13,-19 4,-18 Q18,-14 17,3 Q8,12 -3,11 Q-15,9 -17,-2 Z', grad(plate, a=.55), 3) + L('M-15,3 Q0,11 16,3', INK, 1.7) + L('M-11,-6 Q-5,-14 5,-13', '#fff', 2.2, .75) + E(1, -3, 4, 4, grad(plate, a=.7), 1.5))
        return o
    tx, ty = 92, hy - 8
    tail = fur([(tx + 8, ty - 7), (tx - 16, ty - 4 + w1 * 2), (tx - 38, ty - 20 + w2 * 5), (tx - 50, ty - 44 + w2 * 7), (tx - 56, ty - 22 + w2 * 6), (tx - 44, ty + 4 + w1 * 4), (tx - 18, ty + 16), (tx + 8, ty + 10)][::-1], c, 6, 13) + L(f'M{tx-6},{ty+3} Q{tx-34},{ty-2+w1*2:.1f} {tx-47},{ty-28+w2*6:.1f}', lt(c, .4), 2.2)
    torso = fur([(100, hy + 8), (92, hy - 14), (98, hy - 44), (120, hy - 66), (150, hy - 66), (164, hy - 46), (156, hy - 20), (142, hy + 8)], c, 6, 14) + P(f'M126,{hy+2} Q122,{hy-24} 138,{hy-44} Q158,{hy-50} 160,{hy-38} Q154,{hy-14} 142,{hy+4} Z', grad(belly), 1.6, dk(belly, .3)) + L(f'M132,{hy-26} Q142,{hy-22} 152,{hy-28} M130,{hy-14} Q139,{hy-10} 148,{hy-15} M144,{hy-42} L143,{hy-8}', dk(belly, .4), 1.6) + L(f'M104,{hy-14} q4,-6 2,-12 M106,{hy-32} q5,-5 4,-12 M114,{hy-48} q6,-3 7,-9', dk(c, .5), 1.8)
    cl = P(f'M96,{hy-8} Q120,{hy+4} 150,{hy-6} L154,{hy+14} L144,{hy+11+w1:.1f} L138,{hy+22} L128,{hy+13} L118,{hy+23+w2:.1f} L110,{hy+13} L98,{hy+17} Z', grad(cloth), 2.8) + L(f'M112,{hy+1} L110,{hy+13} M134,{hy+1} L134,{hy+14}', dk(cloth, .5), 1.7) + P(f'M95,{hy-12} Q121,{hy-1} 152,{hy-11} L152,{hy-3} Q121,{hy+7} 95,{hy-3} Z', grad(leather), 2.4) + E(132, hy - 1.5, 5, 5, grad('#c7a45a', a=.5), 1.8)
    strap = L(f'M104,{hy-46} Q128,{hy-34} 150,{hy-10}', INK, 8) + L(f'M104,{hy-46} Q128,{hy-34} 150,{hy-10}', leather, 5) + L(f'M106,{hy-46} Q128,{hy-36} 149,{hy-13}', lt(leather, .35), 1.2)
    jaw = 2 + 2 * w1
    head = P('M-18,-52 Q-24,-76 -12,-90 Q2,-80 8,-60 Z', grad(c), 3) + P('M-12,-60 Q-15,-74 -9,-81 Q-1,-73 2,-62 Z', '#7a4a50', 1.4)
    head += P(f'M20,{-14+jaw*.4:.1f} Q44,{-4+jaw:.1f} 64,{-12+jaw:.1f} Q68,{-6+jaw:.1f} 58,{0+jaw:.1f} Q36,{8+jaw*.6:.1f} 14,2 Z', grad(c), 2.8) + P(f'M24,-22 L68,-26 L64,{-12+jaw:.1f} Q42,{-4+jaw:.1f} 22,-12 Z', '#4a1820', 2) + P(f'M34,{-11+jaw*.6:.1f} Q48,{-14+jaw:.1f} 58,{-10+jaw:.1f} Q48,{-5+jaw:.1f} 34,{-7+jaw*.6:.1f} Z', '#b4505a', 1.2)
    head += ''.join(P(f'M{x},{-23.5-i*.4} l2.6,{7 if i % 2 else 9.5} l3.4,-{7 if i % 2 else 9.5} Z', '#f2ead8', 1.3) for i, x in enumerate((30, 38, 46, 54, 61))) + ''.join(P(f'M{x},{-10+jaw:.1f} l2.2,-7 l3,6.4 Z', '#f2ead8', 1.3) for x in (38, 47, 56))
    head += fur([(-30, 0), (-34, -30), (-22, -56), (4, -68), (28, -62), (40, -48), (70, -38), (74, -28), (66, -23), (30, -20), (18, -8), (4, 6), (-14, 10)], c, 5.5, 14, 3, a=.24) + P('M30,-44 Q52,-46 72,-36 Q74,-29 66,-26 Q46,-24 32,-24 Q26,-34 30,-44 Z', grad(lt(c, .2), a=.3), 0) + P('M64,-40 Q75,-41 76,-33 Q72,-28 65,-31 Z', '#1a1622', 2) + E(68, -37, 2, 1.3, '#aab6d0', o=.8) + L('M46,-32 L47,-31 M52,-30 L53,-29 M41,-29 L42,-28', INK, 1.8)
    head += P('M12,-44 L34,-38 Q30,-29 18,-32 Z', '#1a1622', 1.4) + P('M17,-41 L31,-37 Q27,-32 20,-34 Z', eyes, 0) + E(25, -36.5, 1.5, 2.6, INK) + L('M8,-50 Q22,-48 36,-40', INK, 3.4) + L('M-22,-28 q5,-3 6,-9 M-16,-10 q6,-3 8,-9 M-14,-42 q5,-1 8,-6 M-4,-2 q5,-3 6,-8 M2,-56 q6,1 9,-2', dk(c, .5), 1.9) + L('M-27,-24 Q-26,-46 -8,-59 M8,-63 Q22,-61 32,-52', lt(c, .55), 2)
    head += P('M2,-58 Q4,-80 20,-88 Q28,-74 26,-56 Z', grad(c), 3) + P('M9,-60 Q11,-74 18,-79 Q22,-70 20,-59 Z', '#a0626a', 1.4) + L('M5,-64 Q8,-78 17,-84', lt(c, .5), 1.6)
    return A_(False) + tail + L_(f) + torso + strap + cl + L_(n) + G(150, hy - 52, 4 + 2.4 * w2, head) + A_(True)

# ---------------------------------------------------------------- render: one light for every part
def light(im, glows):
    n = im.width; u = n / 256; a = np.asarray(im).astype(float) / 255; A = a[..., 3]; rgb = a[..., :3]
    img = lambda m: Image.fromarray((np.clip(m, 0, 1) * 255).astype('uint8')); sh = lambda m, x, y: np.roll(np.roll(m, round(y * u), 0), round(x * u), 1)
    lit = np.zeros(A.shape); col = np.zeros(rgb.shape)
    for g in glows:
        c = np.array([int(g[i:i + 2], 16) / 255 for i in (1, 3, 5)]); m = (np.abs(rgb - c).sum(-1) < .04) * (A > .9); lit = np.maximum(lit, m)
        col += (np.asarray(img(m).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(9 * u))) / 255)[..., None] * c
    inner = np.asarray(img((A > .6) * 1.).filter(ImageFilter.MinFilter(2 * round(2.2 * u) + 1))) / 255
    rim = np.clip(inner - sh(inner, 2.4, 2.4), 0, 1) * .5
    shade = np.asarray(img(np.clip(inner - sh(inner, -15, -11), 0, 1)).filter(ImageFilter.GaussianBlur(5 * u))) / 255 * inner * .5 * (lit == 0) * (1 - np.clip(col.max(-1) * 2.2, 0, 1))
    yy = np.mgrid[0:n, 0:n][0] / n
    lum = rgb.mean(-1, keepdims=True); out = (lum + (rgb - lum) * .9) * (1.06 - .16 * yy)[..., None]
    out = out * (1 - shade[..., None]) + np.array([.10, .10, .24]) * shade[..., None]; out = out * (1 - rim[..., None]) + np.array([.80, .88, 1.]) * rim[..., None]
    out = np.where(lit[..., None] > 0, rgb, out); near = np.clip(col * 1.5, 0, 1); out = 1 - (1 - np.clip(out, 0, 1)) * (1 - near * .55)      # light falls on the character too
    halo = np.clip(col.max(-1) * 1.5, 0, .55); tint = col / np.maximum(col.max(-1, keepdims=True), 1e-3); al = np.maximum(A, halo); f = np.where(A[..., None] > .02, out, tint)
    return Image.fromarray((np.clip(np.dstack([f, al]), 0, 1) * 255).astype('uint8'), 'RGBA')
def render(role, t, size=512):
    DEFS.clear(); _n[0] = 0; body, glows = role(t); svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" width="{size}" height="{size}"><defs>{"".join(DEFS)}</defs>{body}</svg>'
    return light(Image.open(io.BytesIO(bytes(resvg_py.svg_to_bytes(svg_string=svg)))).convert('RGBA'), glows)
