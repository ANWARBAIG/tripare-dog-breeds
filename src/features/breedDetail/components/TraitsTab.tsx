import { StyleSheet, Text, View } from 'react-native';
import { Chip } from '../../../components/Chip';
import type { Breed, TraitKey } from '../../../domain/breed';
import { selectMaxExerciseMinutes } from '../../../store/catalog/catalogSelectors';
import { useAppSelector } from '../../../store/hooks';
import { spacing } from '../../../theme/spacing';
import { useTheme } from '../../../theme/useTheme';
import { ExerciseBar } from './ExerciseBar';
import { TraitScale } from './TraitScale';

const SCORE_TRAITS: {
  key: Exclude<TraitKey, 'exerciseMinutes'>;
  label: string;
}[] = [
  { key: 'energy', label: 'Energy' },
  { key: 'trainability', label: 'Trainability' },
  { key: 'goodWithChildren', label: 'Good with children' },
  { key: 'goodWithDogs', label: 'Good with dogs' },
  { key: 'goodWithStrangers', label: 'Good with strangers' },
  { key: 'apartmentFriendly', label: 'Apartment friendly' },
  { key: 'barking', label: 'Barking' },
  { key: 'shedding', label: 'Shedding' },
  { key: 'grooming', label: 'Grooming' },
  { key: 'drooling', label: 'Drooling' },
];

export function TraitsTab({ breed }: { breed: Breed }) {
  const { colors } = useTheme();
  const maxExerciseMinutes = useAppSelector(selectMaxExerciseMinutes);

  return (
    <View style={styles.container}>
      {SCORE_TRAITS.map(trait => (
        <TraitScale
          key={trait.key}
          label={trait.label}
          score={breed.traits[trait.key]}
        />
      ))}
      <ExerciseBar
        minutes={breed.traits.exerciseMinutes}
        maxMinutes={maxExerciseMinutes}
      />

      <Text style={[styles.heading, { color: colors.text }]}>Temperament</Text>
      <View style={styles.tags}>
        {breed.temperament.length > 0 ? (
          breed.temperament.map(tag => <Chip key={tag} label={tag} />)
        ) : (
          <Text style={{ color: colors.textMuted }}>Not recorded</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  heading: {
    marginTop: spacing.md,
    fontSize: 15,
    fontWeight: '600',
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
