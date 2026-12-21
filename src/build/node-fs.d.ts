// A-481, Q-07: the project has no @types/node; this declares only the node:fs calls the music-files plugin makes.
declare module 'node:fs' {
  interface Dirent {
    name: string;
    isFile(): boolean;
  }
  export function existsSync(path: string): boolean;
  export function readdirSync(path: string, options: { withFileTypes: true }): Dirent[];
  export function statSync(path: string): { size: number };
  export function readFileSync(path: string): Uint8Array;
  export function rmSync(path: string): void;
}
