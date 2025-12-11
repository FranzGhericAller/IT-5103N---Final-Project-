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
        },
      ]}>
      <Image
        source={{uri: pokemon.sprite}}
        style={styles.sprite}
        resizeMode="contain"
      />
      <View style={styles.meta}>
        <Text style={[styles.name, {color: colors.text}]}>{pokemon.name}</Text>
        <Text style={[styles.types, {color: colors.muted}]}>
          {pokemon.types.join(' • ')}
        </Text>
      </View>
      {rightAccessory}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sprite: {
    width: 56,
    height: 56,
  },
  meta: {
    flex: 1,
    marginHorizontal: 12,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
  },
  types: {
    marginTop: 4,
    textTransform: 'capitalize',
  },
});

export default PokemonCard;

