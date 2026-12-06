import type { Breed, Range, SizeBand } from './breed';

export const SIZE_BANDS: Exclude<SizeBand, 'unknown'>[] = [
  'small',
  'medium',
  'large',
  'giant',
];

// Upper limit of each band. Anything above "large" is "giant".
const WEIGHT_LIMITS_KG = { small: 10, medium: 25, large: 45 };
const HEIGHT_LIMITS_CM = { small: 38, medium: 56, large: 70 };

type Limits = typeof WEIGHT_LIMITS_KG;

function averageMax(male: Range | null, female: Range | null): number | null {
  if (male && female) {
    return (male.max + female.max) / 2;
  }
  return male?.max ?? female?.max ?? null;
}

function pickBand(value: number, limits: Limits): SizeBand {
  if (value < limits.small) {
    return 'small';
  }
  if (value <= limits.medium) {
    return 'medium';
  }
  if (value <= limits.large) {
    return 'large';
  }
  return 'giant';
}

// Uses weight when we have it, otherwise height.
export function getSizeBand(breed: Pick<Breed, 'weight' | 'height'>): SizeBand {
  const weight = averageMax(breed.weight.male, breed.weight.female);
  if (weight !== null) {
    return pickBand(weight, WEIGHT_LIMITS_KG);
  }

  const height = averageMax(breed.height.male, breed.height.female);
  if (height !== null) {
    return pickBand(height, HEIGHT_LIMITS_CM);
  }

  return 'unknown';
}
