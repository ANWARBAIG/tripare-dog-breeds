import { Modal, Pressable, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CachedImage } from '../../../components/CachedImage';
import { spacing } from '../../../theme/spacing';

type Props = {
  uri: string | null;
  onClose: () => void;
};

// Only the full-screen viewer requests the large variant.
export function ImageViewer({ uri, onClose }: Props) {
  return (
    <Modal visible={uri !== null} animationType="fade" onRequestClose={onClose}>
      <SafeAreaView style={styles.container}>
        <Pressable onPress={onClose} style={styles.close} hitSlop={12}>
          <Text style={styles.closeLabel}>Close</Text>
        </Pressable>
        {uri ? (
          <CachedImage uri={uri} style={styles.image} resizeMode="contain" />
        ) : null}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  close: {
    alignSelf: 'flex-end',
    padding: spacing.lg,
  },
  image: {
    flex: 1,
  },
  closeLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
