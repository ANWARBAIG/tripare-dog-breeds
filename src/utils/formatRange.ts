import type { Range } from '../domain/breed';

export function formatRange(range: Range, unit = ''): string {
  const suffix = unit ? ` ${unit}` : '';
  if (range.min === range.max) {
    return `${range.min}${suffix}`;
  }
  return `${range.min}–${range.max}${suffix}`;
}
