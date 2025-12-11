import AsyncStorage from '@react-native-async-storage/async-storage';

export const storageKeys = {
  recentSearches: '@pokeexplorer_recent_searches',
  cachedPokemon: '@pokeexplorer_cached_pokemon',
  captures: '@pokeexplorer_captures',
  onboarding: '@pokeexplorer_onboarding_complete',
  settings: '@pokeexplorer_settings',
};

export const setItem = async <T>(key: string, value: T) => {
  await AsyncStorage.setItem(key, JSON.stringify(value));
};

export const getItem = async <T>(key: string, fallback: T): Promise<T> => {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) {
    return fallback;
  }
  try {
    return JSON.parse(raw);
  } catch (error) {
    return fallback;
  }
};

