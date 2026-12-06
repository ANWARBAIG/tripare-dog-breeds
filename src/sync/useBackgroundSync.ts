import NetInfo from '@react-native-community/netinfo';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { preloadImages } from '../components/CachedImage';
import type { Breed } from '../domain/breed';
import { isOnline } from '../hooks/useIsOnline';
import { syncCatalog } from '../store/catalog/catalogThunks';
import { useAppDispatch } from '../store/hooks';

function preloadThumbnails(breeds: Breed[]) {
  const thumbnails = breeds.flatMap(breed => breed.images[0]?.thumb ?? []);
  preloadImages(thumbnails);
}

// Tries to sync at three moments: app launch, internet coming back, and the
// app returning to the foreground. syncCatalog itself skips the request
// when the saved data is still fresh, so calling it often is cheap.
export function useBackgroundSync(): void {
  const dispatch = useAppDispatch();

  useEffect(() => {
    let wasOnline = false;
    let onWifi = false;

    async function sync() {
      const result = await dispatch(syncCatalog());
      // Download list thumbnails ahead of time, but not on mobile data.
      if (onWifi && syncCatalog.fulfilled.match(result)) {
        preloadThumbnails(result.payload.breeds);
      }
    }

    // NetInfo calls this once right away (app launch) and then on every change.
    const stopNetworkListener = NetInfo.addEventListener(state => {
      const online = isOnline(state);
      onWifi = state.type === 'wifi';
      const cameBackOnline = online && !wasOnline;
      if (cameBackOnline) {
        sync();
      }
      wasOnline = online;
    });

    const appStateListener = AppState.addEventListener('change', status => {
      if (status === 'active' && wasOnline) {
        sync();
      }
    });

    // Remove both listeners when the component unmounts.
    return () => {
      stopNetworkListener();
      appStateListener.remove();
    };
  }, [dispatch]);
}
