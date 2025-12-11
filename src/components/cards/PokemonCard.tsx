import React from 'react';
import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {PokemonSummary} from '@/types';
import {useTheme} from '@/theme';

type Props = {
  pokemon: PokemonSummary;
  onPress?: () => void;
  rightAccessory?: React.ReactNode;
};

const PokemonCard: React.FC<Props> = ({pokemon, onPress, rightAccessory}) => {
  const {colors} = useTheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: pokemon.favorite ? colors.accent : colors.border,
          shadowColor: colors.primary,
        },
      ]}>
      <View
        style={[
          styles.artworkBadge,
          {backgroundColor: colors.background, borderColor: colors.border},
        ]}>
        <Image
          source={{uri: pokemon.sprite}}
          style={styles.sprite}
          resizeMode="contain"
        />
      </View>

      <View style={styles.meta}>
        <Text style={[styles.name, {color: colors.text}]}>{pokemon.name}</Text>
        <View style={styles.typeRow}>
          {pokemon.types.map(type => (
            <View
              key={type}
              style={[
                styles.typePill,
                {backgroundColor: `${colors.secondary}1A`, borderColor: colors.border},
              ]}>
              <Text style={[styles.typeText, {color: colors.secondary}]}>
                {type}
              </Text>
            </View>
          ))}
        </View>
      </View>
      {rightAccessory}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.07,
    shadowRadius: 12,
    elevation: 3,
  },
  artworkBadge: {
    width: 64,
    height: 64,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sprite: {
    width: 54,
    height: 54,
  },
  meta: {
    flex: 1,
    marginHorizontal: 14,
  },
  name: {
    fontSize: 17,
    fontWeight: '700',
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 6,
  },
  typePill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 6,
    marginBottom: 4,
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
});

export default PokemonCard;

