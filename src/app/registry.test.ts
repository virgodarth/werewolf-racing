import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadRoster } from './registry';

const ROSTER_PATH = '/docs/discovery/werewolf-chase/role-roster-195.json';
const ROSTER_TEXT = import.meta.glob<string>('/docs/discovery/werewolf-chase/role-roster-195.json', { query: '?raw', import: 'default', eager: true })[ROSTER_PATH] as string;

const serve = (body: string, init: { status?: number; type?: string } = {}) =>
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(body, { status: init.status ?? 200, headers: { 'content-type': init.type ?? 'application/json' } })),
  );

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('loadRoster (AC-FE-01)', () => {
  it('(a) loads the real roster: 195 roles, 75/55/40/25', async () => {
    serve(ROSTER_TEXT);
    const r = await loadRoster('/assets/roster.json');
    expect(r.kind).toBe('ok');
    if (r.kind !== 'ok') return;
    expect(r.roles).toHaveLength(195);
    const by = (f: string) => r.roles.filter((x) => x.faction === f).length;
    expect([by('VILLAGE'), by('WEREWOLF'), by('INDEPENDENT'), by('SPECIAL')]).toEqual([75, 55, 40, 25]);
    expect(fetch).toHaveBeenCalledWith('/assets/roster.json');
  });

  it.each([
    ['status 404', () => serve('nope', { status: 404, type: 'text/plain' })],
    ['an HTML page with status 200', () => serve('<!doctype html>', { type: 'text/html' })],
    ['JSON that does not parse', () => serve('{"roles": [')],
    ['JSON without a roles array', () => serve('{"roles": 3}')],
    ['a network failure', () => vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('offline'))))],
  ])('(b) %s is unavailable and never throws', async (_label, arrange) => {
    arrange();
    const r = await loadRoster('/x.json');
    expect(r.kind).toBe('unavailable');
  });

  it('(c) a roster that fails validateRegistry is invalid, with codes and ids', async () => {
    const roster = JSON.parse(ROSTER_TEXT) as { roles: { faction: string }[] };
    roster.roles[0]!.faction = 'village';
    serve(JSON.stringify(roster));
    const r = await loadRoster('/x.json');
    expect(r).toEqual({ kind: 'invalid', errors: [{ code: 'REGISTRY_FACTION_INVALID', ids: ['V001'] }] });
  });
});
