import type { Breed, SizeBand } from '../../domain/breed';
import { formatRange } from '../../utils/formatRange';

export type BreedListItem = {
  id: string;
  name: string;
  thumbUrl: string | null;
  summary: string;
};

const SIZE_LABELS: Record<SizeBand, string> = {
  small: 'Small',
  medium: 'Medium',
  large: 'Large',
  giant: 'Giant',
  unknown: 'Size unknown',
};

export function toListItem(breed: Breed, sizeBand: SizeBand): BreedListItem {
  const parts = [SIZE_LABELS[sizeBand]];
  if (breed.lifeSpan) {
    parts.push(`${formatRange(breed.lifeSpan)} yrs`);
  }
  if (breed.hypoallergenic) {
    parts.push('Hypoallergenic');
  }
  return {
    id: breed.id,
    name: breed.name,
    thumbUrl: breed.images[0]?.thumb ?? null,
    summary: parts.join(' · '),
  };
}
