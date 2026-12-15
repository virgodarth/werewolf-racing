// Rule options for the session (A-152, A-207): the clock preset and whether the Rules card shows. Only the clock
// reaches the engine, through confirmSetup. Kept in memory only, so a reload starts from the defaults (FR-42, R-016).

export const PRESETS = [30, 60, 90, 120, 180, 300] as const;
export const DEFAULT_CLOCK = 60;

export interface RuleOptions {
  clockSeconds: number;
  showRules: boolean;
}

export function createOptions() {
  let value: RuleOptions = { clockSeconds: DEFAULT_CLOCK, showRules: true };
  let locked = false;
  return {
    get: (): RuleOptions => ({ ...value }),
    /** Ignored while locked (from Start the race until the result or the standings); a non-preset clock is refused. */
    set(patch: Partial<RuleOptions>): void {
      if (locked) return;
      if (patch.clockSeconds !== undefined && !(PRESETS as readonly number[]).includes(patch.clockSeconds)) return;
      value = { ...value, ...patch };
    },
    lock(): void {
      locked = true;
    },
    unlock(): void {
      locked = false;
    },
    get locked(): boolean {
      return locked;
    },
  };
}
