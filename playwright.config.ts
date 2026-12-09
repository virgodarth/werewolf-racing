import { defineConfig } from '@playwright/test';

// pnpm runs vite preview in its own process group and forwards SIGTERM to it; Playwright's default SIGKILL would
// leave the server running and the test run waiting on it.
const SHUTDOWN = { signal: 'SIGTERM', timeout: 5_000 } as const;

// A-113: the Chrome installed on this Mac; no browser is downloaded. Tests run on the production build (A-114).
export default defineConfig({
  testDir: 'e2e',
  timeout: 120_000,
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0, // locally a flake should show, not be retried away
  reporter: [['list'], ['junit', { outputFile: 'test-results/junit.xml' }]],
  use: {
    baseURL: 'http://127.0.0.1:4173/',
    channel: 'chrome',
    viewport: { width: 1280, height: 720 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // Headless Chrome needs SwiftShader for WebGL on some machines.
    launchOptions: { args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] },
  },
  webServer: [
    {
      command: 'pnpm build && pnpm exec vite preview --host 127.0.0.1 --port 4173 --strictPort',
      url: 'http://127.0.0.1:4173/arena.html',
      reuseExistingServer: false,
      timeout: 120_000,
      gracefulShutdown: SHUTDOWN,
    },
    {
      // TC-18: the same dist/ under a GitHub Pages project path. Started after the first server is up, so it never builds.
      command: 'pnpm exec vite preview --base /werewolf-racing/ --host 127.0.0.1 --port 4174 --strictPort --bypass-lock', // Vite 8 locks a second preview of one project
      url: 'http://127.0.0.1:4174/werewolf-racing/',
      reuseExistingServer: false,
      timeout: 60_000,
      gracefulShutdown: SHUTDOWN,
    },
  ],
});
