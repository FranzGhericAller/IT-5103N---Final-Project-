import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import {getCurrentLocation} from '@/services/geolocation';
import {resolveBiome, biomeTypesMap} from '@/utils/biome';
import {fetchPokemonDetail} from '@/services/pokeApi';
import {HuntEncounter, Biome} from '@/types';
import {notifyEncounter} from '@/services/notifications';

type HuntState = {
  location?: {
    latitude: number;
    longitude: number;
  };
  biome: Biome;
  encounters: HuntEncounter[];
  watching: boolean;
};

const initialState: HuntState = {
  biome: 'urban',
  encounters: [],
  watching: false,
};

export const refreshLocation = createAsyncThunk(
  'hunt/location',
  async (_, {rejectWithValue}) => {
    try {
      const location = await getCurrentLocation();
      return location;
    } catch (error: any) {
      console.warn('📍 Location error, using mock location:', error.message);
      
      // Return mock location for demo/testing
      const mockLocation = {
        coords: {
          latitude: 37.7749, // San Francisco
          longitude: -122.4194,
          accuracy: 50,
          altitude: null,
          altitudeAccuracy: null,
          heading: null,
          speed: null,
        },
        timestamp: Date.now(),
      };
      
      return mockLocation;
    }
  },
);

export const simulateEncounter = createAsyncThunk(
  'hunt/encounter',
  async (_: void, {getState}) => {
    const state = getState() as {hunt: HuntState};
    const {biome} = state.hunt;
    const candidates = biomeTypesMap[biome];
    const randomId = candidates[Math.floor(Math.random() * candidates.length)];
    const detail = await fetchPokemonDetail(randomId);
    const encounter: HuntEncounter = {
      id: `${detail.id}-${Date.now()}`,
      pokemon: detail,
      biome,
      distanceMeters: Math.random() * 500 + 50,
      expiresAt: Date.now() + 1000 * 60 * 10,
    };
    notifyEncounter(encounter);
    return encounter;
  },
);

const huntSlice = createSlice({
  name: 'hunt',
  initialState,
  reducers: {
    addEncounterManual: (state, action: {payload: HuntEncounter}) => {
      state.encounters = [action.payload, ...state.encounters].slice(0, 5);
    },
    clearExpiredEncounters: state => {
      const now = Date.now();
      state.encounters = state.encounters.filter(
        encounter => encounter.expiresAt > now,
      );
    },
  },
  extraReducers: builder => {
    builder
      .addCase(refreshLocation.fulfilled, (state, action) => {
        const {
          coords: {latitude, longitude},
        } = action.payload;
        state.location = {latitude, longitude};
        state.biome = resolveBiome({latitude, longitude});
      })
      .addCase(simulateEncounter.fulfilled, (state, action) => {
        state.encounters = [action.payload, ...state.encounters].slice(0, 7);
      });
  },
});

export const {addEncounterManual, clearExpiredEncounters} = huntSlice.actions;
export default huntSlice.reducer;
