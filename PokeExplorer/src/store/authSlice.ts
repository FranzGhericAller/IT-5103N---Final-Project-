import {createAsyncThunk, createSlice, PayloadAction} from '@reduxjs/toolkit';
import auth from '@react-native-firebase/auth';
import database from '@react-native-firebase/database';
import {
  UserProfile,
  CaptureRecord,
  PokemonSummary,
  HuntEncounter,
} from '@/types';

const defaultProfile = (uid: string, email?: string, isAnonymous: boolean = false): UserProfile => ({
  uid,
  email,
  displayName: isAnonymous ? 'Trainer' : email?.split('@')[0],
  isAnonymous,
  avatar: undefined,
  discoveredPokemon: [],
  recentEncounters: [],
  badges: [],
  captures: [],
  stats: {
    totalEncounters: 0,
    totalCaptures: 0,
    dailyStreak: 0,
  },
  settings: {
    notificationsEnabled: true,
    biomeHints: true,
    offlineMode: false,
    voiceSearch: true,
    theme: 'system',
  },
});

const fetchProfile = async (uid: string, email?: string, isAnonymous: boolean = false) => {
  // For anonymous users, skip database fetch to avoid creating unnecessary records
  if (isAnonymous) {
    return defaultProfile(uid, email, true);
  }
  
  try {
    const snap = await database().ref(`users/${uid}`).once('value');
    const dbProfile = snap.val();
    if (dbProfile) {
      return dbProfile as UserProfile;
    }
    return defaultProfile(uid, email, isAnonymous);
  } catch (error) {
    // If database access fails, return default profile
    console.warn('Failed to fetch profile from database, using default:', error);
    return defaultProfile(uid, email, isAnonymous);
  }
};

export const signIn = createAsyncThunk(
  'auth/signIn',
  async ({email, password}: {email: string; password: string}, {rejectWithValue}) => {
    try {
      const credential = await auth().signInWithEmailAndPassword(email, password);
      const profile = await fetchProfile(
        credential.user.uid,
        credential.user.email ?? undefined,
        credential.user.isAnonymous
      );
      return profile;
    } catch (error: any) {
      // Handle common Firebase auth errors with user-friendly messages
      let errorMessage = 'Sign in failed';
      
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email. Please sign up first.';
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password. Please try again.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address. Please check and try again.';
      } else if (error.code === 'auth/user-disabled') {
        errorMessage = 'This account has been disabled. Please contact support.';
      } else if (error.code === 'auth/too-many-requests') {
        errorMessage =
          'Too many failed attempts. Please try again later or reset your password.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return rejectWithValue(errorMessage);
    }
  },
);

export const signUp = createAsyncThunk(
  'auth/signUp',
  async (
    {
    email,
    password,
    displayName,
  }: {
    email: string;
    password: string;
    displayName: string;
    },
    {rejectWithValue},
  ) => {
    try {
      const credential = await auth().createUserWithEmailAndPassword(
        email,
        password,
      );
      
      // Update profile with display name
      if (displayName) {
        try {
          await credential.user.updateProfile({displayName});
        } catch (updateError) {
          console.warn('Failed to update profile display name:', updateError);
          // Continue even if update fails
        }
      }
      
      // Create user profile in database
      const profile = defaultProfile(credential.user.uid, email, credential.user.isAnonymous);
      profile.displayName = displayName;
      
      // Save to database (with error handling)
      try {
        await database().ref(`users/${credential.user.uid}`).set(profile);
      } catch (dbError: any) {
        // User created in auth but database save failed
        console.warn('Failed to save profile to database:', dbError);
        // Still return profile - it can be saved later
      }
      
      return profile;
    } catch (error: any) {
      // Handle common Firebase auth errors with user-friendly messages
      let errorMessage = 'Sign up failed';
      
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'This email is already registered. Please sign in instead.';
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address. Please check and try again.';
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak. Please use at least 6 characters.';
      } else if (error.code === 'auth/operation-not-allowed') {
        errorMessage =
          'Email/Password authentication is not enabled. Please enable it in Firebase Console.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return rejectWithValue(errorMessage);
    }
  },
);

