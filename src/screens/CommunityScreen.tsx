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
import Icon from 'react-native-vector-icons/Ionicons';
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
      <View style={styles.header}>
        <Text style={[styles.title, {color: colors.text}]}>Community</Text>
        <Text style={[styles.subtitle, {color: colors.muted}]}>
          Share captures and discoveries with fellow trainers.
        </Text>
      </View>

      <View
        style={[
          styles.composer,
          {backgroundColor: colors.card, borderColor: colors.border},
        ]}>
        <View style={styles.composerLeft}>
          <Icon name="chatbubble-outline" size={18} color={colors.primary} />
          <TextInput
            placeholder="Share a discovery..."
            placeholderTextColor={colors.muted}
            style={[styles.composerInput, {color: colors.text}]}
            value={caption}
            onChangeText={setCaption}
          />
        </View>
        <TouchableOpacity
          style={[
            styles.shareButton,
            {backgroundColor: latestCapture && caption.trim() ? colors.primary : colors.border},
          ]}
          onPress={handleShare}
          disabled={!latestCapture || !caption.trim()}>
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
              <View style={styles.authorRow}>
                <View style={[styles.avatar, {backgroundColor: `${colors.primary}1A`}]}>
                  <Icon name="person-outline" size={16} color={colors.primary} />
                </View>
                <View>
                  <Text style={[styles.author, {color: colors.text}]}>
                    {item.authorName}
                  </Text>
                  <Text style={[styles.timestamp, {color: colors.muted}]}>
                    {new Date(item.createdAt).toLocaleString()}
                  </Text>
                </View>
              </View>
              <View style={[styles.pokemonPill, {backgroundColor: `${colors.primary}15`}]}>
                <Icon name="sparkles" size={14} color={colors.primary} />
                <Text style={[styles.pokemonName, {color: colors.primary}]}>
                  {item.pokemon.name}
                </Text>
              </View>
            </View>
            {item.photoUri ? (
              <Image source={{uri: item.photoUri}} style={styles.postImage} />
            ) : null}
            <Text style={[styles.caption, {color: colors.text}]}>
              {item.caption}
            </Text>
          </View>
        )}
        contentContainerStyle={[
          styles.listContent,
          !feed.length && {flex: 1},
        ]}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Icon name="people-outline" size={32} color={colors.muted} />
            <Text style={[styles.emptyTitle, {color: colors.text}]}>
              No posts yet
            </Text>
            <Text style={[styles.emptySubtitle, {color: colors.muted}]}>
              Capture a Pokémon, add a caption, and share it here.
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    marginBottom: 12,
    gap: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  composer: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: 'center',
    gap: 10,
  },
  composerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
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
  pokemonPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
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
  empty: {
    alignItems: 'center',
    marginTop: 32,
    paddingHorizontal: 16,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default CommunityScreen;
