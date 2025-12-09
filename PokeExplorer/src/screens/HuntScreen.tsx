import React, {useEffect, useState} from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Linking,
  Platform,
} from 'react-native';
import MapView, {Marker, Circle, PROVIDER_GOOGLE} from 'react-native-maps';
import Icon from 'react-native-vector-icons/Ionicons';
import {useAppDispatch, useAppSelector} from '@/store';
import {
  refreshLocation,
  simulateEncounter,
  clearExpiredEncounters,
} from '@/store/huntSlice';
import {useTheme} from '@/theme';
import {useNavigation} from '@react-navigation/native';
import {loadPokemonDetail} from '@/store/pokedexSlice';

const HuntScreen = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const {colors} = useTheme();
  const {location, biome, encounters} = useAppSelector(state => state.hunt);
  const [isLoading, setIsLoading] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);

  useEffect(() => {
    const loadLocation = async () => {
      setIsLoading(true);
      setLocationError(null);
      
      try {
        const result = await dispatch(refreshLocation()).unwrap();
        console.log('📍 Location result:', result.coords);
      } catch (error: any) {
        console.error('📍 HuntScreen location error:', error);
        setLocationError(error.message || 'Could not get location');
        
        // Show alert for permission denial
        if (error.message?.includes('permission denied') || error.message?.includes('Location permission')) {
          Alert.alert(
            'Location Required',
            'PokeExplorer needs location access for AR hunts. Please enable location permissions.',
            [
              {text: 'Go to Settings', onPress: () => {
                if (Platform.OS === 'ios') {
                  Linking.openURL('app-settings:');
                } else {
                  Linking.openSettings();
                }
              }},
              {text: 'Use Demo Mode', onPress: () => {
                // Force use of mock location by dispatching again (huntSlice should handle mock)
                dispatch(refreshLocation());
              }},
              {text: 'Cancel', style: 'cancel'},
            ]
          );
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadLocation();
    
    const interval = setInterval(
      () => dispatch(clearExpiredEncounters()),
      60000,
    );
    return () => clearInterval(interval);
  }, [dispatch]);

  const handleScan = async () => {
    try {
      await dispatch(simulateEncounter()).unwrap();
    } catch (error: any) {
      Alert.alert(
        'Scan failed',
        error.message || 'Unable to scan for Pokémon. Please try again.',
      );
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.center, {backgroundColor: colors.background}]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, {color: colors.text, marginTop: 16}]}>
          Fetching your location…
        </Text>
        {locationError && (
          <Text style={[styles.errorText, {color: colors.error, marginTop: 8}]}>
            {locationError}
          </Text>
        )}
      </View>
    );
  }

  if (!location) {
    return (
      <View style={[styles.center, {backgroundColor: colors.background}]}>
        <Icon name="location-outline" size={64} color={colors.muted} />
        <Text style={[styles.errorText, {color: colors.text, marginTop: 16, fontSize: 18}]}>
          Location Unavailable
        </Text>
        <Text style={[styles.subtext, {color: colors.muted, marginTop: 8, textAlign: 'center'}]}>
          {locationError || 'Please enable location services to use hunt features'}
        </Text>
        
        <TouchableOpacity
          style={[styles.primaryButton, {backgroundColor: colors.primary, marginTop: 24}]}
          onPress={() => dispatch(refreshLocation())}>
          <Text style={styles.primaryText}>Retry Location</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.secondaryButton, {marginTop: 12}]}
          onPress={() => navigation.navigate('Pokedex' as never)}>
          <Text style={{color: colors.secondary}}>Go to Pokedex</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.ghostButton, {marginTop: 8}]}
          onPress={() => {
            // Force mock location
            Alert.alert(
              'Use Demo Location',
              'Continue with a mock location in San Francisco for testing?',
              [
                {text: 'Cancel', style: 'cancel'},
                {text: 'Use Demo', onPress: () => dispatch(refreshLocation())},
              ]
            );
          }}>
          <Text style={{color: colors.muted, fontSize: 14}}>Use Demo Location</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFill}
        showsUserLocation
        showsMyLocationButton={true}
        initialRegion={{
          ...location,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
        region={{
          ...location,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}>
        <Circle
          center={location}
          radius={300}
          strokeColor={colors.primary}
          strokeWidth={2}
          fillColor={`${colors.primary}20`} // 20 = 12% opacity in hex
        />
        {encounters.map(encounter => (
          <Marker
            key={encounter.id}
            coordinate={{
              latitude: location.latitude + (Math.random() * 0.002 - 0.001),
              longitude: location.longitude + (Math.random() * 0.002 - 0.001),
            }}
            title={encounter.pokemon.name}
            description={`${Math.round(encounter.distanceMeters)}m away • ${biome}`}
            onPress={async () => {
              await dispatch(loadPokemonDetail(encounter.pokemon.id));
              navigation.navigate('PokemonDetail' as never);
            }}>
            <View style={styles.markerContainer}>
              <Icon name="location" size={32} color={colors.primary} />
            </View>
          </Marker>
        ))}
      </MapView>
      
      <View style={[styles.overlayCard, {backgroundColor: colors.card}]}>
        <View style={styles.headerRow}>
          <Icon name="compass" size={24} color={colors.primary} />
          <Text style={[styles.title, {color: colors.text, marginLeft: 8}]}>
            Current biome: {biome}
          </Text>
        </View>
        
        <Text style={[styles.subtitle, {color: colors.muted, marginTop: 4}]}>
          Pokémon spawn based on your surroundings
        </Text>
        
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={[styles.statValue, {color: colors.text}]}>
              {encounters.length}
            </Text>
            <Text style={[styles.statLabel, {color: colors.muted}]}>
              Nearby
            </Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statValue, {color: colors.text}]}>
              {Math.round(location.latitude * 10000) / 10000}, {Math.round(location.longitude * 10000) / 10000}
            </Text>
            <Text style={[styles.statLabel, {color: colors.muted}]}>
              Location
            </Text>
          </View>
        </View>
        
        <TouchableOpacity
          style={[styles.primaryButton, {backgroundColor: colors.primary}]}
          onPress={handleScan}>
          <Icon name="scan" size={20} color="#fff" style={{marginRight: 8}} />
          <Text style={styles.primaryText}>Scan Area</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.secondaryButton, {marginTop: 8}]}
          onPress={() => dispatch(refreshLocation())}>
          <Icon name="refresh" size={16} color={colors.secondary} style={{marginRight: 4}} />
          <Text style={{color: colors.secondary}}>Refresh Location</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: '500',
  },
  errorText: {
    fontSize: 16,
    fontWeight: '600',
  },
  subtext: {
    fontSize: 14,
    paddingHorizontal: 20,
  },
  primaryButton: {
    flexDirection: 'row',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  primaryText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  secondaryButton: {
    flexDirection: 'row',
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ghostButton: {
    padding: 8,
  },
  overlayCard: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 32,
    borderRadius: 16,
    padding: 16,
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
  },
  subtitle: {
    fontSize: 14,
  },
  statsRow: {
    flexDirection: 'row',
    marginTop: 12,
    justifyContent: 'space-around',
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default HuntScreen;