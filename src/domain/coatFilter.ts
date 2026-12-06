import type { Breed, CoatFilter } from './breed';

export const COAT_FILTERS: CoatFilter[] = [
  'short',
  'medium',
  'long',
  'wire',
  'hairless',
];

const COAT_LENGTHS: CoatFilter[] = ['short', 'medium', 'long', 'hairless'];

// The API stores "wire" as a coat type, not a length,
// so a short wire coat matches both "short" and "wire".
export function getCoatFilters(coat: Breed['coat']): CoatFilter[] {
  const filters: CoatFilter[] = [];

  const length = COAT_LENGTHS.find(item => item === coat.length);
  if (length) {
    filters.push(length);
  }
  if (coat.type === 'wire') {
    filters.push('wire');
  }

  return filters;
}
