# Technical decisions

## State: Redux Toolkit, used simply

- `createEntityAdapter` gives the normalised cache (ids + entities) for breeds and groups, with sorting and upserts built in.
- One `createAsyncThunk` handles the sync. Its `condition` option stops two syncs running at once and skips fresh data.
- `createSelector` keeps filtering and grouping memoised.

There's no RTK Query, saga or redux-persist. With one dataset and one sync job they would add
concepts without solving anything the thunk doesn't already handle.

## Persistence: MMKV

The merged dataset is about 1.9 MB of JSON. On Android, AsyncStorage is backed by SQLite with
a ~2 MB per-row cursor limit, so a single value that size is fragile. Splitting it across keys
would add code. SQLite would mean a schema and queries for data that is read whole and filtered
in memory. MMKV stores the snapshot as one string and reads it **synchronously**, so the
store is created with cached data already in it and the list renders on the first frame.

## API layer: a small fetch client

`api/httpClient.ts` is about 60 lines:

- a 10 s timeout through `AbortController`;
- 3 retries with exponential backoff and jitter;
- retries only for network errors, 5xx and 429. A 404 is not retried.

React Query's cache would duplicate the Redux cache, so the custom client keeps a single source of truth.

## Assembling the paginated dataset

The brief says 48 per page over 6 pages. By default the API actually returns 30 per page over 10 pages.
The client asks for `page[size]=48`, then:

1. fetches page 1 and reads `meta.pagination.last`;
2. fetches the remaining pages in parallel. Each page catches its own error, so one failure doesn't stop the others;
3. joins the breeds into one list. The entity adapter stores them by id, so a breed that
   appears twice is kept only once.

The page count is never hard-coded.

**Partial failure:** if some pages fail, the breeds that did arrive are upserted. Cached breeds
are kept, `lastSyncedAt` isn't advanced and the banner offers a retry. Only a fully
successful sync replaces the dataset, so a flaky network can never shrink it.

## Offline and background sync

`useBackgroundSync` dispatches a sync when:

- NetInfo reports the device came online, which includes the first event at launch;
- the app returns to the foreground.

The thunk only runs when the data is older than `SYNC_STALE_AFTER_HOURS`, missing, or the last attempt failed.
Pull-to-refresh forces a sync. The detail screen refreshes its breed through `GET /breeds/:id`
once per session when online.

## Row weight vs. row count

283 rows is a small list. The cost is that each breed is heavy: nested traits, coat, origin,
sources and up to 10 images with 3 variants each. So the list work focuses on keeping that
payload out of the rows:

- Rows receive a slim `BreedListItem` (`id`, `name`, `thumbUrl`, `summary`), never the full `Breed`.
- Search text, size band and coat facets are worked out once per dataset (a memoised selector),
  not on every keystroke. Row items keep their identity across filter changes, so memoised
  rows don't re-render.
- FlashList recycles views, with separate item types for headers and rows. The section headers are sticky.
- Rows load only the first image's `thumb`.
- Persistence is debounced and runs after state updates, not inside reducers.

## Images

| Where | Variant |
| --- | --- |
| List row | `thumb` of the first image |
| Detail header, gallery pages | `medium` |
| Full-screen viewer | `large` (only after a tap) |

- First-image thumbs are prefetched after a successful sync on Wi-Fi.
- On iOS, SDWebImage (used by FastImage) is capped at 150 MB disk, 60 MB memory and 30 days, in `AppDelegate.swift`.
- Android uses Glide's default 250 MB disk LRU. FastImage registers its own `AppGlideModule`,
  so overriding it would mean patching the library.

## Derived filters

- **Size band** uses the average of the male and female max weight: small < 10 kg, medium 10–25,
  large 25–45, giant > 45. That gives 52 / 99 / 94 / 38 breeds across the bands. If weight is missing, height is used.
- **Coat:** the API's `coat.length` is short / medium / long / hairless. "Wire" is a
  `coat.type`. A wire-haired breed with a short coat therefore matches both "short" and "wire".
- **Matching:** OR within a filter group, AND across groups.
- **Temperament** offers the 24 most common tags. Trait thresholds cover children, dogs and strangers.

## Navigation

React Navigation native stack, typed through `RootStackParamList`. The detail tabs are a
small segmented control rather than a nested tab navigator, which avoids an extra pager dependency.
