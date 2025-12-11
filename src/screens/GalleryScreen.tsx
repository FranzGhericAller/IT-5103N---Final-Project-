import React, {useEffect} from 'react';
import {
  Image,
  StyleSheet,
  Text,
  View,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {useAppDispatch, useAppSelector} from '@/store';
import {loadCaptures} from '@/store/captureSlice';
import {useTheme} from '@/theme';
import {useNavigation} from '@react-navigation/native';
import Share from 'react-native-share';

const GalleryScreen = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<any>();
  const {gallery} = useAppSelector(state => state.capture);
  const {colors} = useTheme();

  useEffect(() => {
    dispatch(loadCaptures());
  }, [dispatch]);

  const handleShareCapture = async (item: any) => {
    try {
      await Share.open({
        title: `Check out my ${item.pokemon.name} capture!`,
        message: `I captured ${item.pokemon.name} using PokeExplorer!`,
        url: item.photoUri,
      });
    } catch (error: any) {
      if (error?.message !== 'User did not share') {
        Alert.alert('Share Error', 'Unable to share this capture.');
      }
    }
  };

  const handleViewDetails = (pokemonId: number) => {
    navigation.navigate('PokemonDetail' as never, {pokemonId} as never);
  };

  if (!gallery.length) {
    return (
      <View style={[styles.emptyContainer, {backgroundColor: colors.background}]}>
        <View style={[styles.emptyBadge, {backgroundColor: `${colors.primary}15`}]}>
          <Icon name="images-outline" size={24} color={colors.primary} />
        </View>
        <Text style={[styles.emptyTitle, {color: colors.text}]}>No captures yet</Text>
        <Text style={[styles.emptySubtitle, {color: colors.muted}]}>
          Hunt and capture Pokémon to build your gallery.
        </Text>
        <TouchableOpacity
          style={[styles.ctaButton, {backgroundColor: colors.primary}]}
          onPress={() => navigation.navigate('Hunt' as never)}>
          <Text style={styles.ctaText}>Start a hunt</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{flex: 1, backgroundColor: colors.background}}>
      <View style={styles.header}>
        <Text style={[styles.title, {color: colors.text}]}>Gallery</Text>
        <Text style={[styles.subtitle, {color: colors.muted}]}>
          Your captured moments with Pokémon in the wild.
        </Text>
      </View>
      <FlatList
        data={gallery}
        numColumns={2}
        style={{backgroundColor: colors.background}}
        contentContainerStyle={styles.listContent}
        keyExtractor={item => item.id}
        renderItem={({item}) => (
          <TouchableOpacity
            style={[styles.card, {backgroundColor: colors.card, borderColor: colors.border}]}
            onPress={() => handleViewDetails(item.pokemon.id)}
            onLongPress={() => handleShareCapture(item)}>
            <Image source={{uri: item.photoUri}} style={styles.photo} />
            <View style={styles.meta}>
              <Text style={[styles.caption, {color: colors.text}]}>
                {item.pokemon.name}
              </Text>
              <Text style={[styles.timestamp, {color: colors.muted}]}>
                {new Date(item.createdAt).toLocaleDateString()}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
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
  card: {
    flex: 1,
    margin: 8,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  photo: {
    height: 180,
  },
  meta: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 2,
  },
  caption: {
    textAlign: 'center',
    textTransform: 'capitalize',
    fontWeight: '600',
    fontSize: 15,
  },
  timestamp: {
    fontSize: 12,
    textAlign: 'center',
  },
  listContent: {
    padding: 12,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyBadge: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  ctaButton: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
  },
  ctaText: {
    color: '#fff',
    fontWeight: '700',
  },
});

export default GalleryScreen;
