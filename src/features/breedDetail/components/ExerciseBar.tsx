import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing } from '../../../theme/spacing';
import { useTheme } from '../../../theme/useTheme';

type Props = {
  minutes: number | undefined;
  maxMinutes: number;
};

// Minutes, not a 1–5 score, so it is scaled against the most active breed.
export function ExerciseBar({ minutes, maxMinutes }: Props) {
  const { colors } = useTheme();
  const text = minutes === undefined ? 'Not recorded' : `${minutes} min`;
  const percent = Math.min(((minutes ?? 0) / maxMinutes) * 100, 100);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.label, { color: colors.text }]}>
          Daily exercise
        </Text>
        <Text style={[styles.value, { color: colors.textMuted }]}>{text}</Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.surfaceMuted }]}>
        <View
          style={[
            styles.fill,
            { backgroundColor: colors.primary, width: `${percent}%` },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 14,
  },
  value: {
    fontSize: 13,
  },
  track: {
    height: 8,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  fill: {
    height: 8,
  },
});
