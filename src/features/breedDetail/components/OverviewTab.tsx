import { StyleSheet, Text, View } from 'react-native';
import type { Breed, Range } from '../../../domain/breed';
import { spacing } from '../../../theme/spacing';
import { useTheme } from '../../../theme/useTheme';
import { formatRange } from '../../../utils/formatRange';

const NOT_RECORDED = 'Not recorded';

function rangeText(range: Range | null, unit: string): string {
  return range ? formatRange(range, unit) : NOT_RECORDED;
}

function listText(values: (string | null)[]): string {
  const present = values.filter((value): value is string => Boolean(value));
  return present.length > 0 ? present.join(', ') : NOT_RECORDED;
}

function InfoRow({ label, value }: { label: string; value: string }) {
  const { colors } = useTheme();
  return (
    <View style={[styles.row, { borderColor: colors.border }]}>
      <Text style={[styles.label, { color: colors.textMuted }]}>{label}</Text>
      <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

export function OverviewTab({ breed }: { breed: Breed }) {
  const { colors } = useTheme();
  const { origin, weight, height, coat } = breed;

  return (
    <View style={styles.container}>
      <Text style={[styles.description, { color: colors.text }]}>
        {breed.description ?? 'No description available.'}
      </Text>
      <InfoRow label="Life span" value={rangeText(breed.lifeSpan, 'years')} />
      <InfoRow label="Weight (male)" value={rangeText(weight.male, 'kg')} />
      <InfoRow label="Weight (female)" value={rangeText(weight.female, 'kg')} />
      <InfoRow label="Height (male)" value={rangeText(height.male, 'cm')} />
      <InfoRow label="Height (female)" value={rangeText(height.female, 'cm')} />
      <InfoRow
        label="Origin"
        value={listText([origin.country, origin.region, origin.era])}
      />
      <InfoRow label="Coat" value={listText([coat.length, coat.type])} />
      <InfoRow label="Colours" value={listText(coat.colors)} />
      <InfoRow
        label="Hypoallergenic"
        value={breed.hypoallergenic ? 'Yes' : 'No'}
      />
      <InfoRow label="Other names" value={listText(breed.otherNames)} />
      <InfoRow label="Recognised by" value={listText(breed.recognizedBy)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  row: {
    flexDirection: 'row',
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: spacing.md,
  },
  label: {
    width: 120,
    fontSize: 14,
  },
  value: {
    flex: 1,
    fontSize: 14,
  },
});
