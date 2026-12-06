import { Linking, StyleSheet, Text, View } from 'react-native';
import type { ImageAttribution as Attribution } from '../../../domain/breed';
import { spacing } from '../../../theme/spacing';
import { useTheme } from '../../../theme/useTheme';

const SOURCE_NAMES: Record<string, string> = {
  wikimedia_commons: 'Wikimedia Commons',
};

function Link({ label, url }: { label: string; url: string | null }) {
  const { colors } = useTheme();
  if (!url) {
    return <Text style={{ color: colors.textMuted }}>{label}</Text>;
  }
  return (
    <Text
      style={[styles.link, { color: colors.primary }]}
      onPress={() => Linking.openURL(url)}
    >
      {label}
    </Text>
  );
}

export function ImageAttribution({
  attribution,
}: {
  attribution: Attribution;
}) {
  const { colors } = useTheme();
  const { author, license, licenseUrl, source, sourceUrl } = attribution;
  const sourceName = source ? SOURCE_NAMES[source] ?? source : 'Source';

  return (
    <View style={styles.container}>
      <Text
        style={[styles.text, { color: colors.textMuted }]}
        numberOfLines={2}
      >
        Photo by {author ?? 'unknown author'}
      </Text>
      <Text style={[styles.text, { color: colors.textMuted }]}>
        <Link label={license ?? 'License unknown'} url={licenseUrl} />
        {' · '}
        <Link label={sourceName} url={sourceUrl} />
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: 2,
  },
  text: {
    fontSize: 12,
  },
  link: {
    textDecorationLine: 'underline',
  },
});
