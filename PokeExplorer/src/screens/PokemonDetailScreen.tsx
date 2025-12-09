import React, {useEffect} from 'react';
import {useNavigation, useRoute} from '@react-navigation/native';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from 'react-native';
import {useAppDispatch, useAppSelector} from '@/store';
import {useTheme} from '@/theme';
import {addDiscovery} from '@/store/authSlice';
import {loadPokemonDetail} from '@/store/pokedexSlice';
import Share from 'react-native-share';

const PokemonDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const dispatch = useAppDispatch();
  const {colors} = useTheme();
  const detail = useAppSelector(state => state.pokedex.selected);
  const {pokemonId, pokemonName} = route.params || {};

  useEffect(() => {
    if ((!detail || detail.id !== pokemonId) && (pokemonId || pokemonName)) {
      dispatch(loadPokemonDetail(pokemonId || pokemonName || 1));
    }
  }, [pokemonId, pokemonName, detail, dispatch]);

  if (!detail) {
    return (
      <View style={[styles.center, {backgroundColor: colors.background}]}>
        <Text style={{color: colors.text}}>Loading Pokémon details...</Text>
      </View>
    );
  }

  const handleShare = async () => {
    try {
      await Share.open({
        title: `Check out ${detail.name}!`,
        message: `I just discovered ${detail.name} on PokeExplorer! Type: ${detail.types.join(', ')}`,
      url: detail.sprite,
      });
    } catch (error: any) {
      if (error?.message !== 'User did not share') {
        Alert.alert('Share Error', 'Unable to share Pokémon details.');
      }
    }
  };

  const handleDiscover = () => {
    dispatch(addDiscovery(detail));
    Alert.alert('Success', `${detail.name} has been added to your discoveries!`);
  };

  return (
    <ScrollView
      style={[styles.container, {backgroundColor: colors.background}]}
      contentContainerStyle={styles.content}>
      <Image source={{uri: detail.sprite}} style={styles.artwork} />
      <Text style={[styles.name, {color: colors.text}]}>{detail.name}</Text>
      <Text style={[styles.types, {color: colors.muted}]}>
        {detail.types.join(' • ')}
      </Text>
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, {color: colors.text}]}>Stats</Text>
        {Object.entries(detail.stats).map(([key, value]) => (
          <View key={key} style={styles.statRow}>
            <Text style={[styles.statLabel, {color: colors.muted}]}>{key}</Text>
            <View style={styles.statBar}>
              <View
                style={[
                  styles.statFill,
                  {
                    width: `${Math.min(value, 120)}%`,
                    backgroundColor: colors.secondary,
                  },
                ]}
              />
            </View>
            <Text style={[styles.statValue, {color: colors.text}]}>
              {value}
            </Text>
          </View>
        ))}
      </View>
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, {color: colors.text}]}>
          Abilities
        </Text>
        <Text style={{color: colors.muted}}>{detail.abilities.join(', ')}</Text>
      </View>
      {detail.flavorText ? (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, {color: colors.text}]}>
            Pokédex entry
          </Text>
          <Text style={{color: colors.text}}>{detail.flavorText}</Text>
        </View>
      ) : null}
      {detail.evolutionChain ? (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, {color: colors.text}]}>
            Evolution
          </Text>
          <Text style={{color: colors.muted}}>
            {detail.evolutionChain.join(' → ')}
          </Text>
        </View>
      ) : null}
      <TouchableOpacity
        style={[styles.primaryButton, {backgroundColor: colors.primary}]}
        onPress={handleDiscover}>
        <Text style={styles.primaryText}>Mark as discovered</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.primaryButton, {backgroundColor: colors.secondary}]}
        onPress={() =>
          navigation.navigate(
            'VRHabitat' as never,
            {
              pokemonName: detail.name,
            } as never,
          )
        }>
        <Text style={styles.primaryText}>Enter VR habitat</Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.shareButton} onPress={handleShare}>
        <Text style={{color: colors.primary}}>Share</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artwork: {
    width: '100%',
    height: 240,
    resizeMode: 'contain',
  },
  name: {
    marginTop: 16,
    fontSize: 28,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  types: {
    marginTop: 4,
    textTransform: 'capitalize',
  },
  section: {
    marginTop: 20,
  },
  sectionTitle: {
    fontWeight: '600',
    fontSize: 18,
    marginBottom: 8,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  statLabel: {
    width: 80,
    textTransform: 'capitalize',
  },
  statBar: {
    flex: 1,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 8,
  },
  statFill: {
    height: '100%',
    borderRadius: 4,
  },
  statValue: {
    width: 40,
    textAlign: 'right',
  },
  primaryButton: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  primaryText: {
    color: '#fff',
    fontWeight: '600',
  },
  shareButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
});

export default PokemonDetailScreen;
