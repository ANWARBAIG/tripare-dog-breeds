import FastImage, { type FastImageProps } from '@d11/react-native-fast-image';
import type { ImageStyle, StyleProp } from 'react-native';

type Props = Omit<FastImageProps, 'source' | 'style'> & {
  uri: string;
  style?: StyleProp<ImageStyle>;
};

// FastImage ships its own ImageStyle type, which lags behind React Native's.
// Accepting the platform type here keeps the cast in one place.
export function CachedImage({
  uri,
  style,
  resizeMode = 'cover',
  ...rest
}: Props) {
  return (
    <FastImage
      {...rest}
      source={{ uri }}
      resizeMode={resizeMode}
      style={style as FastImageProps['style']}
    />
  );
}

export function preloadImages(uris: string[]): void {
  FastImage.preload(uris.map(uri => ({ uri })));
}
