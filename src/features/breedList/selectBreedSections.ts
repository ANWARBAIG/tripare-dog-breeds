import { createSelector } from '@reduxjs/toolkit';
import type {
  Breed,
  BreedGroup,
  CoatFilter,
  SizeBand,
} from '../../domain/breed';
import { getCoatFilters } from '../../domain/coatFilter';
import { getSizeBand } from '../../domain/sizeBand';
import {
  selectAllBreeds,
  selectGroupEntities,
} from '../../store/catalog/catalogSelectors';
import { selectFilters } from '../../store/filters/filtersSelectors';
import type {
  FiltersState,
  TraitFilterKey,
} from '../../store/filters/filtersSlice';
import { toSearchText } from '../../utils/searchText';
import { toListItem, type BreedListItem } from './toListItem';

// FlashList gets one flat array: a header row, then that group's breeds.
export type ListRow =
  | { kind: 'header'; key: string; title: string; count: number }
  | { kind: 'breed'; key: string; item: BreedListItem };

// A breed plus the values the filters compare against. They are worked out
// once when the data changes, not again on every keystroke.
type SearchableBreed = {
  breed: Breed;
  item: BreedListItem;
  searchText: string;
  sizeBand: SizeBand;
  coats: CoatFilter[];
  temperaments: string[];
};

const OTHER_GROUP = 'Other';

const TRAIT_FILTER_KEYS: TraitFilterKey[] = [
  'goodWithChildren',
  'goodWithDogs',
  'goodWithStrangers',
];

function toSearchableBreed(breed: Breed): SearchableBreed {
  const sizeBand = getSizeBand(breed);
  const names = [breed.name, ...breed.otherNames].join(' ');

  return {
    breed,
    item: toListItem(breed, sizeBand),
    searchText: toSearchText(names),
    sizeBand,
    coats: getCoatFilters(breed.coat),
    temperaments: breed.temperament.map(tag => tag.toLowerCase()),
  };
}

const selectSearchableBreeds = createSelector([selectAllBreeds], breeds =>
  breeds.map(toSearchableBreed),
);

// True if nothing is selected, or the breed has at least one selected value.
function matchesAnySelected<T>(selected: T[], breedValues: T[]): boolean {
  if (selected.length === 0) {
    return true;
  }
  return selected.some(value => breedValues.includes(value));
}

function matchesTraitMinimums(breed: Breed, filters: FiltersState): boolean {
  return TRAIT_FILTER_KEYS.every(key => {
    const minimum = filters.minTraits[key];
    if (minimum === undefined) {
      return true;
    }
    const score = breed.traits[key];
    return score !== undefined && score >= minimum;
  });
}

// Within one filter (e.g. two sizes) any match is enough.
// Across filters (size AND coat) every one must match.
function matchesFilters(
  entry: SearchableBreed,
  filters: FiltersState,
  searchQuery: string,
): boolean {
  const { breed } = entry;

  if (!entry.searchText.includes(searchQuery)) {
    return false;
  }
  if (!matchesAnySelected(filters.groupIds, [breed.groupId ?? ''])) {
    return false;
  }
  if (!matchesAnySelected(filters.sizeBands, [entry.sizeBand])) {
    return false;
  }
  if (!matchesAnySelected(filters.coats, entry.coats)) {
    return false;
  }
  if (!matchesAnySelected(filters.temperaments, entry.temperaments)) {
    return false;
  }
  if (
    filters.hypoallergenic !== null &&
    breed.hypoallergenic !== filters.hypoallergenic
  ) {
    return false;
  }
  return matchesTraitMinimums(breed, filters);
}

function getGroupName(
  groupId: string | null,
  groups: Record<string, BreedGroup | undefined>,
): string {
  if (groupId === null) {
    return OTHER_GROUP;
  }
  return groups[groupId]?.name ?? OTHER_GROUP;
}

// Alphabetical, with "Other" always last.
function compareGroupNames(a: string, b: string): number {
  if (a === OTHER_GROUP) {
    return 1;
  }
  if (b === OTHER_GROUP) {
    return -1;
  }
  return a.localeCompare(b);
}

export const selectBreedSections = createSelector(
  [selectSearchableBreeds, selectGroupEntities, selectFilters],
  (searchableBreeds, groups, filters) => {
    const searchQuery = toSearchText(filters.query);

    // Step 1: keep the breeds that match, grouped by group name.
    const breedsByGroup = new Map<string, BreedListItem[]>();
    for (const entry of searchableBreeds) {
      if (!matchesFilters(entry, filters, searchQuery)) {
        continue;
      }
      const groupName = getGroupName(entry.breed.groupId, groups);
      const groupItems = breedsByGroup.get(groupName) ?? [];
      groupItems.push(entry.item);
      breedsByGroup.set(groupName, groupItems);
    }

    // Step 2: flatten into rows. headerIndices tells FlashList which rows
    // are sticky headers.
    const rows: ListRow[] = [];
    const headerIndices: number[] = [];
    let total = 0;

    const groupNames = [...breedsByGroup.keys()].sort(compareGroupNames);
    for (const groupName of groupNames) {
      const groupItems = breedsByGroup.get(groupName) ?? [];

      headerIndices.push(rows.length);
      rows.push({
        kind: 'header',
        key: `group:${groupName}`,
        title: groupName,
        count: groupItems.length,
      });

      for (const item of groupItems) {
        rows.push({ kind: 'breed', key: item.id, item });
      }
      total += groupItems.length;
    }

    return { rows, headerIndices, total };
  },
);
