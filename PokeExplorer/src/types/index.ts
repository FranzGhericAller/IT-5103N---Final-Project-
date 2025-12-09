export type PokemonType =
  | 'normal'
  | 'fire'
  | 'water'
  | 'grass'
  | 'electric'
  | 'ice'
  | 'fighting'
  | 'poison'
  | 'ground'
  | 'flying'
  | 'psychic'
  | 'bug'
  | 'rock'
  | 'ghost'
  | 'dark'
  | 'dragon'
  | 'steel'
  | 'fairy';

export type PokemonSummary = {
  id: number;
  name: string;
  sprite: string;
  types: PokemonType[];
  habitat?: string;
  favorite?: boolean;
};

export type PokemonDetail = PokemonSummary & {
  stats: Record<string, number>;
  abilities: string[];
  flavorText?: string;
  evolutionChain?: string[];
};

export type CaptureRecord = {
  id: string;
  pokemon: PokemonSummary;
  photoUri: string;
  createdAt: number;
  location?: {latitude: number; longitude: number};
};

export type HuntEncounter = {
  id: string;
  pokemon: PokemonSummary;
  biome: Biome;
  distanceMeters: number;
  expiresAt: number;
};

export type Biome =
  | 'urban'
  | 'water'
  | 'forest'
  | 'mountain'
  | 'grassland'
  | 'desert';

export type CommunityPost = {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar?: string;
  pokemon: PokemonSummary;
  caption: string;
  likes: number;
  photoUri?: string;
  createdAt: number;
};

export type UserBadge = {
  id: string;
  title: string;
  description: string;
  icon: string;
  earnedAt: number;
};

export type UserProfile = {
  uid: string;
  email?: string;
  displayName?: string;
  avatar?: string;
  isAnonymous?: boolean; // ADD THIS LINE
  discoveredPokemon: number[];
  recentEncounters: HuntEncounter[];
  badges: UserBadge[];
  captures: CaptureRecord[];
  settings: {
    notificationsEnabled: boolean;
    biomeHints: boolean;
    offlineMode: boolean;
    voiceSearch: boolean;
    theme: 'light' | 'dark' | 'system';
  };
  stats: {
    totalEncounters: number;
    totalCaptures: number;
    dailyStreak: number;
  };
};