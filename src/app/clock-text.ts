// The race clock's text (FR-51, A-177): time left as m:ss, whole seconds rounded up, never elapsed time.
export const clockText = (ms: number): string => {
  const s = Math.ceil(Math.max(0, ms) / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
