import { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { CachedImage } from '../../../components/CachedImage';
import type { BreedImage } from '../../../domain/breed';
import { spacing } from '../../../theme/spacing';
import { useTheme } from '../../../theme/useTheme';
import { ImageAttribution } from './ImageAttribution';
import { ImageViewer } from './ImageViewer';

const ASPECT_RATIO = 4 / 3;

export function GalleryTab({ images }: { images: BreedImage[] }) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const [viewerUri, setViewerUri] = useState<string | null>(null);
  const current = images[index];

  if (images.length === 0) {
    return (
      <Text style={[styles.empty, { color: colors.textMuted }]}>
        No photos available.
      </Text>
    );
  }

  // Each page is one screen wide, so scroll offset / width = page number.
  const onScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setIndex(Math.round(event.nativeEvent.contentOffset.x / width));
  };

  return (
    <View>
      <FlatList
        data={images}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={image => image.id}
        onMomentumScrollEnd={onScrollEnd}
        initialNumToRender={2}
        windowSize={3}
        // Every page has the same width, so FlatList can skip measuring.
        getItemLayout={(_, itemIndex) => ({
          length: width,
          offset: width * itemIndex,
          index: itemIndex,
        })}
        renderItem={({ item }) => (
          <Pressable onPress={() => setViewerUri(item.large)}>
            <CachedImage
              uri={item.medium}
              style={{
                width,
                height: width / ASPECT_RATIO,
                backgroundColor: colors.surfaceMuted,
              }}
            />
          </Pressable>
        )}
      />
      <Text style={[styles.counter, { color: colors.text }]}>
        {index + 1} / {images.length}
      </Text>
      {current ? <ImageAttribution attribution={current.attribution} /> : null}
      <ImageViewer uri={viewerUri} onClose={() => setViewerUri(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    padding: spacing.lg,
    textAlign: 'center',
  },
  counter: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    fontSize: 13,
    fontWeight: '600',
  },
});
