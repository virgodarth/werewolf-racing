// Builds the race engine as one file for final-stretch.mjs. Usage, from the repository root: node <this file> <out dir>
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const { build } = await import(pathToFileURL(resolve('node_modules/vite/dist/node/index.js')).href);
await build({ configFile: false, logLevel: 'error', build: { ssr: resolve('src/engine/index.ts'), outDir: resolve(process.argv[2]), emptyOutDir: true, copyPublicDir: false } });
