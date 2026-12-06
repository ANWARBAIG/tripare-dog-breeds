import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { setQuery } from '../../../store/filters/filtersSlice';
import { useAppDispatch } from '../../../store/hooks';
import { radius, spacing } from '../../../theme/spacing';
import { useTheme } from '../../../theme/useTheme';

const SEARCH_DEBOUNCE_MS = 250;

export function SearchField() {
  const dispatch = useAppDispatch();
  const { colors } = useTheme();
  const [text, setText] = useState('');
  const debouncedText = useDebouncedValue(text, SEARCH_DEBOUNCE_MS);

  useEffect(() => {
    dispatch(setQuery(debouncedText));
  }, [debouncedText, dispatch]);

  return (
    <View
      style={[
        styles.field,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="Search breeds or other names"
        placeholderTextColor={colors.textMuted}
        style={[styles.input, { color: colors.text }]}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        clearButtonMode="never"
      />
      {text ? (
        <Pressable onPress={() => setText('')} hitSlop={8}>
          <Text style={[styles.clear, { color: colors.textMuted }]}>Clear</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: spacing.sm + 2,
  },
  clear: {
    fontSize: 14,
  },
});
