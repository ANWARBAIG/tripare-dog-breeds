import type { ApiResource, JsonObject } from '../api/apiTypes';
import {
  readNumber,
  readObject,
  readObjectList,
  readString,
  readStringList,
} from '../api/guards';
import type {
  Breed,
  BreedGroup,
  BreedImage,
  Range,
  TraitScores,
} from './breed';

function readRange(source: JsonObject, key: string): Range | null {
  const range = readObject(source, key);
  const min = readNumber(range, 'min');
  const max = readNumber(range, 'max');

  if (min !== null && max !== null) {
    return { min, max };
  }
  // A few breeds only have one bound.
  const onlyValue = min ?? max;
  return onlyValue === null ? null : { min: onlyValue, max: onlyValue };
}

function readTraits(traits: JsonObject): TraitScores {
  const score = (field: string) => readNumber(traits, field) ?? undefined;

  return {
    energy: score('energy'),
    barking: score('barking'),
    drooling: score('drooling'),
    grooming: score('grooming'),
    shedding: score('shedding'),
    trainability: score('trainability'),
    goodWithDogs: score('good_with_dogs'),
    exerciseMinutes: score('exercise_minutes'),
    apartmentFriendly: score('apartment_friendly'),
    goodWithChildren: score('good_with_children'),
    goodWithStrangers: score('good_with_strangers'),
  };
}

function readImage(image: JsonObject): BreedImage | null {
  const id = readString(image, 'id');
  const original = readString(image, 'url');
  const thumb = readString(image, 'thumb') ?? original;
  const medium = readString(image, 'medium') ?? original;
  const large = readString(image, 'large') ?? original;

  if (!id || !thumb || !medium || !large) {
    return null;
  }

  const attribution = readObject(image, 'attribution');
  return {
    id,
    thumb,
    medium,
    large,
    attribution: {
      author: readString(attribution, 'author'),
      license: readString(attribution, 'license'),
      licenseUrl: readString(attribution, 'license_url'),
      source: readString(attribution, 'source'),
      sourceUrl: readString(attribution, 'source_url'),
    },
  };
}

// Images without usable URLs are skipped.
function readImages(attributes: JsonObject): BreedImage[] {
  const images: BreedImage[] = [];
  for (const rawImage of readObjectList(attributes, 'images')) {
    const image = readImage(rawImage);
    if (image) {
      images.push(image);
    }
  }
  return images;
}

// The group id lives at relationships.group.data.id.
function readGroupId(resource: ApiResource): string | null {
  const group = readObject(resource.relationships ?? {}, 'group');
  const data = readObject(group, 'data');
  return readString(data, 'id');
}

// Turns one raw API record into our Breed type. Missing fields become
// null or [] so the UI never has to guard against undefined.
export function normalizeBreed(resource: ApiResource): Breed {
  const attributes = resource.attributes;
  const origin = readObject(attributes, 'origin');
  const coat = readObject(attributes, 'coat');
  const traits = readObject(attributes, 'traits');

  return {
    id: resource.id,
    name: readString(attributes, 'name') ?? 'Unknown breed',
    groupId: readGroupId(resource),
    description: readString(attributes, 'description'),
    lifeSpan: readRange(attributes, 'life'),
    weight: {
      male: readRange(attributes, 'male_weight'),
      female: readRange(attributes, 'female_weight'),
    },
    height: {
      male: readRange(attributes, 'male_height'),
      female: readRange(attributes, 'female_height'),
    },
    origin: {
      era: readString(origin, 'era'),
      region: readString(origin, 'region'),
      country: readString(origin, 'country'),
    },
    coat: {
      length: readString(coat, 'length')?.toLowerCase() ?? null,
      type: readString(coat, 'type')?.toLowerCase() ?? null,
      colors: readStringList(coat, 'colors'),
    },
    hypoallergenic: attributes.hypoallergenic === true,
    traits: readTraits(traits),
    temperament: readStringList(traits, 'temperament'),
    otherNames: readStringList(attributes, 'other_names'),
    recognizedBy: readStringList(attributes, 'recognized_by'),
    images: readImages(attributes),
  };
}

export function normalizeGroup(resource: ApiResource): BreedGroup {
  return {
    id: resource.id,
    name: readString(resource.attributes, 'name') ?? 'Other',
  };
}
