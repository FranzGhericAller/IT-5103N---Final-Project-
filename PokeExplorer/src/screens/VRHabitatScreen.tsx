import React, {useEffect, useRef, useState} from 'react';
import {
  Animated,
  Dimensions,
  ImageBackground,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from 'react-native';
import {gyroscope} from 'react-native-sensors';
import {useRoute, useNavigation} from '@react-navigation/native';
import {useTheme} from '@/theme';

const panorama =
  'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=60';

const VRHabitatScreen = () => {
  const rotation = useRef(new Animated.Value(0)).current;
  const route = useRoute<any>();
  const navigation = useNavigation();
  const {colors} = useTheme();
  const pokemonName = route.params?.pokemonName ?? 'Pokémon';
  const [isEnabled, setIsEnabled] = useState(true);

  useEffect(() => {
    if (!isEnabled) {
      return;
    }
    const subscription = gyroscope.subscribe(({y}) => {
      Animated.spring(rotation, {
        toValue: y * 40,
        useNativeDriver: true,
        speed: 1,
      }).start();
    });
    return () => subscription.unsubscribe();
  }, [rotation, isEnabled]);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.panoramaWrapper,
          {
            transform: [
              {
                translateX: rotation,
              },
            ],
          },
        ]}>
        <ImageBackground source={{uri: panorama}} style={styles.panorama} />
      </Animated.View>
      <View style={[styles.overlay, {backgroundColor: colors.card}]}>
        <Text style={[styles.title, {color: colors.text}]}>
          {pokemonName} habitat
        </Text>
        <Text style={{color: colors.muted, marginBottom: 12}}>
          {isEnabled
            ? 'Move your device to look around this 360° view. Try aligning with landmarks to reveal hidden spawns.'
            : 'Gyroscope disabled. Tap to enable.'}
        </Text>
        <TouchableOpacity
          style={[styles.toggleButton, {backgroundColor: colors.primary}]}
          onPress={() => setIsEnabled(!isEnabled)}>
          <Text style={styles.toggleText}>
            {isEnabled ? 'Disable Gyroscope' : 'Enable Gyroscope'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const {width} = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  panoramaWrapper: {
    flex: 1,
  },
  panorama: {
    width: width * 2,
    height: '100%',
  },
  overlay: {
    position: 'absolute',
    bottom: 0,
    padding: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    textTransform: 'capitalize',
  },
  toggleButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  toggleText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default VRHabitatScreen;

