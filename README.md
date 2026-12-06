# Tripare Dog Breeds

An offline-first dog breed explorer in bare React Native and TypeScript. It browses and filters
all 283 breeds from [Dog API v2](https://dogapi.dog/docs/api-v2), and keeps working without a network.

## Quick start

```sh
npm install            # also runs `pod install` on macOS
cp .env.example .env
npm run ios            # or: npm run android
```

**Requirements**
- Node 22+.
- For iOS: Xcode, plus Ruby/Bundler for CocoaPods.
- For Android: Android Studio with an emulator.

Setup takes well under 3 minutes. The first native build of a React Native app usually takes longer, depending on the machine.

If pods didn't install, run `npm run pods`. After editing `.env`, restart Metro with `npm start -- --reset-cache`.

| Script | |
| --- | --- |
| `npm test` | Jest test (app renders) |
| `npm run typecheck` | `tsc --noEmit` (strict) |
| `npm run lint` | ESLint (`no-explicit-any` is an error) |
| `npm run bundle:analyze` | Release bundle + source-map-explorer report |

## Architecture overview

The app holds one dataset: every breed and every group. It lives in a Redux Toolkit store,
normalised with entity adapters, and is mirrored to MMKV. On launch, the store is created
directly from the MMKV snapshot, so the list renders from cache on the first frame. A sync
then runs in the background if the data is stale.

The sync fetches the first page of breeds to learn how many pages exist, then the rest in
parallel, merging them by id. Each request has a timeout and retries with exponential
backoff. Raw JSON is checked with type guards and normalised into a `Breed` model that copes with the
API's gaps: missing coat, traits, origin or heights.

The list screen derives its rows from memoised selectors: search, filters, then grouping by breed group.
It renders them with FlashList and sticky group headers. The detail screen reads the same store
and refreshes its breed from `GET /breeds/:id` once per session.

```mermaid
flowchart LR
  API[Dog API] --> Client[fetch + retry] --> Normalize[normalizeBreed] --> Store[(Redux store)]
  Store <--> MMKV[(MMKV)]
  Store --> Selectors[memoised selectors] --> UI[List / Detail]
```

More detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Key technical decisions

- **State: Redux Toolkit.** Entity adapters give the normalised cache. One thunk handles the
  sync, with a built-in guard against duplicate runs. Selectors are memoised. There's no RTK Query or redux-persist:
  for one dataset they would duplicate what the slice and two small storage functions already do.
- **Database: MMKV.** The dataset is about 1.9 MB of JSON, too close to Android AsyncStorage's ~2 MB per-row
  limit. MMKV reads synchronously, which is what makes the instant cached start possible.
- **Offline sync:** the app syncs on launch, on reconnect and on return to the foreground, when the data is stale or the last
  sync failed. A partial failure keeps the cached breeds, merges the pages that arrived, and shows
  a banner with Retry. The banner always shows freshness ("Last synced 2 hours ago", "Offline").

All decisions and trade-offs: [docs/DECISIONS.md](docs/DECISIONS.md).

## Performance report

- Release JS bundle: **1.35 MB** (351 KB gzipped). App code is 40 KB of that.
- Profiler, memory and FPS results: [docs/PERFORMANCE.md](docs/PERFORMANCE.md).

| Profiler (283-breed render) | Memory during scroll | FPS |
| --- | --- | --- |
| ![](docs/screenshots/profiler.png) | ![](docs/screenshots/memory.png) | ![](docs/screenshots/fps.png) |

## Screenshots

| List (light) | List (dark) | Filters |
| --- | --- | --- |
| ![](docs/screenshots/list-light.png) | ![](docs/screenshots/list-dark.png) | ![](docs/screenshots/filters.png) |

| Traits | Gallery | Offline |
| --- | --- | --- |
| ![](docs/screenshots/detail-traits.png) | ![](docs/screenshots/detail-gallery.png) | ![](docs/screenshots/offline.png) |

## Project structure

```
src/
  api/          HTTP client, Dog API calls, type guards
  domain/       Breed model, normalisation, size and coat rules
  store/        Redux slices, thunks, selectors, MMKV persistence
  sync/         Background sync triggers
  features/     breedList and breedDetail screens
  components/   Shared UI
  navigation/   Typed stack navigator
  __tests__/    Jest tests
docs/           Architecture, decisions, performance
```
