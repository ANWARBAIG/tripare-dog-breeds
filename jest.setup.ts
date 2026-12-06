jest.mock('@react-native-community/netinfo', () =>
  jest.requireActual('@react-native-community/netinfo/jest/netinfo-mock'),
);

jest.mock('@d11/react-native-fast-image', () => {
  const React = jest.requireActual('react');
  const { View } = jest.requireActual('react-native');
  const FastImage = (props: object) => React.createElement(View, props);
  FastImage.preload = jest.fn();
  return { __esModule: true, default: FastImage };
});

jest.mock('react-native-mmkv', () => ({
  createMMKV: () => {
    const values = new Map<string, string>();
    return {
      getString: (key: string) => values.get(key),
      set: (key: string, value: string) => values.set(key, value),
      remove: (key: string) => values.delete(key),
    };
  },
}));
