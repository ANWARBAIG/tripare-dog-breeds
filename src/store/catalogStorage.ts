import { createMMKV } from 'react-native-mmkv';
import { isObject } from '../api/guards';
import type { Breed, BreedGroup } from '../domain/breed';

const STORAGE_KEY = 'catalog.v1';

// MMKV is a fast key-value store. Its reads are synchronous, so saved data
// is ready before the first screen renders.
const storage = createMMKV({ id: 'catalog' });

export type CatalogSnapshot = {
  breeds: Breed[];
  groups: BreedGroup[];
  lastSyncedAt: number | null;
};

function isSnapshot(value: unknown): value is CatalogSnapshot {
  return (
    isObject(value) &&
    Array.isArray(value.breeds) &&
    Array.isArray(value.groups) &&
    (value.lastSyncedAt === null || typeof value.lastSyncedAt === 'number')
  );
}

// Returns null when nothing is saved yet or the saved data is unreadable.
export function loadCatalog(): CatalogSnapshot | null {
  const raw = storage.getString(STORAGE_KEY);
  if (!raw) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return isSnapshot(parsed) ? parsed : null;
  } catch {
    storage.remove(STORAGE_KEY);
    return null;
  }
}

export function saveCatalog(snapshot: CatalogSnapshot): void {
  storage.set(STORAGE_KEY, JSON.stringify(snapshot));
}
