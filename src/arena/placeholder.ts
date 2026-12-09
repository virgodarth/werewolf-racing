// FR-31 placeholder runner (A-109): one greyscale set tinted at runtime with the role's faction colour.
// The faction symbol goes on the caption plate, never into the sprite.
import type { Faction, Role } from '../engine';
import type { Anim } from './assets';
import { keyOf, PLACEHOLDER } from './residency';

/** The registry colour as a Phaser tint. */
export const tintOf = (role: Role): number => parseInt(role.color.slice(1), 16);

/** The strip to draw: the role's own when its texture is ready, else the placeholder of the same anim, tinted. */
export function spriteFor(role: Role, anim: Anim, ready: (key: string) => boolean): { key: string; tint: number | null } {
  const own = keyOf(role.id, anim);
  return ready(own) ? { key: own, tint: null } : { key: keyOf(PLACEHOLDER, anim), tint: tintOf(role) };
}

const svg = (body: string) =>
  `<svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="currentColor">${body}</svg>`;

/** Design spec, Tokens: house, paw, four-point star, half-filled circle. */
export const FACTION_SYMBOL: Record<Faction, string> = {
  VILLAGE: svg('<path d="M8 1.5 15 7.5h-2.2V14.5H9.6v-4H6.4v4H3.2V7.5H1z"/>'),
  WEREWOLF: svg(
    '<ellipse cx="8" cy="11" rx="3.6" ry="3"/><circle cx="3.2" cy="6.8" r="1.6"/><circle cx="6" cy="3.6" r="1.6"/><circle cx="10" cy="3.6" r="1.6"/><circle cx="12.8" cy="6.8" r="1.6"/>',
  ),
  INDEPENDENT: svg('<path d="M8 .8 9.9 6.1 15.2 8 9.9 9.9 8 15.2 6.1 9.9.8 8 6.1 6.1z"/>'),
  SPECIAL: svg(
    '<circle cx="8" cy="8" r="6.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 1.8a6.2 6.2 0 0 1 0 12.4z"/>',
  ),
};
