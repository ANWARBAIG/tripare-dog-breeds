import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useIsOnline } from '../hooks/useIsOnline';
import { useNow } from '../hooks/useNow';
import {
  selectBreedCount,
  selectLastSyncedAt,
  selectSyncState,
} from '../store/catalog/catalogSelectors';
import type { SyncStatus } from '../store/catalog/catalogSlice';
import { syncCatalog } from '../store/catalog/catalogThunks';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { Palette } from '../theme/colors';
import { spacing } from '../theme/spacing';
import { useTheme } from '../theme/useTheme';
import { formatRelativeTime } from '../utils/formatRelativeTime';

type Tone = 'neutral' | 'warning' | 'danger';

type Banner = {
  message: string;
  tone: Tone;
  showRetry: boolean;
};

type BannerInput = {
  isOnline: boolean;
  status: SyncStatus;
  hasData: boolean;
  lastSynced: string;
};

function getBanner({
  isOnline,
  status,
  hasData,
  lastSynced,
}: BannerInput): Banner {
  if (!isOnline) {
    const message = hasData
      ? `Offline · showing saved data · ${lastSynced}`
      : 'Offline · connect to load breeds';
    return { message, tone: 'warning', showRetry: false };
  }
  if (status === 'syncing') {
    const message = hasData
      ? `Syncing… · ${lastSynced}`
      : 'Downloading breeds…';
    return { message, tone: 'neutral', showRetry: false };
  }
  if (status === 'partial') {
    const message = "Some breeds couldn't be refreshed. Showing saved data.";
    return { message, tone: 'danger', showRetry: true };
  }
  if (status === 'failed') {
    const message = hasData
      ? "Couldn't refresh. Showing saved data."
      : "Couldn't load breeds.";
    return { message, tone: 'danger', showRetry: true };
  }
  return { message: lastSynced, tone: 'neutral', showRetry: false };
}

function getToneColors(tone: Tone, colors: Palette) {
  if (tone === 'warning') {
    return { background: colors.warning, text: colors.onWarning };
  }
  if (tone === 'danger') {
    return { background: colors.danger, text: colors.onDanger };
  }
  return { background: colors.surfaceMuted, text: colors.textMuted };
}

export function SyncStatusBanner() {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const now = useNow();
  const isOnline = useIsOnline();
  const status = useAppSelector(selectSyncState);
  const lastSyncedAt = useAppSelector(selectLastSyncedAt);
  const hasData = useAppSelector(selectBreedCount) > 0;

  const lastSynced = `Last synced ${formatRelativeTime(lastSyncedAt, now)}`;
  const banner = getBanner({ isOnline, status, hasData, lastSynced });
  const toneColors = getToneColors(banner.tone, colors);

  return (
    <View style={[styles.banner, { backgroundColor: toneColors.background }]}>
      <Text
        style={[styles.message, { color: toneColors.text }]}
        numberOfLines={2}
      >
        {banner.message}
      </Text>
      {banner.showRetry ? (
        <Pressable
          onPress={() => dispatch(syncCatalog({ force: true }))}
          hitSlop={8}
        >
          <Text style={[styles.retry, { color: toneColors.text }]}>Retry</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.md,
  },
  message: {
    flex: 1,
    fontSize: 13,
  },
  retry: {
    fontSize: 13,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
