import {createAsyncThunk, createSlice} from '@reduxjs/toolkit';
import {CaptureRecord, PokemonSummary} from '@/types';
import {getItem, setItem, storageKeys} from '@/services/storage';

type CaptureState = {
  gallery: CaptureRecord[];
  status: 'idle' | 'saving' | 'error';
  error?: string;
};

const initialState: CaptureState = {
  gallery: [],
  status: 'idle',
};

export const loadCaptures = createAsyncThunk(
  'capture/load',
  async () => await getItem<CaptureRecord[]>(storageKeys.captures, []),
);

export const saveCapture = createAsyncThunk(
  'capture/save',
  async (
    payload: {
      pokemon: PokemonSummary;
      photoUri: string;
      location?: {latitude: number; longitude: number};
    },
    {rejectWithValue},
  ) => {
    try {
      const record: CaptureRecord = {
        id: `${payload.pokemon.id}-${Date.now()}`,
        pokemon: payload.pokemon,
        photoUri: payload.photoUri,
        createdAt: Date.now(),
        location: payload.location,
      };
      const existing = await getItem<CaptureRecord[]>(storageKeys.captures, []);
      await setItem(storageKeys.captures, [record, ...existing]);
      return record;
    } catch (error: any) {
      return rejectWithValue(error.message);
    }
  },
);

const captureSlice = createSlice({
  name: 'capture',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(loadCaptures.fulfilled, (state, action) => {
        state.gallery = action.payload;
      })
      .addCase(saveCapture.pending, state => {
        state.status = 'saving';
      })
      .addCase(saveCapture.fulfilled, (state, action) => {
        state.status = 'idle';
        state.gallery = [action.payload, ...state.gallery];
      })
      .addCase(saveCapture.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.payload as string;
      });
  },
});

export default captureSlice.reducer;

