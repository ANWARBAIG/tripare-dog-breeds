import { memo } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { radius, spacing } from '../theme/spacing';
import { useTheme } from '../theme/useTheme';

type Props = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
};

function ChipView({ label, selected = false, onPress }: Props) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? colors.primary : colors.surface,
          borderColor: selected ? colors.primary : colors.border,
        },
      ]}
    >
      <Text
        style={[
          styles.label,
          { color: selected ? colors.onPrimary : colors.text },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export const Chip = memo(ChipView);

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  label: {
    fontSize: 13,
    textTransform: 'capitalize',
  },
});
