import {createAsyncThunk, createSlice, PayloadAction} from '@reduxjs/toolkit';
import {PokemonDetail, PokemonSummary} from '@/types';
import {
  fetchPokemonDetail,
  fetchPokemonPage,
  searchPokemon,
} from '@/services/pokeApi';
import {getItem, setItem, storageKeys} from '@/services/storage';

type PokedexState = {
  list: PokemonSummary[];
  selected?: PokemonDetail;
  status: 'idle' | 'loading' | 'error';
  error?: string;
  page: number;
  hasMore: boolean;
  recentSearches: string[];
};

const initialState: PokedexState = {
  list: [],
  status: 'idle',
  page: 0,
  hasMore: true,
  recentSearches: [],
};

export const loadRecentSearches = createAsyncThunk(
  'pokedex/loadRecent',
  async () => getItem<string[]>(storageKeys.recentSearches, []),
);

export const loadPokemonPage = createAsyncThunk(
  'pokedex/loadPage',
  async (page: number) => fetchPokemonPage(page),
);

export const loadPokemonDetail = createAsyncThunk(
  'pokedex/detail',
  async (idOrName: number | string) => fetchPokemonDetail(idOrName),
);

export const runSearch = createAsyncThunk(
  'pokedex/search',
  async (query: string) => {
    const results = await searchPokemon(query);
    const recent = await getItem<string[]>(storageKeys.recentSearches, []);
    const updated = [query, ...recent.filter(item => item !== query)].slice(
      0,
      5,
    );
    await setItem(storageKeys.recentSearches, updated);
    return {results, recent: updated};
  },
);

const pokedexSlice = createSlice({
  name: 'pokedex',
  initialState,
  reducers: {
    resetPokedex: () => initialState,
    toggleFavorite: (state, action: PayloadAction<number>) => {
      state.list = state.list.map(pokemon =>
        pokemon.id === action.payload
          ? {...pokemon, favorite: !pokemon.favorite}
          : pokemon,
      );
    },
  },
  extraReducers: builder => {
    builder
      .addCase(loadRecentSearches.fulfilled, (state, action) => {
        state.recentSearches = action.payload;
      })
      .addCase(loadPokemonPage.pending, state => {
        state.status = 'loading';
      })
      .addCase(loadPokemonPage.fulfilled, (state, action) => {
        state.status = 'idle';
        const requestedPage = action.meta.arg;
        state.page = requestedPage;
        if (requestedPage === 0) {
          state.hasMore = true;
        }
        state.list =
          requestedPage === 0
            ? action.payload
            : [...state.list, ...action.payload];
        if (action.payload.length === 0) {
          state.hasMore = false;
        }
      })
      .addCase(loadPokemonPage.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.error.message;
      })
      .addCase(loadPokemonDetail.fulfilled, (state, action) => {
        state.selected = action.payload;
      })
      .addCase(runSearch.fulfilled, (state, action) => {
        state.list = action.payload.results;
        state.recentSearches = action.payload.recent;
      });
  },
});

export const {resetPokedex, toggleFavorite} = pokedexSlice.actions;
export default pokedexSlice.reducer;
