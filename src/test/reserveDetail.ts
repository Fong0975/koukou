/**
 * The text of a reserve row's detail line.
 *
 * @param progress - The installment out of the total, e.g. "3/12".
 * @param date - The charge date, e.g. "2027/03/01".
 */
export function reserveDetailText(progress: string, date: string): string {
  return `第 ${progress} 期 · ${date} 扣款`;
}
