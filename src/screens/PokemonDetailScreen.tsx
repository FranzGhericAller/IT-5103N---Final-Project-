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
import Icon from 'react-native-vector-icons/Ionicons';
import {useSafeAreaInsets} from 'react-native-safe-area-context';

const PokemonDetailScreen = () => {
  const navigation = useNavigation();
  const route = useRoute<any>();
  const dispatch = useAppDispatch();
  const {colors} = useTheme();
  const insets = useSafeAreaInsets();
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
    <View
      style={[
        styles.screen,
        {backgroundColor: colors.background, paddingTop: insets.top + 8},
      ]}>
      <View style={styles.headerRow}>
        <TouchableOpacity
          style={[styles.circleButton, {borderColor: colors.border}]}
          onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={22} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[styles.headerTitle, {color: colors.text}]}>
            Pokémon
          </Text>
          <Text style={[styles.headerSubtitle, {color: colors.muted}]}>
            Detailed stats & abilities
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.circleButton, {borderColor: colors.border}]}
          onPress={handleShare}>
          <Icon name="share-outline" size={20} color={colors.text} />
        </TouchableOpacity>
      </View>
      <ScrollView
        style={[styles.container]}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              shadowColor: colors.primary,
            },
          ]}>
          <View style={styles.heroTop}>
            <View style={styles.pill}>
              <Icon name="sparkles" size={16} color={colors.primary} />
              <Text style={[styles.pillText, {color: colors.primary}]}>
                #{detail.id.toString().padStart(3, '0')}
              </Text>
            </View>
            <View style={styles.typeRow}>
              {detail.types.map(type => (
                <View
                  key={type}
                  style={[
                    styles.typeChip,
                    {
                      backgroundColor: `${colors.secondary}12`,
                      borderColor: colors.border,
                    },
                  ]}>
                  <Text style={[styles.typeText, {color: colors.secondary}]}>
                    {type}
                  </Text>
                </View>
              ))}
            </View>
          </View>
          <Image source={{uri: detail.sprite}} style={styles.artwork} />
          <Text style={[styles.name, {color: colors.text}]}>{detail.name}</Text>
          <Text style={[styles.types, {color: colors.muted}]}>
            {detail.types.join(' • ')}
          </Text>
        </View>

        <View style={styles.sectionCard}>
          <Text style={[styles.sectionTitle, {color: colors.text}]}>Stats</Text>
          {Object.entries(detail.stats).map(([key, value]) => (
            <View key={key} style={styles.statRow}>
              <Text style={[styles.statLabel, {color: colors.muted}]}>
                {key}
              </Text>
              <View
                style={[
                  styles.statBar,
                  {backgroundColor: `${colors.border}88`},
                ]}>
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

        <View style={styles.sectionCard}>
          <Text style={[styles.sectionTitle, {color: colors.text}]}>
            Abilities
          </Text>
          <Text style={{color: colors.muted}}>{detail.abilities.join(', ')}</Text>
        </View>

        {detail.flavorText ? (
          <View style={styles.sectionCard}>
            <Text style={[styles.sectionTitle, {color: colors.text}]}>
              Pokédex entry
            </Text>
            <Text style={{color: colors.text}}>{detail.flavorText}</Text>
          </View>
        ) : null}

        {detail.evolutionChain ? (
          <View style={styles.sectionCard}>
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
    </View>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 4,
  },
  circleButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  headerCenter: {
    flex: 1,
    paddingHorizontal: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  headerSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 32,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
    alignItems: 'center',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 4,
  },
  heroTop: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF5E5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  pillText: {
    fontWeight: '700',
    fontSize: 13,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 6,
  },
  typeChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  typeText: {
    fontWeight: '700',
    textTransform: 'capitalize',
    fontSize: 12,
  },
  artwork: {
    width: '100%',
    height: 240,
    resizeMode: 'contain',
  },
  name: {
    marginTop: 14,
    fontSize: 28,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  types: {
    marginTop: 4,
    textTransform: 'capitalize',
  },
  sectionCard: {
    marginTop: 18,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E3E8F2',
    backgroundColor: '#FFFFFF',
  },
  sectionTitle: {
    fontWeight: '700',
    fontSize: 18,
    marginBottom: 10,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  statLabel: {
    width: 90,
    textTransform: 'capitalize',
    fontWeight: '600',
    fontSize: 13,
  },
  statBar: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    marginHorizontal: 8,
  },
  statFill: {
    height: '100%',
    borderRadius: 5,
  },
  statValue: {
    width: 36,
    textAlign: 'right',
    fontWeight: '700',
  },
  primaryButton: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 14,
  },
  primaryText: {
    color: '#fff',
    fontWeight: '700',
  },
  shareButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
});

export default PokemonDetailScreen;
