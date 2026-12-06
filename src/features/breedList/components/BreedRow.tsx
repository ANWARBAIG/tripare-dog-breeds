import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CachedImage } from '../../../components/CachedImage';
import { radius, spacing } from '../../../theme/spacing';
import { useTheme } from '../../../theme/useTheme';
import type { BreedListItem } from '../toListItem';

type Props = {
  item: BreedListItem;
  onPress: (item: BreedListItem) => void;
};

const THUMB_SIZE = 56;

function BreedRowView({ item, onPress }: Props) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={() => onPress(item)}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: pressed ? colors.surfaceMuted : colors.surface },
      ]}
    >
      {item.thumbUrl ? (
        <CachedImage
          uri={item.thumbUrl}
          style={[styles.thumb, { backgroundColor: colors.surfaceMuted }]}
        />
      ) : (
        <View
          style={[
            styles.thumb,
            styles.placeholder,
            { backgroundColor: colors.surfaceMuted },
          ]}
        >
          <Text style={[styles.initial, { color: colors.textMuted }]}>
            {item.name.charAt(0)}
          </Text>
        </View>
      )}
      <View style={styles.text}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
          {item.name}
        </Text>
        <Text
          style={[styles.summary, { color: colors.textMuted }]}
          numberOfLines={1}
        >
          {item.summary}
        </Text>
      </View>
    </Pressable>
  );
}

export const BreedRow = memo(BreedRowView);

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.md,
  },
  thumb: {
    width: THUMB_SIZE,
    height: THUMB_SIZE,
    borderRadius: radius.md,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    fontSize: 20,
    fontWeight: '600',
  },
  text: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
  },
  summary: {
    fontSize: 13,
  },
});
