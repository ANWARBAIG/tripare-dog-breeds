export type Range = {
  min: number;
  max: number;
};

export type TraitKey =
  | 'energy'
  | 'barking'
  | 'drooling'
  | 'grooming'
  | 'shedding'
  | 'trainability'
  | 'goodWithDogs'
  | 'exerciseMinutes'
  | 'apartmentFriendly'
  | 'goodWithChildren'
  | 'goodWithStrangers';

export type TraitScores = Partial<Record<TraitKey, number>>;

export type ImageAttribution = {
  author: string | null;
  license: string | null;
  licenseUrl: string | null;
  source: string | null;
  sourceUrl: string | null;
};

export type BreedImage = {
  id: string;
  thumb: string;
  medium: string;
  large: string;
  attribution: ImageAttribution;
};

export type Breed = {
  id: string;
  name: string;
  groupId: string | null;
  description: string | null;
  lifeSpan: Range | null;
  weight: { male: Range | null; female: Range | null };
  height: { male: Range | null; female: Range | null };
  origin: { era: string | null; region: string | null; country: string | null };
  coat: { length: string | null; type: string | null; colors: string[] };
  hypoallergenic: boolean;
  traits: TraitScores;
  temperament: string[];
  otherNames: string[];
  recognizedBy: string[];
  images: BreedImage[];
};

export type BreedGroup = {
  id: string;
  name: string;
};

export type SizeBand = 'small' | 'medium' | 'large' | 'giant' | 'unknown';

export type CoatFilter = 'short' | 'medium' | 'long' | 'wire' | 'hairless';
