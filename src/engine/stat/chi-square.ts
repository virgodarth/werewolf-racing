// Pearson's chi-square statistic and the p 0.01 limits of the statistical suite (A-40, A-58).

/** df 7: 8 lanes, 8 roles, 8 shuffle positions, the timeout pick and the tie draw. */
export const CHI2_DF7_P01 = 18.475;
/** df 199: wins per lane over 200 lanes. */
export const CHI2_DF199_P01 = 248.33;
/** The 195 x 195 role-by-position table: 195/194 x 38,277.19, the df 37,636 critical value (A-58). */
export const ROLE_TABLE_195_LIMIT = 38474.5;

/** Sum over cells of (observed - expected)^2 / expected, with one expected count for every cell. */
export function pearson(observed: ArrayLike<number>, expected: number): number {
  let sum = 0;
  for (let i = 0; i < observed.length; i++) {
    const d = (observed[i] as number) - expected;
    sum += (d * d) / expected;
  }
  return sum;
}
