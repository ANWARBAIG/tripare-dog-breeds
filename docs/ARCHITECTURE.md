# Architecture

## Layers

| Folder | Responsibility |
| --- | --- |
| `src/api` | HTTP client (timeout, retry, backoff), Dog API calls, type guards for raw JSON |
| `src/domain` | App-side breed model and the rules derived from it (normalisation, size band, coat filters) |
| `src/store` | Redux Toolkit store: `catalog` slice (breeds + groups), `filters` slice, MMKV persistence |
| `src/sync` | When to sync: launch, reconnect, app foreground |
| `src/features` | Screens and their components (`breedList`, `breedDetail`) |
| `src/components` | Shared UI: error boundary, sync banner, chip, cached image |

The UI never sees raw API data. Everything passes through `normalizeBreed`, which turns
the API's nested and sometimes incomplete records into a predictable `Breed` shape.

## Data flow

```mermaid
flowchart LR
  API[Dog API v2] -->|fetchJson + retry| Client[api/dogApi]
  Client -->|normalizeBreed| Thunk[syncCatalog thunk]
  Thunk --> Slice[(catalog slice<br/>entity adapters)]
  Slice -->|throttled save| MMKV[(MMKV)]
  MMKV -->|preloadedState on launch| Slice
  Slice --> Selectors[selectBreedSections<br/>memoised]
  Filters[(filters slice)] --> Selectors
  Selectors --> UI[FlashList / Detail screen]
```

## Sync sequence

```mermaid
sequenceDiagram
  participant App
  participant Store
  participant MMKV
  participant API
  App->>MMKV: loadCatalog() (sync read)
  MMKV-->>Store: preloadedState
  App->>Store: render cached list
  App->>Store: dispatch syncCatalog() when online and stale
  Store->>API: GET /groups and /breeds page 1
  API-->>Store: page 1 + pagination.last
  Store->>API: pages 2..last in parallel
  API-->>Store: each page: breeds or "failed"
  alt every page ok
    Store->>Store: setAll, update lastSyncedAt
  else some pages failed
    Store->>Store: upsertMany, status = partial (banner + retry)
  end
  Store->>MMKV: saveCatalog() (500 ms debounce)
```

## Store shape

```ts
{
  catalog: {
    breeds: { ids: string[]; entities: Record<string, Breed> };   // sorted by name
    groups: { ids: string[]; entities: Record<string, BreedGroup> };
    status: 'idle' | 'syncing' | 'partial' | 'failed';
    lastSyncedAt: number | null;
    error: string | null;
  };
  filters: {
    query, groupIds, sizeBands, coats, hypoallergenic, temperaments, minTraits
  };
}
```

## Persistence schema (MMKV)

One MMKV instance (`id: catalog`) with one key:

| Key | Value |
| --- | --- |
| `catalog.v1` | JSON `{ breeds: Breed[], groups: BreedGroup[], lastSyncedAt: number \| null }` |

The version is part of the key. If the `Breed` shape changes, the key changes to `catalog.v2`,
and the app fetches fresh data instead of migrating it. Filters aren't persisted.

## Error handling

- `ErrorBoundary` wraps the app root, each screen, the list and the gallery tab. Each shows a "Try again" action.
- Network errors never clear cached data. The banner explains the state and offers a retry.
- Malformed responses are rejected by the type guards (`api/guards.ts`) instead of reaching the UI.
