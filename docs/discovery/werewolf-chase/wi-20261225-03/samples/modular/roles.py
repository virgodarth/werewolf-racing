"""Eight recipes: five after Virgo's sample sheet, three made only by re-using their parts."""
from kit import *
STEEL, SKIN, LEATHER, BRASS = '#7d889d', '#f0c8a8', '#5a3a26', '#c7a45a'

def plague_doctor(t, coat_c='#3b3a44', band='#5a3a26', glow='#e8e052'):
    j = human(t); b = '#2a2730'
    return U(j, arm(j, False, coat_c, b, 'run')) + legs(j, 'leg_f', '#2b2934', boot(b)) + legs(j, 'leg_n', '#34313e', boot(b, BRASS)) + U(j, coat(j, coat_c, long=22, buttons=BRASS) + belt(j, LEATHER, BRASS, pouch='#6b4128', strap=True) + capelet(j, dk(coat_c, .12), clasp=BRASS) + H(j, beak() + hat_flat('#403d48', band)) + arm(j, True, coat_c, b, 'hold', cuff='#2f2c38', item=lantern(glow))), [glow]
def alpha_wolf(t, c='#6f6570', belly='#a39aa0', cloth='#6b4a30', plate=STEEL, eyes=AMB): return wolf(t, c, belly, cloth, plate, eyes), [eyes]
def mage(t, robe='#3f3566', hair='#5b3b2c', glow=VIO):
    j = human(t); shoe = '#3a2a30'
    return fit(U(j, cloak_back(j, robe, 62) + arm(j, False, robe, SKIN, 'up', cuff=BRASS, item=orb(glow))) + legs(j, 'leg_f', '#2c2740', boot(shoe)) + legs(j, 'leg_n', '#332d4a', boot(shoe, BRASS)) + U(j, coat(j, robe, trim=BRASS, long=24) + belt(j, LEATHER, BRASS, pouch='#7a4a2c') + capelet(j, lt(robe, .06), trim=BRASS, clasp=glow) + H(j, face(SKIN, '#4d6a8c', hair, glasses='#c7a45a') + hair_bob(hair) + hat_witch(robe, LEATHER, BRASS)) + arm(j, True, robe, SKIN, 'hold', cuff=BRASS, item=book())), .88), [glow]
def cultist(t, robe='#54305a', trim=BRASS, glow=AMB, horns='#a8977c'):
    j = human(t); d = '#1c1826'
    return fit(U(j, arm(j, False, robe, d, 'up', cuff=trim, item=flame(glow, .8))) + legs(j, 'leg_f', d, boot('#2a2030')) + legs(j, 'leg_n', d, boot('#2a2030', trim)) + U(j, coat(j, robe, trim=trim, long=25, flare=.95) + belt(j, '#3a2430', trim) + capelet(j, robe, trim=trim, clasp=trim) + H(j, hood(robe, trim, eyes=glow, horns=horns, badge=trim)) + arm(j, True, robe, d, 'back', cuff=trim, item=flame(glow, .9))), .95 if horns else 1), [glow]
def knight(t, steel=STEEL, cape='#33364a', eyes=AMB):
    j = human(t); x, y = j['sho']; k = '#2c2c38'
    chest = P(f'M{x-20},{y-7} Q{x-25},{y+20} {x-17},{y+38} Q{x},{y+45} {x+18},{y+36} Q{x+25},{y+16} {x+17},{y-7} Q{x},{y-13} {x-20},{y-7} Z', grad(steel, a=.5)) + L(f'M{x+6},{y-8} Q{x+12},{y+14} {x+7},{y+38} M{x-20},{y+20} Q{x},{y+29} {x+21},{y+18} M{x-18},{y+29} Q{x},{y+37} {x+19},{y+27}', INK, 1.8) + L(f'M{x-14},{y-2} Q{x-19},{y+10} {x-15},{y+18}', '#fff', 2.4, .6)
    skirt = ''.join(P(f'M{x+a},{y+36} l12,1 l{2+j["swing"]*2:.1f},15 l-14,1 Z', grad(steel, a=.4), 2.2) for a in (-20, -8, 5))
    return U(j, cloak_back(j, cape, 64) + arm(j, False, steel, steel, 'down', w=12.5, item=sword())) + legs(j, 'leg_f', dk(steel, .3), greave(steel), 14) + legs(j, 'leg_n', dk(steel, .15), greave(steel), 14) + U(j, skirt + chest + belt(j, LEATHER, BRASS) + H(j, helm(steel, eyes)) + arm(j, True, steel, steel, 'hold', w=12.5, plate=steel, item=shield('#5b6680', '#97a3b8'))), [eyes]
# --- built only from parts above
def white_wolf(t): return alpha_wolf(t, '#c3cbd8', '#e8ecf2', '#39465e', None, CYA)
def crimson_priest(t): return cultist(t, '#7a2330', '#d8b25a', AMB, None)
def seer(t):
    j = human(t); r, gold = '#2f6f73', BRASS
    return U(j, cloak_back(j, '#b5771f', 54) + arm(j, False, '#d9ccb0', '#c98d62', 'run', cuff=gold)) + legs(j, 'leg_f', '#1f4c50', boot('#7a4a2c')) + legs(j, 'leg_n', '#26595d', boot('#7a4a2c', gold)) + U(j, coat(j, r, trim=gold, long=23) + belt(j, LEATHER, gold, pouch='#8a5a34') + capelet(j, '#e2a23b', trim='#b5771f', clasp=CYA) + H(j, hood('#e2a23b', '#b5771f', inner='#8a5a3e', facein=G(2, 1, 0, eye(14, -33, 8.6, '#5a7d6a') + eye(33, -34, 7.8, '#5a7d6a', .8) + L('M7,-46 Q14,-50 21,-45 M28,-46 Q33,-50 38,-45', '#4a2c1e', 2.8) + L('M20,-15 Q25,-12 30,-16', '#4a2018', 2)))) + arm(j, True, '#d9ccb0', '#c98d62', 'hold', cuff=gold, item=lantern(CYA))), [CYA]
ROLES = {'I144': plague_doctor, 'W078': alpha_wolf, 'V018': mage, 'I135': cultist, 'V024': knight, 'V001': seer, 'W077': white_wolf, 'I138': crimson_priest}
