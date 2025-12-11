import React, {useEffect, useState} from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Image,
} from 'react-native';
import {useAppDispatch, useAppSelector} from '@/store';
import {fetchFeed, publishPost} from '@/store/communitySlice';
import {useTheme} from '@/theme';

const CommunityScreen = () => {
  const dispatch = useAppDispatch();
  const {colors} = useTheme();
  const {feed, status} = useAppSelector(state => state.community);
  const {profile} = useAppSelector(state => state.auth);
  const {gallery} = useAppSelector(state => state.capture);
  const [caption, setCaption] = useState('');

  useEffect(() => {
    dispatch(fetchFeed());
  }, [dispatch]);

  const latestCapture = gallery[0];

  const handleShare = async () => {
    if (!latestCapture || !caption.trim() || !profile) {
      return;
    }
    await dispatch(
      publishPost({
        pokemon: latestCapture.pokemon,
        caption,
        photoUri: latestCapture.photoUri,
        authorId: profile.uid,
        authorName: profile.displayName,
        authorAvatar: profile.avatar,
      }),
    );
    setCaption('');
  };

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      <View
        style={[
          styles.composer,
          {backgroundColor: colors.card, borderColor: colors.border},
        ]}>
        <TextInput
          placeholder="Share a discovery..."
          placeholderTextColor={colors.muted}
          style={[styles.composerInput, {color: colors.text}]}
          value={caption}
          onChangeText={setCaption}
        />
        <TouchableOpacity
          style={[
            styles.shareButton,
            {backgroundColor: latestCapture ? colors.primary : colors.border},
          ]}
          onPress={handleShare}
          disabled={!latestCapture}>
          <Text style={styles.shareText}>Post</Text>
        </TouchableOpacity>
      </View>
      {status === 'loading' ? (
        <ActivityIndicator color={colors.primary} style={styles.loader} />
      ) : null}
      <FlatList
        data={feed}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <View
            style={[
              styles.post,
              {backgroundColor: colors.card, borderColor: colors.border},
            ]}>
            <View style={styles.postHeader}>
              <View>
                <Text style={[styles.author, {color: colors.text}]}>
                  {item.authorName}
                </Text>
                <Text style={[styles.timestamp, {color: colors.muted}]}>
                  {new Date(item.createdAt).toLocaleString()}
                </Text>
              </View>
              <Text style={[styles.pokemonName, {color: colors.primary}]}>
                {item.pokemon.name}
              </Text>
            </View>
            {item.photoUri ? (
              <Image source={{uri: item.photoUri}} style={styles.postImage} />
            ) : null}
            <Text style={[styles.caption, {color: colors.text}]}>
              {item.caption}
            </Text>
          </View>
        )}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  composer: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: 'center',
  },
  composerInput: {
    flex: 1,
  },
  shareButton: {
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginLeft: 10,
  },
  shareText: {
    color: '#fff',
    fontWeight: '600',
  },
  post: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    marginTop: 12,
  },
  postHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  author: {
    fontWeight: '600',
    fontSize: 16,
  },
  postImage: {
    marginTop: 10,
    height: 200,
    borderRadius: 12,
  },
  caption: {
    marginTop: 8,
  },
  loader: {
    marginTop: 16,
  },
  timestamp: {
    fontSize: 12,
  },
  pokemonName: {
    textTransform: 'capitalize',
  },
  listContent: {
    paddingVertical: 12,
  },
});

export default CommunityScreen;
