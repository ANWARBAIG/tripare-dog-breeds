import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { CachedImage } from '../../components/CachedImage';
import { EmptyState } from '../../components/EmptyState';
import { ErrorBoundary } from '../../components/ErrorBoundary';
import { useIsOnline } from '../../hooks/useIsOnline';
import type { ScreenProps } from '../../navigation/routes';
import {
  selectBreedById,
  selectGroupEntities,
} from '../../store/catalog/catalogSelectors';
import { refreshBreed } from '../../store/catalog/catalogThunks';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { spacing } from '../../theme/spacing';
import { useTheme } from '../../theme/useTheme';
import { DetailTabs, type DetailTab } from './components/DetailTabs';
import { GalleryTab } from './components/GalleryTab';
import { OverviewTab } from './components/OverviewTab';
import { TraitsTab } from './components/TraitsTab';

const HERO_HEIGHT = 240;

export function BreedDetailScreen({ route }: ScreenProps<'BreedDetail'>) {
  const { breedId } = route.params;
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const isOnline = useIsOnline();
  const breed = useAppSelector(state => selectBreedById(state, breedId));
  const groups = useAppSelector(selectGroupEntities);
  const [tab, setTab] = useState<DetailTab>('overview');

  useEffect(() => {
    if (isOnline) {
      dispatch(refreshBreed(breedId));
    }
  }, [breedId, isOnline, dispatch]);

  if (!breed) {
    return (
      <EmptyState
        title="Breed not found"
        message="It may have been removed in the last sync."
      />
    );
  }

  const hero = breed.images[0];
  const groupName = breed.groupId ? groups[breed.groupId]?.name : undefined;

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
    >
      {hero ? (
        <CachedImage
          uri={hero.medium}
          style={[styles.hero, { backgroundColor: colors.surfaceMuted }]}
        />
      ) : null}
      <View style={styles.titleBlock}>
        <Text style={[styles.name, { color: colors.text }]}>{breed.name}</Text>
        {groupName ? (
          <Text style={[styles.group, { color: colors.textMuted }]}>
            {groupName}
          </Text>
        ) : null}
      </View>

      <DetailTabs value={tab} onChange={setTab} />

      <View style={styles.tabContent}>
        {tab === 'overview' ? <OverviewTab breed={breed} /> : null}
        {tab === 'traits' ? <TraitsTab breed={breed} /> : null}
        {tab === 'gallery' ? (
          <ErrorBoundary title="The gallery failed to load">
            <GalleryTab images={breed.images} />
          </ErrorBoundary>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: spacing.xl,
  },
  hero: {
    height: HERO_HEIGHT,
  },
  titleBlock: {
    padding: spacing.lg,
    gap: spacing.xs,
  },
  name: {
    fontSize: 26,
    fontWeight: '700',
  },
  group: {
    fontSize: 14,
  },
  tabContent: {
    paddingTop: spacing.lg,
  },
});
