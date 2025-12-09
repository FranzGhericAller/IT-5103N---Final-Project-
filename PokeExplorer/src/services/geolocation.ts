import Geolocation from '@react-native-community/geolocation';
import {PermissionsAndroid, Platform} from 'react-native';
import {check, PERMISSIONS, request, RESULTS} from 'react-native-permissions';

type GeoPosition = {
  coords: {
    latitude: number;
    longitude: number;
    accuracy: number;
    altitude: number | null;
    altitudeAccuracy: number | null;
    heading: number | null;
    speed: number | null;
  };
  timestamp: number;
};

type GeoError = {
  code: number;
  message: string;
  PERMISSION_DENIED?: number;
  POSITION_UNAVAILABLE?: number;
  TIMEOUT?: number;
};

type WatchCallback = (position: GeoPosition) => void;

export const requestLocationPermission = async (): Promise<boolean> => {
  if (Platform.OS === 'ios') {
    const res = await request(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE);
    return res === RESULTS.GRANTED;
  }

  const granted = await PermissionsAndroid.request(
    PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    {
      title: 'Location Permission',
      message: 'PokeExplorer needs your location for AR hunts.',
      buttonNeutral: 'Ask Me Later',
      buttonNegative: 'Cancel',
      buttonPositive: 'OK',
    },
  );
  return granted === PermissionsAndroid.RESULTS.GRANTED;
};

export const ensureLocationPermission = async (): Promise<boolean> => {
  let status: string | boolean;
  
  if (Platform.OS === 'ios') {
    status = await check(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE);
  } else {
    status = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    );
  }

  if (
    status === RESULTS.GRANTED ||
    status === true ||
    status === PermissionsAndroid.RESULTS.GRANTED
  ) {
    console.log('📍 Location permission already granted');
    return true;
  }

  console.log('📍 Requesting location permission...');
  return await requestLocationPermission();
};

export const getCurrentLocation = async (): Promise<GeoPosition> => {
  try {
    // Check and request permission
    const hasPermission = await ensureLocationPermission();
    
    if (!hasPermission) {
      throw new Error('Location permission denied by user');
    }

    console.log('📍 Getting current location...');
    
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        (position) => {
          console.log('📍 Location fetched successfully:', {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            accuracy: position.coords.accuracy,
          });
          resolve(position);
        },
        (error) => {
          console.error('📍 Geolocation error:', error);
          // Handle specific error codes
          let errorMessage = 'Failed to get location';
          if (error.code === 1) errorMessage = 'Location permission denied';
          else if (error.code === 2) errorMessage = 'Location unavailable';
          else if (error.code === 3) errorMessage = 'Location request timeout';
          
          reject(new Error(`${errorMessage}: ${error.message}`));
        },
        {
          enableHighAccuracy: true,
          timeout: 15000,
          maximumAge: 10000,
          // Remove forceRequestLocation - not supported in community package
        }
      );
    });
  } catch (error: any) {
    console.error('📍 getCurrentLocation error:', error);
    // Fall back to mock location for now
    console.log('📍 Falling back to mock location');
    return getMockLocation();
  }
};

export const watchLocation = (
  onSuccess: WatchCallback,
  onError: (error: GeoError) => void,
) => {
  return Geolocation.watchPosition(
    onSuccess,
    onError,
    {
      distanceFilter: 30,
      enableHighAccuracy: true,
      // Remove interval/fastestInterval - not needed or use different syntax
    }
  );
};

// Fallback function for testing/demo mode
export const getMockLocation = (): GeoPosition => {
  console.log('📍 Using mock location for demo');
  return {
    coords: {
      latitude: 37.7749, // San Francisco
      longitude: -122.4194,
      accuracy: 50,
      altitude: null,
      altitudeAccuracy: null,
      heading: null,
      speed: null,
    },
    timestamp: Date.now(),
  };
};

// Direct mock location for immediate testing
export const getMockLocationDirect = (): GeoPosition => {
  return getMockLocation();
};