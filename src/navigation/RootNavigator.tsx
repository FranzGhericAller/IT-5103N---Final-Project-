import React, {useEffect} from 'react';
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import auth from '@react-native-firebase/auth'; // ADD THIS IMPORT
import {useTheme} from '@/theme';
import {useAppDispatch, useAppSelector} from '@/store';
import {hydrateAuth} from '@/store/authSlice';
import AuthScreen from '@/screens/AuthScreen';
import PokedexScreen from '@/screens/PokedexScreen';
import PokemonDetailScreen from '@/screens/PokemonDetailScreen';
import HuntScreen from '@/screens/HuntScreen';
import CaptureScreen from '@/screens/CaptureScreen';
import CommunityScreen from '@/screens/CommunityScreen';
import ProfileScreen from '@/screens/ProfileScreen';
import GalleryScreen from '@/screens/GalleryScreen';
import VRHabitatScreen from '@/screens/VRHabitatScreen';

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  PokemonDetail: undefined;
  Gallery: undefined;
  VRHabitat: {pokemonName: string};
};

const RootStack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator();

const MainTabs = () => {
  const {colors} = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({route}) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarStyle: {
          backgroundColor: colors.card,
        },
        tabBarIcon: ({color, size}) => {
          const icons: Record<string, string> = {
            Pokedex: 'library', // Pokédex is like a library of Pokémon
            Hunt: 'locate', // Better for hunting/finding Pokémon
            Capture: 'camera-outline', // Camera for capturing
            Community: 'people-outline', // Community feed
            Profile: 'person-outline', // User profile
          };
          return (
            <Icon
              name={icons[route.name] ?? 'ellipse'}
              size={size}
              color={color}
            />
          );
        },
      })}>
      <Tab.Screen name="Pokedex" component={PokedexScreen} />
      <Tab.Screen name="Hunt" component={HuntScreen} />
      <Tab.Screen name="Capture" component={CaptureScreen} />
      <Tab.Screen name="Community" component={CommunityScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

const RootNavigator = () => {
  const dispatch = useAppDispatch();
  const {profile, status, error} = useAppSelector(state => state.auth);
  const {isDark, colors} = useTheme();

  useEffect(() => {
    dispatch(hydrateAuth());
  }, [dispatch]);

  // DEBUG: Log auth state changes
  useEffect(() => {
    console.log('🔐 [DEBUG] Redux auth state updated:', {
      hasProfile: !!profile,
      profile: profile,
      status,
      error
    });
  }, [profile, status, error]);

  // Add this useEffect to listen to Firebase directly
  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged((firebaseUser) => {
      console.log('🔥 [DEBUG] Firebase auth changed:', {
        hasFirebaseUser: !!firebaseUser,
        firebaseUid: firebaseUser?.uid,
        isAnonymous: firebaseUser?.isAnonymous
      });
    });
    return unsubscribe;
  }, []);

  // Additional debug - log what screen should be shown
  console.log('🔐 Navigator render - showing:', !profile ? 'Auth' : 'Main');

  const navTheme = {
    ...(isDark ? DarkTheme : DefaultTheme),
    colors: {
      ...(isDark ? DarkTheme.colors : DefaultTheme.colors),
      background: colors.background,
      card: colors.card,
      primary: colors.primary,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <NavigationContainer theme={navTheme}>
      <RootStack.Navigator screenOptions={{headerShown: false}}>
        {!profile ? (
          <RootStack.Screen name="Auth" component={AuthScreen} />
        ) : (
          <RootStack.Screen name="Main" component={MainTabs} />
        )}
        <RootStack.Screen
          name="PokemonDetail"
          component={PokemonDetailScreen}
        />
        <RootStack.Screen name="Gallery" component={GalleryScreen} />
        <RootStack.Screen name="VRHabitat" component={VRHabitatScreen} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
};

export default RootNavigator;