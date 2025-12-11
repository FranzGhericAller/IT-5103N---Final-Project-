import React from 'react';
import {
  Dimensions,
  ImageBackground,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from 'react-native';
import {useRoute, useNavigation} from '@react-navigation/native';
import {useTheme} from '@/theme';
import Icon from 'react-native-vector-icons/Ionicons';

const panorama =
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=60';

const VRHabitatScreen = () => {
  const route = useRoute<any>();
  const navigation = useNavigation();
  const {colors} = useTheme();
  const pokemonName = route.params?.pokemonName ?? 'Pokémon';

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      <ImageBackground source={{uri: panorama}} style={styles.panorama}>
        <View style={[styles.overlay, {backgroundColor: `${colors.background}CC`}]}>
          <Text style={[styles.title, {color: colors.text}]}>
            {pokemonName} habitat
          </Text>
          <Text style={[styles.subtitle, {color: colors.muted}]}>
            A calm, static look at the environment this Pokémon prefers. Explore
            nearby areas in Hunt mode to find better matches.
          </Text>
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.primaryButton, {backgroundColor: colors.primary}]}
              onPress={() => navigation.goBack()}>
              <Icon name="arrow-back" size={18} color="#fff" />
              <Text style={styles.primaryText}>Back</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.secondaryButton, {borderColor: colors.secondary}]}
              onPress={() => navigation.navigate('Hunt' as never)}>
              <Icon name="locate" size={18} color={colors.secondary} />
              <Text style={[styles.secondaryText, {color: colors.secondary}]}>
                Go to hunt
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ImageBackground>
    </View>
  );
};

const {width} = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  panorama: {
    flex: 1,
    width: width,
    height: '100%',
    justifyContent: 'flex-end',
  },
  overlay: {
    padding: 20,
    gap: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  primaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    paddingVertical: 12,
  },
  primaryText: {
    color: '#fff',
    fontWeight: '700',
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 12,
    paddingVertical: 12,
    borderWidth: 1,
  },
  secondaryText: {
    fontWeight: '700',
  },
});

export default VRHabitatScreen;

