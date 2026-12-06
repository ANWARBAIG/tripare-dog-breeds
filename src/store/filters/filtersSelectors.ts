import type { RootState } from '../index';

export const selectFilters = (state: RootState) => state.filters;

export const selectActiveFilterCount = (state: RootState) => {
  const filters = state.filters;
  return (
    filters.groupIds.length +
    filters.sizeBands.length +
    filters.coats.length +
    filters.temperaments.length +
    Object.keys(filters.minTraits).length +
    (filters.hypoallergenic === null ? 0 : 1)
  );
};
