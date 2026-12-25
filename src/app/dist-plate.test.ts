// WI-20261223-02 AC-FE-59 (NFR-153, FR-265): after `pnpm build`, the build holds nothing of Virgo's plate or mockup:
// no file with their sha256 or a name containing theirs under dist/ or public/, and no dist file with the plate's docs
// path or either stand-in label. Run after a build (AC-FE-59's command builds first).
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { LABEL, PLATE_PATH } from '../arena/standin';

// the project has no @types/node (src/build/node-fs.d.ts declares the few node:fs calls used): paths by template, text
// by TextDecoder, sha256 by WebCrypto
const join = (...p: string[]) => p.join('/');
const text = (p: string) => new TextDecoder().decode(readFileSync(p));

const REF = 'docs/discovery/werewolf-chase/design/wi-20261223-02/reference'; // committed on main at 383bac2
const NAMES = ['virgo-tet-market-plate.webp', 'virgo-tet-market-mockup.webp'];
/** The reference files: this checkout's, else the main checkout's (a worktree's .git file names it). */
function refFile(name: string): string | null {
  const here = join(REF, name);
  if (existsSync(here)) return here;
  try {
    const main = /^gitdir:\s*(.+?)\/\.git\/worktrees\//m.exec(text('.git'))?.[1];
    const there = main && join(main, REF, name);
    return there && existsSync(there) ? there : null;
  } catch {
    return null;
  }
}
const walk = (dir: string): string[] =>
  existsSync(dir) ? readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isFile() ? [join(dir, d.name)] : walk(join(dir, d.name)))) : [];
const sha = async (p: string) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', readFileSync(p) as Uint8Array<ArrayBuffer>))].map((b) => b.toString(16).padStart(2, '0')).join('');

// `pnpm test` can run before any build (AC-FE-21's order): without dist/ the checks skip; AC-FE-59's command builds first
describe.skipIf(!existsSync('dist/index.html'))('no plate in the build (AC-FE-59, NFR-153)', () => {
  const dist = walk('dist');
  const files = [...dist, ...walk('public')];

  it('AC-FE-59: dist/ holds the build', () => {
    expect(dist.length).toBeGreaterThan(5);
  });

  it('AC-FE-59: no file under dist/ or public/ has the sha256 of the plate or the mockup, or a name containing theirs', async () => {
    const refs = NAMES.map(refFile).filter((p): p is string => p !== null);
    expect(refs.length, `reference files found: ${refs.join(', ')}`).toBeGreaterThan(0);
    const banned = new Set(await Promise.all(refs.map(sha)));
    const sizes = new Set(refs.map((p) => statSync(p).size));
    for (const f of files) {
      expect(f.toLowerCase(), f).not.toContain('virgo-tet');
      if (sizes.has(statSync(f).size)) expect(banned.has(await sha(f)), f).toBe(false);
    }
  });

  it("AC-FE-59: no dist file contains the plate's docs/ path or either stand-in label", () => {
    const needles = [PLATE_PATH, 'virgo-tet-market', LABEL.en, LABEL.vi];
    for (const f of dist.filter((p) => /\.(js|css|html|json|map)$/.test(p))) {
      const body = text(f);
      for (const n of needles) expect(body.includes(n), `${f} holds "${n}"`).toBe(false);
    }
  });
});
