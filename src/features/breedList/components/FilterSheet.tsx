import type { ReactNode } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip } from '../../../components/Chip';
import { COAT_FILTERS } from '../../../domain/coatFilter';
import { SIZE_BANDS } from '../../../domain/sizeBand';
import {
  selectAllGroups,
  selectTemperamentOptions,
} from '../../../store/catalog/catalogSelectors';
import { selectFilters } from '../../../store/filters/filtersSelectors';
import {
  clearFilters,
  setHypoallergenic,
  setMinTrait,
  toggleCoat,
  toggleGroup,
  toggleSizeBand,
  toggleTemperament,
  type TraitFilterKey,
} from '../../../store/filters/filtersSlice';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { radius, spacing } from '../../../theme/spacing';
import { useTheme } from '../../../theme/useTheme';

type Props = {
  visible: boolean;
  resultCount: number;
  onClose: () => void;
};

const TRAIT_FILTERS: { key: TraitFilterKey; label: string }[] = [
  { key: 'goodWithChildren', label: 'Good with children' },
  { key: 'goodWithDogs', label: 'Good with dogs' },
  { key: 'goodWithStrangers', label: 'Good with strangers' },
];

const THRESHOLDS = [3, 4, 5];

const HYPOALLERGENIC_OPTIONS = [
  { label: 'Any', value: null },
  { label: 'Yes', value: true },
  { label: 'No', value: false },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>{title}</Text>
      <View style={styles.chips}>{children}</View>
    </View>
  );
}

export function FilterSheet({ visible, resultCount, onClose }: Props) {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const filters = useAppSelector(selectFilters);
  const groups = useAppSelector(selectAllGroups);
  const temperaments = useAppSelector(selectTemperamentOptions);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>Filters</Text>
          <Pressable onPress={() => dispatch(clearFilters())} hitSlop={8}>
            <Text style={[styles.link, { color: colors.primary }]}>Reset</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <Section title="Breed group">
            {groups.map(group => (
              <Chip
                key={group.id}
                label={group.name}
                selected={filters.groupIds.includes(group.id)}
                onPress={() => dispatch(toggleGroup(group.id))}
              />
            ))}
          </Section>

          <Section title="Size">
            {SIZE_BANDS.map(band => (
              <Chip
                key={band}
                label={band}
                selected={filters.sizeBands.includes(band)}
                onPress={() => dispatch(toggleSizeBand(band))}
              />
            ))}
          </Section>

          <Section title="Coat">
            {COAT_FILTERS.map(coat => (
              <Chip
                key={coat}
                label={coat}
                selected={filters.coats.includes(coat)}
                onPress={() => dispatch(toggleCoat(coat))}
              />
            ))}
          </Section>

          <Section title="Hypoallergenic">
            {HYPOALLERGENIC_OPTIONS.map(option => (
              <Chip
                key={option.label}
                label={option.label}
                selected={filters.hypoallergenic === option.value}
                onPress={() => dispatch(setHypoallergenic(option.value))}
              />
            ))}
          </Section>

          {TRAIT_FILTERS.map(trait => (
            <Section key={trait.key} title={trait.label}>
              <Chip
                label="Any"
                selected={filters.minTraits[trait.key] === undefined}
                onPress={() =>
                  dispatch(setMinTrait({ key: trait.key, value: null }))
                }
              />
              {THRESHOLDS.map(value => (
                <Chip
                  key={value}
                  label={value === 5 ? '5' : `${value}+`}
                  selected={filters.minTraits[trait.key] === value}
                  onPress={() =>
                    dispatch(setMinTrait({ key: trait.key, value }))
                  }
                />
              ))}
            </Section>
          ))}

          <Section title="Temperament">
            {temperaments.map(tag => (
              <Chip
                key={tag}
                label={tag}
                selected={filters.temperaments.includes(tag)}
                onPress={() => dispatch(toggleTemperament(tag))}
              />
            ))}
          </Section>
        </ScrollView>

        <Pressable
          onPress={onClose}
          style={[styles.apply, { backgroundColor: colors.primary }]}
        >
          <Text style={[styles.applyLabel, { color: colors.onPrimary }]}>
            Show {resultCount} {resultCount === 1 ? 'breed' : 'breeds'}
          </Text>
        </Pressable>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
  },
  link: {
    fontSize: 15,
    fontWeight: '600',
  },
  content: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  section: {
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  apply: {
    margin: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  applyLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
});
