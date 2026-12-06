# Performance

## Bundle size

Release iOS bundle, produced with `npm run bundle:analyze` (`react-native bundle --dev false` + `source-map-explorer`):

| | Size |
| --- | --- |
| `main.jsbundle` | 1.35 MB (1,413,450 bytes) |
| gzip | 351 KB |

| Package | Size (KB) |
| --- | --- |
| react-native | 666 |
| @react-navigation/core | 96 |
| @shopify/flash-list | 74 |
| @react-native/virtualized-lists | 55 |
| react-native-screens | 46 |
| app code (`src/`) | 40 |
| @react-navigation/elements | 38 |
| @react-navigation/native | 26 |
| @reduxjs/toolkit | 24 |
| immer | 21 |

React Native itself is about half the bundle. The app code is 40 KB.

## Profiling

To be captured on a device or simulator running a **release** build:

| Metric | Target | Result | Screenshot |
| --- | --- | --- | --- |
| Time to interactive with cache | < 3 s | _TBD_ | `screenshots/profiler.png` |
| List scroll FPS (UI / JS) | 60 / 60 | _TBD_ | `screenshots/fps.png` |
| Memory during fast scroll | < 150 MB | _TBD_ | `screenshots/memory.png` |

### How to reproduce

1. `npx react-native run-ios --mode Release` or `npx react-native run-android --mode release`.
2. **FPS:** open the dev menu and turn on the Perf Monitor, then fling the full 283-breed list top to bottom and back.
3. **Memory:** on iOS, use Xcode › Debug Navigator › Memory, or Instruments › Allocations. On Android, use Android Studio › Profiler › Memory. Record while scrolling the full list and opening a few galleries.
4. **Render profile:** use the React DevTools Profiler on a debug build, recording the first render of the full list.