export const signInAnonymously = createAsyncThunk(
  'auth/signInAnonymously',
  async (_, {rejectWithValue}) => {
    try {
      console.log('🎮 Starting anonymous sign in...');
      const credential = await auth().signInAnonymously();
      console.log('🎮 Anonymous user signed in:', credential.user.uid);
      
      // Create anonymous profile (don't save to database to avoid clutter)
      const profile = defaultProfile(credential.user.uid, undefined, true);
      profile.displayName = 'Trainer';
      
      console.log('🎮 Anonymous profile created:', profile);
      return profile;
    } catch (error: any) {
      console.error('❌ Anonymous sign in failed:', error);
      let errorMessage = 'Could not start demo mode. Please try again.';
      
      if (error.code === 'auth/operation-not-allowed') {
        errorMessage = 'Anonymous authentication is not enabled in Firebase Console.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return rejectWithValue(errorMessage);
    }
  },
);

export const signOut = createAsyncThunk('auth/signOut', async () => {
  try {
    await auth().signOut();
  } catch (error) {
    console.warn('Sign out error:', error);
    // Continue even if sign out fails
  }
});

export const hydrateAuth = createAsyncThunk('auth/hydrate', async () => {
  try {
    const current = auth().currentUser;
    if (!current) {
      return null;
    }
    return fetchProfile(current.uid, current.email ?? undefined, current.isAnonymous);
  } catch (error) {
    console.warn('Failed to hydrate auth:', error);
    return null;
  }
});

type AuthState = {
  profile: UserProfile | null;
  status: 'idle' | 'loading' | 'error';
  error?: string;
};

const initialState: AuthState = {
  profile: null,
  status: 'idle',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    addDiscovery: (state, action: PayloadAction<PokemonSummary>) => {
      if (!state.profile) {
        return;
      }
      if (!state.profile.discoveredPokemon.includes(action.payload.id)) {
        state.profile.discoveredPokemon.push(action.payload.id);
        state.profile.stats.totalEncounters += 1;
      }
    },
    addCapture: (state, action: PayloadAction<CaptureRecord>) => {
      if (!state.profile) {
        return;
      }
      state.profile.captures.unshift(action.payload);
      state.profile.stats.totalCaptures += 1;
    },
    addEncounter: (state, action: PayloadAction<HuntEncounter>) => {
      if (!state.profile) {
        return;
      }
      state.profile.recentEncounters = [
        action.payload,
        ...state.profile.recentEncounters.slice(0, 9),
      ];
    },
    updateSettings: (state, action: PayloadAction<UserProfile['settings']>) => {
      if (!state.profile) {
        return;
      }
      state.profile.settings = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(signIn.pending, state => {
        state.status = 'loading';
        state.error = undefined;
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.status = 'idle';
        state.profile = action.payload;
      })
      .addCase(signIn.rejected, (state, action) => {
        state.status = 'error';
        state.error =
          (action.payload as string) || action.error.message || 'Sign in failed';
      })
      .addCase(signUp.pending, state => {
        state.status = 'loading';
        state.error = undefined;
      })
      .addCase(signUp.fulfilled, (state, action) => {
        state.status = 'idle';
        state.profile = action.payload;
      })
      .addCase(signUp.rejected, (state, action) => {
        state.status = 'error';
        state.error =
          (action.payload as string) || action.error.message || 'Sign up failed';
      })
      .addCase(signInAnonymously.pending, state => {
        state.status = 'loading';
        state.error = undefined;
      })
      .addCase(signInAnonymously.fulfilled, (state, action) => {
        state.status = 'idle';
        state.profile = action.payload;
      })
      .addCase(signInAnonymously.rejected, (state, action) => {
        state.status = 'error';
        state.error =
          (action.payload as string) || action.error.message || 'Demo mode failed';
      })
      .addCase(signOut.fulfilled, state => {
        state.profile = null;
      })
      .addCase(hydrateAuth.fulfilled, (state, action) => {
        state.profile = action.payload;
      });
  },
});

export const {addCapture, addDiscovery, addEncounter, updateSettings} =
  authSlice.actions;
export default authSlice.reducer;