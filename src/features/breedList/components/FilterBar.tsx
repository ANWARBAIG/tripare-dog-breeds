import { Pressable, StyleSheet, Text, View } from 'react-native';
import { selectBreedCount } from '../../../store/catalog/catalogSelectors';
import { selectActiveFilterCount } from '../../../store/filters/filtersSelectors';
import { clearFilters } from '../../../store/filters/filtersSlice';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { radius, spacing } from '../../../theme/spacing';
import { useTheme } from '../../../theme/useTheme';

type Props = {
  resultCount: number;
  onOpenFilters: () => void;
};

export function FilterBar({ resultCount, onOpenFilters }: Props) {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const activeCount = useAppSelector(selectActiveFilterCount);
  const totalCount = useAppSelector(selectBreedCount);

  const filterLabel = activeCount > 0 ? `Filters · ${activeCount}` : 'Filters';

  return (
    <View style={styles.bar}>
      <Text style={[styles.count, { color: colors.textMuted }]}>
        {resultCount === totalCount
          ? `${totalCount} breeds`
          : `${resultCount} of ${totalCount} breeds`}
      </Text>
      {activeCount > 0 ? (
        <Pressable onPress={() => dispatch(clearFilters())} hitSlop={8}>
          <Text style={[styles.link, { color: colors.primary }]}>Clear</Text>
        </Pressable>
      ) : null}
      <Pressable
        onPress={onOpenFilters}
        style={[
          styles.button,
          {
            backgroundColor: activeCount > 0 ? colors.primary : colors.surface,
            borderColor: colors.border,
          },
        ]}
      >
        <Text
          style={[
            styles.buttonLabel,
            { color: activeCount > 0 ? colors.onPrimary : colors.text },
          ]}
        >
          {filterLabel}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.md,
  },
  count: {
    flex: 1,
    fontSize: 13,
  },
  link: {
    fontSize: 14,
    fontWeight: '600',
  },
  button: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  buttonLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
});
