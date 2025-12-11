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
import {useAppDispatch, useAppSelector} from '@/store';
import {loadCaptures} from '@/store/captureSlice';
import {useTheme} from '@/theme';
import {useNavigation} from '@react-navigation/native';
import Share from 'react-native-share';

const GalleryScreen = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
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
      <View style={[styles.center, {backgroundColor: colors.background}]}>
        <Text style={{color: colors.text}}>No captures yet.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={gallery}
      numColumns={2}
      style={{backgroundColor: colors.background}}
      contentContainerStyle={styles.listContent}
      keyExtractor={item => item.id}
      renderItem={({item}) => (
        <TouchableOpacity
          style={[styles.card, {backgroundColor: colors.card}]}
          onPress={() => handleViewDetails(item.pokemon.id)}
          onLongPress={() => handleShareCapture(item)}>
          <Image source={{uri: item.photoUri}} style={styles.photo} />
          <Text style={[styles.caption, {color: colors.text}]}>
            {item.pokemon.name}
          </Text>
          <Text style={[styles.timestamp, {color: colors.muted}]}>
            {new Date(item.createdAt).toLocaleDateString()}
          </Text>
        </TouchableOpacity>
      )}
    />
  );
};

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    flex: 1,
    margin: 8,
    borderRadius: 12,
    overflow: 'hidden',
  },
  photo: {
    height: 180,
  },
  caption: {
    padding: 8,
    paddingBottom: 4,
    textAlign: 'center',
    textTransform: 'capitalize',
    fontWeight: '600',
  },
  timestamp: {
    paddingBottom: 8,
    textAlign: 'center',
    fontSize: 12,
  },
  listContent: {
    padding: 12,
  },
});

export default GalleryScreen;
