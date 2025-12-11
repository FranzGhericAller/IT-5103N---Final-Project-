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

// Dark map style for Pokémon-themed dark mode
const darkMapStyle = [
  {
    elementType: 'geometry',
    stylers: [{color: '#1d2c4d'}],
  },
  {
    elementType: 'labels.text.fill',
    stylers: [{color: '#8ec3b9'}],
  },
  {
    elementType: 'labels.text.stroke',
    stylers: [{color: '#1a3646'}],
  },
  {
    featureType: 'administrative.country',
    elementType: 'geometry.stroke',
    stylers: [{color: '#4b6878'}],
  },
  {
    featureType: 'administrative.land_parcel',
    elementType: 'labels.text.fill',
    stylers: [{color: '#64779e'}],
  },
  {
    featureType: 'administrative.province',
    elementType: 'geometry.stroke',
    stylers: [{color: '#4b6878'}],
  },
  {
    featureType: 'landscape.man_made',
    elementType: 'geometry.stroke',
    stylers: [{color: '#334e87'}],
  },
  {
    featureType: 'landscape.natural',
    elementType: 'geometry',
    stylers: [{color: '#023e58'}],
  },
  {
    featureType: 'poi',
    elementType: 'geometry',
    stylers: [{color: '#283d6a'}],
  },
  {
    featureType: 'poi',
    elementType: 'labels.text.fill',
    stylers: [{color: '#6f9ba5'}],
  },
  {
    featureType: 'poi.park',
    elementType: 'geometry.fill',
    stylers: [{color: '#023e58'}],
  },
  {
    featureType: 'poi.park',
    elementType: 'labels.text.fill',
    stylers: [{color: '#3C7680'}],
  },
  {
    featureType: 'road',
    elementType: 'geometry',
    stylers: [{color: '#304a7d'}],
  },
  {
    featureType: 'road',
    elementType: 'labels.text.fill',
    stylers: [{color: '#98a5be'}],
  },
  {
    featureType: 'road',
    elementType: 'labels.text.stroke',
    stylers: [{color: '#1e2a5e'}],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry',
    stylers: [{color: '#2c6675'}],
  },
  {
    featureType: 'road.highway',
    elementType: 'geometry.stroke',
    stylers: [{color: '#255763'}],
  },
  {
    featureType: 'road.highway',
    elementType: 'labels.text.fill',
    stylers: [{color: '#b0d5ce'}],
  },
  {
    featureType: 'road.highway',
    elementType: 'labels.text.stroke',
    stylers: [{color: '#023e58'}],
  },
  {
    featureType: 'transit',
    elementType: 'labels.text.fill',
    stylers: [{color: '#98a5be'}],
  },
  {
    featureType: 'transit.line',
    elementType: 'geometry',
    stylers: [{color: '#283d6a'}],
  },
  {
    featureType: 'transit.station',
    elementType: 'geometry',
    stylers: [{color: '#3a4762'}],
  },
  {
    featureType: 'water',
    elementType: 'geometry',
    stylers: [{color: '#0e1626'}],
  },
  {
    featureType: 'water',
    elementType: 'labels.text.fill',
    stylers: [{color: '#4e6d70'}],
  },
];

