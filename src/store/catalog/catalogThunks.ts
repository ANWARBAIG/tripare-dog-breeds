import { createAsyncThunk } from '@reduxjs/toolkit';
import { getAllBreeds, getBreed, getGroups } from '../../api/dogApi';
import { env } from '../../config/env';
import type { RootState } from '../index';

const createAppThunk = createAsyncThunk.withTypes<{ state: RootState }>();

function needsSync(state: RootState): boolean {
  const { breeds, lastSyncedAt, status } = state.catalog;

  if (breeds.ids.length === 0 || lastSyncedAt === null) {
    return true;
  }
  if (status === 'failed' || status === 'partial') {
    return true;
  }
  return Date.now() - lastSyncedAt > env.staleAfterMs;
}

export const syncCatalog = createAppThunk(
  'catalog/sync',
  async (_options: { force?: boolean } | undefined) => {
    // Saved groups are fine if /groups fails; a breeds failure fails the sync.
    const [groups, { breeds, failedPages }] = await Promise.all([
      getGroups().catch(() => null),
      getAllBreeds(),
    ]);

    return { breeds, groups, failedPages, syncedAt: Date.now() };
  },
  {
    condition: (options, { getState }) => {
      const state = getState();
      if (state.catalog.status === 'syncing') {
        return false;
      }
      return options?.force === true || needsSync(state);
    },
  },
);

// The list sync already brings every breed, so one detail refresh
// per session is enough to pick up later edits.
const refreshedIds = new Set<string>();

export const refreshBreed = createAppThunk(
  'catalog/refreshBreed',
  async (id: string) => {
    const breed = await getBreed(id);
    refreshedIds.add(id);
    return breed;
  },
  { condition: id => !refreshedIds.has(id) },
);
