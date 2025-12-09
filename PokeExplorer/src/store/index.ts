import {configureStore} from '@reduxjs/toolkit';
import authReducer from './authSlice';
import pokedexReducer from './pokedexSlice';
import huntReducer from './huntSlice';
import captureReducer from './captureSlice';
import communityReducer from './communitySlice';
import {TypedUseSelectorHook, useDispatch, useSelector} from 'react-redux';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    pokedex: pokedexReducer,
    hunt: huntReducer,
    capture: captureReducer,
    community: communityReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

