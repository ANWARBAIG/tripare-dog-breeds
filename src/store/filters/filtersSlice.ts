import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { CoatFilter, SizeBand } from '../../domain/breed';

export type TraitFilterKey =
  | 'goodWithChildren'
  | 'goodWithDogs'
  | 'goodWithStrangers';

export type FiltersState = {
  query: string;
  groupIds: string[];
  sizeBands: SizeBand[];
  coats: CoatFilter[];
  hypoallergenic: boolean | null;
  temperaments: string[];
  minTraits: Partial<Record<TraitFilterKey, number>>;
};

const initialState: FiltersState = {
  query: '',
  groupIds: [],
  sizeBands: [],
  coats: [],
  hypoallergenic: null,
  temperaments: [],
  minTraits: {},
};

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter(item => item !== value)
    : [...list, value];
}

export const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    setQuery(state, action: PayloadAction<string>) {
      state.query = action.payload;
    },
    toggleGroup(state, action: PayloadAction<string>) {
      state.groupIds = toggle(state.groupIds, action.payload);
    },
    toggleSizeBand(state, action: PayloadAction<SizeBand>) {
      state.sizeBands = toggle(state.sizeBands, action.payload);
    },
    toggleCoat(state, action: PayloadAction<CoatFilter>) {
      state.coats = toggle(state.coats, action.payload);
    },
    toggleTemperament(state, action: PayloadAction<string>) {
      state.temperaments = toggle(state.temperaments, action.payload);
    },
    setHypoallergenic(state, action: PayloadAction<boolean | null>) {
      state.hypoallergenic = action.payload;
    },
    setMinTrait(
      state,
      action: PayloadAction<{ key: TraitFilterKey; value: number | null }>,
    ) {
      const { key, value } = action.payload;
      if (value === null) {
        delete state.minTraits[key];
      } else {
        state.minTraits[key] = value;
      }
    },
    clearFilters(state) {
      return { ...initialState, query: state.query };
    },
  },
});

export const {
  setQuery,
  toggleGroup,
  toggleSizeBand,
  toggleCoat,
  toggleTemperament,
  setHypoallergenic,
  setMinTrait,
  clearFilters,
} = filtersSlice.actions;
