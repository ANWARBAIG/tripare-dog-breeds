import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { catalogSlice, createCatalogState } from './catalog/catalogSlice';
import { loadCatalog, saveCatalog } from './catalogStorage';
import { filtersSlice } from './filters/filtersSlice';

const SAVE_DELAY_MS = 500;

const rootReducer = combineReducers({
  catalog: catalogSlice.reducer,
  filters: filtersSlice.reducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export function createAppStore() {
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: { catalog: createCatalogState(loadCatalog()) },
    // These dev-only checks walk the whole state on every action,
    // which is slow with ~2 MB of breed data.
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware({ immutableCheck: false, serializableCheck: false }),
  });

  // Save breeds and groups to the phone whenever they change. The short delay
  // means several quick updates are written once, not many times.
  let saved = store.getState().catalog;
  let saveTimer: ReturnType<typeof setTimeout> | undefined;

  store.subscribe(() => {
    const catalog = store.getState().catalog;
    // Redux creates new objects only when data changes, so === is enough here.
    if (
      catalog.breeds === saved.breeds &&
      catalog.groups === saved.groups &&
      catalog.lastSyncedAt === saved.lastSyncedAt
    ) {
      return;
    }

    saved = catalog;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      saveCatalog({
        breeds: Object.values(catalog.breeds.entities),
        groups: Object.values(catalog.groups.entities),
        lastSyncedAt: catalog.lastSyncedAt,
      });
    }, SAVE_DELAY_MS);
  });

  return store;
}

export type AppDispatch = ReturnType<typeof createAppStore>['dispatch'];
