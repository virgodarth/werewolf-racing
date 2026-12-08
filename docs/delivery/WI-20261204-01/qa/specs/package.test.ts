// TC-01 / TC-Q01 (AC-FE-01). The npm ci/typecheck/test/build run itself is a script check, not a Vitest case.
import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
const pkg = JSON.parse(readFileSync('package.json', 'utf8')); // vitest runs from the repo root
it('TC-Q01 pins toolchain, no runtime deps, engines and scripts', () => {
  expect(pkg.devDependencies).toMatchObject({ typescript: '7.0.2', vite: '8.4.1', vitest: '5.1.2' });
  expect(pkg.dependencies ?? {}).toEqual({});
  expect(pkg.engines.node).toBe('^22.12.0 || ^24.0.0 || >=26.0.0');
  for (const s of ['typecheck', 'test', 'test:stat', 'build']) expect(pkg.scripts[s]).toBeTruthy();
});
