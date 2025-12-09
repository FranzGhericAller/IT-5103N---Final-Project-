import {createAsyncThunk, createSlice, PayloadAction} from '@reduxjs/toolkit';
import database from '@react-native-firebase/database';
import storage from '@react-native-firebase/storage';
import {isFirebaseInitialized} from '@/services/firebase';
import {CommunityPost, PokemonSummary} from '@/types';

type CommunityState = {
  feed: CommunityPost[];
  status: 'idle' | 'loading' | 'error';
  error?: string;
  listening: boolean;
};

const initialState: CommunityState = {
  feed: [],
  status: 'idle',
  listening: false,
};

export const fetchFeed = createAsyncThunk('community/fetch', async () => {
  try {
    if (!isFirebaseInitialized()) {
      return [];
    }
  const snapshot = await database()
    .ref('feed')
    .orderByChild('createdAt')
    .once('value');
  const value = snapshot.val() ?? {};
  return Object.keys(value)
    .map(id => value[id])
    .sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    console.warn('Failed to fetch community feed:', error);
    return [];
  }
});

export const publishPost = createAsyncThunk(
  'community/publish',
  async (
    {
    pokemon,
    caption,
    photoUri,
    authorId,
    authorName,
    authorAvatar,
  }: {
    pokemon: PokemonSummary;
    caption: string;
    photoUri?: string;
    authorId: string;
    authorName?: string;
    authorAvatar?: string;
    },
    {rejectWithValue},
  ) => {
    try {
      if (!isFirebaseInitialized()) {
        return rejectWithValue('Firebase not initialized');
      }

    let remoteUri = photoUri;
    if (photoUri) {
        try {
      const ref = storage().ref(`captures/${authorId}/${Date.now()}.jpg`);
      await ref.putFile(photoUri);
      remoteUri = await ref.getDownloadURL();
        } catch (storageError) {
          console.warn('Failed to upload photo, using local URI:', storageError);
          // Continue with local URI
        }
    }
    const post: CommunityPost = {
      id: database().ref('feed').push().key as string,
      pokemon,
      caption,
      photoUri: remoteUri,
      authorId,
      authorName: authorName ?? 'Trainer',
      authorAvatar,
      likes: 0,
      createdAt: Date.now(),
    };

    await database().ref(`feed/${post.id}`).set(post);
    return post;
    } catch (error: any) {
      return rejectWithValue(error?.message || 'Failed to publish post');
    }
  },
);

const communitySlice = createSlice({
  name: 'community',
  initialState,
  reducers: {
    setFeed: (state, action: PayloadAction<CommunityPost[]>) => {
      state.feed = action.payload;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(fetchFeed.pending, state => {
        state.status = 'loading';
      })
      .addCase(fetchFeed.fulfilled, (state, action) => {
        state.status = 'idle';
        state.feed = action.payload;
      })
      .addCase(fetchFeed.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.error.message;
      })
      .addCase(publishPost.fulfilled, (state, action) => {
        state.feed = [action.payload, ...state.feed];
      });
  },
});

export const {setFeed} = communitySlice.actions;
export default communitySlice.reducer;

