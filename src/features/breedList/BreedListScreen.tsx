import { FlashList, type ListRenderItem } from '@shopify/flash-list';
import { useCallback, useState } from 'react';
import { RefreshControl, StyleSheet, View } from 'react-native';
import { EmptyState } from '../../components/EmptyState';
import { ErrorBoundary } from '../../components/ErrorBoundary';
import { SyncStatusBanner } from '../../components/SyncStatusBanner';
import type { ScreenProps } from '../../navigation/routes';
import {
  selectBreedCount,
  selectSyncState,
} from '../../store/catalog/catalogSelectors';
import { syncCatalog } from '../../store/catalog/catalogThunks';
import { clearFilters } from '../../store/filters/filtersSlice';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { useTheme } from '../../theme/useTheme';
import { BreedRow } from './components/BreedRow';
import { FilterBar } from './components/FilterBar';
import { FilterSheet } from './components/FilterSheet';
import { GroupHeader } from './components/GroupHeader';
import { SearchField } from './components/SearchField';
import { selectBreedSections, type ListRow } from './selectBreedSections';
import type { BreedListItem } from './toListItem';

export function BreedListScreen({ navigation }: ScreenProps<'BreedList'>) {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const { rows, headerIndices, total } = useAppSelector(selectBreedSections);
  const hasData = useAppSelector(selectBreedCount) > 0;
  const status = useAppSelector(selectSyncState);
  const [isRefreshing, setRefreshing] = useState(false);
  const [filtersVisible, setFiltersVisible] = useState(false);

  const openBreed = useCallback(
    (item: BreedListItem) =>
      navigation.navigate('BreedDetail', { breedId: item.id, name: item.name }),
    [navigation],
  );

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await dispatch(syncCatalog({ force: true }));
    setRefreshing(false);
  }, [dispatch]);

  const renderItem: ListRenderItem<ListRow> = useCallback(
    ({ item }) =>
      item.kind === 'header' ? (
        <GroupHeader title={item.title} count={item.count} />
      ) : (
        <BreedRow item={item.item} onPress={openBreed} />
      ),
    [openBreed],
  );

  function renderEmptyState() {
    if (hasData) {
      return (
        <EmptyState
          title="No breeds match"
          message="Try a different search or fewer filters."
          actionLabel="Clear filters"
          onAction={() => dispatch(clearFilters())}
        />
      );
    }
    if (status === 'syncing') {
      return <EmptyState title="Loading breeds…" />;
    }
    return (
      <EmptyState
        title="No breeds yet"
        message="Connect to the internet and pull to refresh."
      />
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SyncStatusBanner />
      <SearchField />
      <FilterBar
        resultCount={total}
        onOpenFilters={() => setFiltersVisible(true)}
      />
      <ErrorBoundary title="The breed list failed to render">
        <FlashList
          data={rows}
          renderItem={renderItem}
          keyExtractor={row => row.key}
          getItemType={row => row.kind}
          stickyHeaderIndices={headerIndices}
          keyboardDismissMode="on-drag"
          ListEmptyComponent={renderEmptyState()}
          refreshControl={
            <RefreshControl refreshing={isRefreshing} onRefresh={refresh} />
          }
        />
      </ErrorBoundary>
      <FilterSheet
        visible={filtersVisible}
        resultCount={total}
        onClose={() => setFiltersVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
