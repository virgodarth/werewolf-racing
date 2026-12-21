import { defineConfig } from 'vitest/config';
import { musicFiles } from './src/build/music-files.ts';

export default defineConfig({
  plugins: [musicFiles()], // WI-20261220-01: public/music/*.mp3 become race-music tracks, for build, dev and vitest
  base: './', // relative asset paths, so dist/ works under a GitHub Pages project path (CH-04)
  build: {
    manifest: true, // AC-FE-06 c: the audio budget spec reads dist/.vite/manifest.json, never a guessed file name
    rolldownOptions: {
      input: { index: 'index.html', arena: 'arena.html', audio: 'audio.html' }, // arena.html: the Task 3.a harness (A-114); audio.html: the levels render (A-301)
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
    css: { include: [/src\/styles\/.*\.css/] }, // RV-FE-S5-03: the contrast test reads the real CSS
    // The statistical suite is slow; it runs only through `npm run test:stat`.
    exclude: ['**/node_modules/**', '**/*.stat.test.ts'],
  },
});
