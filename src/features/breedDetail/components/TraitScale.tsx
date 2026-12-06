import { StyleSheet, Text, View } from 'react-native';
import { radius, spacing } from '../../../theme/spacing';
import { useTheme } from '../../../theme/useTheme';

const MAX_SCORE = 5;
const SEGMENTS = [1, 2, 3, 4, 5];

type Props = {
  label: string;
  score: number | undefined;
};

export function TraitScale({ label, score }: Props) {
  const { colors } = useTheme();
  const scoreText =
    score === undefined ? 'Not recorded' : `${score}/${MAX_SCORE}`;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
        <Text style={[styles.value, { color: colors.textMuted }]}>
          {scoreText}
        </Text>
      </View>
      <View style={styles.segments}>
        {SEGMENTS.map(segment => {
          const isFilled = score !== undefined && segment <= score;
          return (
            <View
              key={segment}
              style={[
                styles.segment,
                {
                  backgroundColor: isFilled
                    ? colors.primary
                    : colors.surfaceMuted,
                },
              ]}
            />
          );
        })}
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
  segments: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  segment: {
    flex: 1,
    height: 8,
    borderRadius: radius.sm,
  },
});
