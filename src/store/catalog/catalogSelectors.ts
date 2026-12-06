import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../index';
import { breedsAdapter, groupsAdapter } from './catalogSlice';

// The entity adapter generates the basic selectors; we only rename them.
export const {
  selectAll: selectAllBreeds,
  selectById: selectBreedById,
  selectTotal: selectBreedCount,
} = breedsAdapter.getSelectors((state: RootState) => state.catalog.breeds);

export const {
  selectAll: selectAllGroups,
  selectEntities: selectGroupEntities,
} = groupsAdapter.getSelectors((state: RootState) => state.catalog.groups);

export const selectSyncState = (state: RootState) => state.catalog.status;
export const selectLastSyncedAt = (state: RootState) =>
  state.catalog.lastSyncedAt;

// Used to scale the exercise bar. 60 keeps the bar sensible on a tiny dataset.
export const selectMaxExerciseMinutes = createSelector(
  [selectAllBreeds],
  breeds =>
    Math.max(60, ...breeds.map(breed => breed.traits.exerciseMinutes ?? 0)),
);

const TEMPERAMENT_OPTION_COUNT = 24;

export const selectTemperamentOptions = createSelector(
  [selectAllBreeds],
  breeds => {
    const countByTag = new Map<string, number>();
    for (const breed of breeds) {
      for (const tag of breed.temperament) {
        const key = tag.toLowerCase();
        countByTag.set(key, (countByTag.get(key) ?? 0) + 1);
      }
    }

    const tags = [...countByTag.keys()];
    // Most common first; ties in alphabetical order.
    tags.sort((a, b) => {
      const countDifference =
        (countByTag.get(b) ?? 0) - (countByTag.get(a) ?? 0);
      return countDifference !== 0 ? countDifference : a.localeCompare(b);
    });
    return tags.slice(0, TEMPERAMENT_OPTION_COUNT);
  },
);
