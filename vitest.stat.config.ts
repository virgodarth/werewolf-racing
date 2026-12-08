import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['src/**/*.stat.test.ts'],
    testTimeout: 1_800_000, // A-81
    silent: false, // the statistic of every check goes into the run log
  },
});
