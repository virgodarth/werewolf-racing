import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    // The statistical suite is slow; it runs only through `npm run test:stat`.
    exclude: ['**/node_modules/**', '**/*.stat.test.ts'],
  },
});
