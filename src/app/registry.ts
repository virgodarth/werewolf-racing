// The roster at load (Story 4.1, FR-30, FR-43, FR-44): fetched from the URL Vite emits for the one roster file (A-124).
import { validateRegistry, type RegistryError, type Role } from '../engine';

export type RosterResult =
  | { kind: 'ok'; roles: Role[] }
  | { kind: 'unavailable'; reason: string }
  | { kind: 'invalid'; errors: RegistryError[] };

/** Never throws: every failure is a result. Only `roles` is passed on; the engine reads id, names, faction and colour. */
export async function loadRoster(url: string): Promise<RosterResult> {
  let body: unknown;
  try {
    const res = await fetch(url);
    if (!res.ok) return { kind: 'unavailable', reason: `HTTP ${res.status}` };
    const type = res.headers.get('content-type') ?? '';
    // vite preview and GitHub Pages can answer a missing file with an HTML page and status 200.
    if (!type.includes('json')) return { kind: 'unavailable', reason: `not JSON (${type || 'no content-type'})` };
    body = await res.json();
  } catch (e) {
    return { kind: 'unavailable', reason: e instanceof Error ? e.message : String(e) };
  }
  const roles = (body as { roles?: unknown } | null)?.roles;
  if (!Array.isArray(roles)) return { kind: 'unavailable', reason: 'no roles array' };
  const errors = validateRegistry(roles);
  return errors.length > 0 ? { kind: 'invalid', errors } : { kind: 'ok', roles: roles as Role[] };
}
