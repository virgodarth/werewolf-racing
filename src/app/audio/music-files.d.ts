// The track list the music-files build plugin makes from public/music/ (src/build/music-files.ts, FR-143).
declare module 'virtual:music-files' {
  const files: readonly { id: string; label: string; file: string }[];
  export default files;
}