const HuntScreen = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const {colors, isDark} = useTheme();
  const {location, biome, encounters} = useAppSelector(state => state.hunt);
  const [isLoading, setIsLoading] = useState(true);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Allow map to render; ensure a valid Google Maps API key is in AndroidManifest.
  const mapsEnabled = true;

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

        if (
          error.message?.includes('permission denied') ||
          error.message?.includes('Location permission')
        ) {
          Alert.alert(
            'Location Required',
            'PokeExplorer needs location access for AR hunts. Please enable location permissions.',
            [
              {
                text: 'Go to Settings',
                onPress: () => {
                  if (Platform.OS === 'ios') {
                    Linking.openURL('app-settings:');
                  } else {
                    Linking.openSettings();
                  }
                },
              },
              {
                text: 'Use Demo Mode',
                onPress: () => {
                  dispatch(refreshLocation());
                },
              },
              {text: 'Cancel', style: 'cancel'},
            ],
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

  const getBiomeIcon = (biomeName: string) => {
    const lower = biomeName.toLowerCase();
    if (lower.includes('forest') || lower.includes('grass')) return 'leaf';
    if (lower.includes('water') || lower.includes('ocean')) return 'water';
    if (lower.includes('mountain') || lower.includes('rock')) return 'triangle';
    if (lower.includes('urban') || lower.includes('city')) return 'business';
    if (lower.includes('desert')) return 'sunny';
    return 'globe';
  };

  if (isLoading) {
    return (
      <View style={[styles.center, {backgroundColor: colors.background}]}>
        <View style={styles.loadingContainer}>
          <View style={[styles.pokeballLoader, {borderColor: colors.primary}]}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
          <Text style={[styles.loadingTitle, {color: colors.text}]}>
            Locating Trainer...
          </Text>
          <Text style={[styles.loadingSubtitle, {color: colors.muted}]}>
            Finding nearby Pokémon habitats
          </Text>
          {locationError && (
            <View style={[styles.errorBadge, {backgroundColor: `${colors.danger}15`}]}>
              <Icon name="alert-circle" size={16} color={colors.danger} />
              <Text style={[styles.errorBadgeText, {color: colors.danger}]}>
                {locationError}
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  }

  if (!location) {
    return (
      <View style={[styles.center, {backgroundColor: colors.background}]}>
        <View style={styles.emptyStateContainer}>
          <View style={[styles.emptyIconCircle, {backgroundColor: `${colors.primary}15`}]}>
            <Icon name="location" size={56} color={colors.primary} />
          </View>
          
          <Text style={[styles.emptyTitle, {color: colors.text}]}>
            Location Unavailable
          </Text>
          <Text style={[styles.emptySubtext, {color: colors.muted}]}>
            {locationError ||
              'Enable location services to discover Pokémon in your area'}
          </Text>

          <TouchableOpacity
            style={[styles.primaryActionButton, {backgroundColor: colors.primary}]}
            onPress={() => dispatch(refreshLocation())}>
            <Icon name="refresh-outline" size={20} color="#fff" />
            <Text style={styles.primaryActionText}>Retry Location</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.secondaryActionButton, {borderColor: colors.secondary}]}
            onPress={() => navigation.navigate('Pokedex' as never)}>
            <Icon name="library" size={18} color={colors.secondary} />
            <Text style={[styles.secondaryActionText, {color: colors.secondary}]}>
              Browse Pokédex
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.ghostButton}
            onPress={() => {
              Alert.alert(
                'Use Demo Location',
                'Continue with a mock location in San Francisco for testing?',
                [
                  {text: 'Cancel', style: 'cancel'},
                  {text: 'Use Demo', onPress: () => dispatch(refreshLocation())},
                ],
              );
            }}>
            <Text style={[styles.ghostButtonText, {color: colors.muted}]}>
              Use Demo Location
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {mapsEnabled ? (
        <MapView
          provider={PROVIDER_GOOGLE}
          style={StyleSheet.absoluteFill}
          customMapStyle={isDark ? darkMapStyle : undefined}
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
            strokeWidth={3}
            fillColor={`${colors.primary}25`}
          />
          {encounters.map(encounter => (
            <Marker
              key={encounter.id}
              coordinate={{
                latitude:
                  location.latitude + (Math.random() * 0.002 - 0.001),
                longitude:
                  location.longitude + (Math.random() * 0.002 - 0.001),
              }}
              title={encounter.pokemon.name}
              description={`${Math.round(encounter.distanceMeters)}m away • ${biome}`}
              onPress={async () => {
                await dispatch(loadPokemonDetail(encounter.pokemon.id));
                navigation.navigate('PokemonDetail' as never);
              }}>
              <View style={[styles.markerContainer, {backgroundColor: colors.primary}]}>
                <Icon name="star" size={20} color="#fff" />
              </View>
            </Marker>
          ))}
        </MapView>
      ) : (
        <View
          style={[
            styles.mapPlaceholder,
            {backgroundColor: `${colors.primary}08`},
          ]}>
          <View style={[styles.placeholderIconCircle, {backgroundColor: `${colors.primary}20`}]}>
            <Icon name="map" size={48} color={colors.primary} />
          </View>
          <Text style={[styles.placeholderTitle, {color: colors.text}]}>
            Maps Unavailable
          </Text>
          <Text style={[styles.placeholderText, {color: colors.muted}]}>
            Add GOOGLE_MAPS_API_KEY to AndroidManifest.xml to enable the interactive hunt map.
          </Text>
        </View>
      )}

      {/* Top Info Bar */}
      <View style={[styles.topBar, {backgroundColor: colors.card}]}>
        <View style={styles.biomeTag}>
          <View style={[styles.biomeIconContainer, {backgroundColor: `${colors.primary}20`}]}>
            <Icon name={getBiomeIcon(biome)} size={16} color={colors.primary} />
          </View>
          <Text style={[styles.biomeText, {color: colors.text}]}>{biome}</Text>
        </View>
        
        <View style={styles.encounterBadge}>
          <Icon name="location" size={14} color={colors.accent} />
          <Text style={[styles.encounterCount, {color: colors.text}]}>
            {encounters.length}
          </Text>
          <Text style={[styles.encounterLabel, {color: colors.muted}]}>
            nearby
          </Text>
        </View>
      </View>

      {/* Main Action Card */}
      <View style={[styles.overlayCard, {backgroundColor: colors.card}]}>
        <View style={styles.cardHeader}>
          <View style={[styles.compassIcon, {backgroundColor: `${colors.primary}15`}]}>
            <Icon name="locate" size={28} color={colors.primary} />
          </View>
          <View style={styles.cardHeaderText}>
            <Text style={[styles.cardTitle, {color: colors.text}]}>
              Pokémon Hunt
            </Text>
            <Text style={[styles.cardSubtitle, {color: colors.muted}]}>
              Scan your surroundings for wild encounters
            </Text>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <View style={[styles.statCard, {backgroundColor: colors.background}]}>
            <Icon name="navigate-outline" size={20} color={colors.secondary} />
            <Text style={[styles.statValue, {color: colors.text}]}>
              {Math.abs(Math.round(location.latitude * 100) / 100)}°
              {location.latitude >= 0 ? 'N' : 'S'}
            </Text>
            <Text style={[styles.statLabel, {color: colors.muted}]}>
              Latitude
            </Text>
          </View>
          
          <View style={[styles.statCard, {backgroundColor: colors.background}]}>
            <Icon name="navigate-outline" size={20} color={colors.secondary} style={{transform: [{rotate: '90deg'}]}} />
            <Text style={[styles.statValue, {color: colors.text}]}>
              {Math.abs(Math.round(location.longitude * 100) / 100)}°
              {location.longitude >= 0 ? 'E' : 'W'}
            </Text>
            <Text style={[styles.statLabel, {color: colors.muted}]}>
              Longitude
            </Text>
          </View>

          <View style={[styles.statCard, {backgroundColor: colors.background}]}>
            <Icon name="radio-button-on" size={20} color={colors.accent} />
            <Text style={[styles.statValue, {color: colors.text}]}>
              300m
            </Text>
            <Text style={[styles.statLabel, {color: colors.muted}]}>
              Scan Range
            </Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View>
          <TouchableOpacity
            style={[
              styles.scanButton,
              {backgroundColor: colors.primary},
              !mapsEnabled && styles.scanButtonDisabled,
            ]}
            disabled={!mapsEnabled}
            onPress={handleScan}>
            <View style={styles.scanButtonInner}>
              <Icon name="scan-outline" size={24} color="#fff" />
              <Text style={styles.scanButtonText}>
                {mapsEnabled ? 'Scan for Pokémon' : 'Enable Maps to Scan'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[styles.utilityButton, {backgroundColor: colors.background}]}
            onPress={() => dispatch(refreshLocation())}>
            <Icon name="refresh-outline" size={18} color={colors.secondary} />
            <Text style={[styles.utilityButtonText, {color: colors.secondary}]}>
              Refresh
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.utilityButton, {backgroundColor: colors.background}]}
            onPress={() => navigation.navigate('Pokedex' as never)}>
            <Icon name="library" size={18} color={colors.secondary} />
            <Text style={[styles.utilityButtonText, {color: colors.secondary}]}>
              Pokédex
            </Text>
          </TouchableOpacity>
        </View>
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
    padding: 24,
  },
  loadingContainer: {
    alignItems: 'center',
    gap: 16,
  },
  pokeballLoader: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  loadingTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  loadingSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  errorBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    marginTop: 8,
  },
  errorBadgeText: {
    fontSize: 13,
    fontWeight: '600',
  },
  emptyStateContainer: {
    alignItems: 'center',
    maxWidth: 320,
  },
  emptyIconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 12,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 32,
  },
  primaryActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 16,
    width: '100%',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryActionText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 16,
    borderWidth: 2,
    width: '100%',
    marginBottom: 12,
  },
  secondaryActionText: {
    fontSize: 15,
    fontWeight: '700',
  },
  ghostButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  ghostButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  topBar: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  biomeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  biomeIconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  biomeText: {
    fontSize: 15,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  encounterBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  encounterCount: {
    fontSize: 16,
    fontWeight: '800',
  },
  encounterLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  overlayCard: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 24,
    borderRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  compassIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeaderText: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 13,
    fontWeight: '500',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    gap: 4,
  },
  statValue: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 4,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
  scanButton: {
    borderRadius: 16,
    paddingVertical: 18,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  scanButtonDisabled: {
    opacity: 0.6,
  },
  scanButtonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  scanButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '800',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  utilityButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
  },
  utilityButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  markerContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  mapPlaceholder: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingBottom: 200,
  },
  placeholderIconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  placeholderTitle: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 12,
  },
  placeholderText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 280,
  },
});

export default HuntScreen;