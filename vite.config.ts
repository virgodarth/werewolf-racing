import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './', // relative asset paths, so dist/ works under a GitHub Pages project path (CH-04)
  build: {
    rolldownOptions: {
      input: { index: 'index.html', arena: 'arena.html' }, // arena.html: the Task 3.a harness (A-114)
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
    // The statistical suite is slow; it runs only through `npm run test:stat`.
    exclude: ['**/node_modules/**', '**/*.stat.test.ts'],
  },
});
