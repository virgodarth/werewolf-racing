import { describe, expect, it } from 'vitest';
import roster from '../../docs/discovery/werewolf-chase/role-roster-195.json';
import type { Role } from '../engine';
import { FACTION_SYMBOL, spriteFor, tintOf } from './placeholder';
import { keyOf, PLACEHOLDER } from './residency';

const roles = roster.roles as Role[];
const byId = new Map(roles.map((r) => [r.id, r]));

describe('placeholder runner (AC-FE-03 c)', () => {
  it('tints with the role faction colour from the registry', () => {
    expect(tintOf(byId.get('V001')!)).toBe(0xd4ac67);
    expect(tintOf(byId.get('W076')!)).toBe(0xa94a48);
    for (const r of roles) expect(tintOf(r)).toBe(parseInt(r.color.slice(1), 16));
  });

  it('a role with its texture ready draws its own strip, untinted', () => {
    expect(spriteFor(byId.get('V001')!, 'run', () => true)).toEqual({ key: keyOf('V001', 'run'), tint: null });
  });

  it('a role whose texture is not ready, or that failed, draws the placeholder strip of the same anim, tinted', () => {
    const r = byId.get('I131')!;
    expect(spriteFor(r, 'victory', () => false)).toEqual({ key: keyOf(PLACEHOLDER, 'victory'), tint: 0x8062a8 });
  });

  it('every faction has a symbol for the caption plate, not baked into the sprite', () => {
    expect(Object.keys(FACTION_SYMBOL).sort()).toEqual(['INDEPENDENT', 'SPECIAL', 'VILLAGE', 'WEREWOLF']);
    for (const svg of Object.values(FACTION_SYMBOL)) expect(svg).toMatch(/^<svg[^>]*aria-hidden="true"/);
  });
});
