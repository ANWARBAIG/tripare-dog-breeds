import { Pressable, StyleSheet, Text, View } from 'react-native';
import { radius, spacing } from '../../../theme/spacing';
import { useTheme } from '../../../theme/useTheme';

export type DetailTab = 'overview' | 'traits' | 'gallery';

const TABS: { key: DetailTab; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'traits', label: 'Traits' },
  { key: 'gallery', label: 'Gallery' },
];

type Props = {
  value: DetailTab;
  onChange: (tab: DetailTab) => void;
};

export function DetailTabs({ value, onChange }: Props) {
  const { colors } = useTheme();

  return (
    <View style={[styles.tabs, { backgroundColor: colors.surfaceMuted }]}>
      {TABS.map(tab => {
        const selected = tab.key === value;
        return (
          <Pressable
            key={tab.key}
            onPress={() => onChange(tab.key)}
            style={[
              styles.tab,
              selected && { backgroundColor: colors.surface },
            ]}
          >
            <Text
              style={[
                styles.label,
                { color: selected ? colors.text : colors.textMuted },
              ]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: radius.md,
    marginHorizontal: spacing.lg,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
});
