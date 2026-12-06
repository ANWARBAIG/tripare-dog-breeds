import {
  createEntityAdapter,
  createSlice,
  type EntityState,
} from '@reduxjs/toolkit';
import type { Breed, BreedGroup } from '../../domain/breed';
import type { CatalogSnapshot } from '../catalogStorage';
import { refreshBreed, syncCatalog } from './catalogThunks';

export type SyncStatus = 'idle' | 'syncing' | 'partial' | 'failed';

export type CatalogState = {
  breeds: EntityState<Breed, string>;
  groups: EntityState<BreedGroup, string>;
  status: SyncStatus;
  lastSyncedAt: number | null;
  error: string | null;
};

// An entity adapter stores items as { ids: [...], entities: { [id]: item } },
// which makes lookups by id fast and avoids duplicates.
export const breedsAdapter = createEntityAdapter<Breed>({
  sortComparer: (a, b) => a.name.localeCompare(b.name),
});

export const groupsAdapter = createEntityAdapter<BreedGroup>({
  sortComparer: (a, b) => a.name.localeCompare(b.name),
});

// Builds the starting state from data saved on the phone, if there is any.
export function createCatalogState(
  snapshot?: CatalogSnapshot | null,
): CatalogState {
  return {
    breeds: breedsAdapter.setAll(
      breedsAdapter.getInitialState(),
      snapshot?.breeds ?? [],
    ),
    groups: groupsAdapter.setAll(
      groupsAdapter.getInitialState(),
      snapshot?.groups ?? [],
    ),
    status: 'idle',
    lastSyncedAt: snapshot?.lastSyncedAt ?? null,
    error: null,
  };
}

export const catalogSlice = createSlice({
  name: 'catalog',
  initialState: createCatalogState(),
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(syncCatalog.pending, state => {
        state.status = 'syncing';
        state.error = null;
      })
      .addCase(syncCatalog.fulfilled, (state, { payload }) => {
        const isComplete =
          payload.failedPages.length === 0 && payload.groups !== null;

        // A full sync replaces everything. A partial one only adds or updates
        // what arrived, so saved breeds are never lost to a bad network.

        if (payload.groups) {
          groupsAdapter.setAll(state.groups, payload.groups);
        }

        if (isComplete) {
          breedsAdapter.setAll(state.breeds, payload.breeds);
          state.lastSyncedAt = payload.syncedAt;
          state.status = 'idle';
        } else {
          breedsAdapter.upsertMany(state.breeds, payload.breeds);
          state.status = 'partial';
          state.error = "Some breeds couldn't be refreshed.";
        }
      })
      .addCase(syncCatalog.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.error.message ?? 'Sync failed.';
      })
      .addCase(refreshBreed.fulfilled, (state, { payload }) => {
        breedsAdapter.upsertOne(state.breeds, payload);
      });
  },
});
