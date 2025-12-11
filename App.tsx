/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, {useEffect, useRef} from 'react';
import {StatusBar, StyleSheet, PermissionsAndroid, Platform} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import {Provider} from 'react-redux';
import RootNavigator from '@/navigation/RootNavigator';
import {store} from '@/store';
import {ThemeProvider, useTheme} from '@/theme';
import ErrorBoundary from '@/components/ErrorBoundary';
import {
  configureNotifications,
  scheduleDailyChallenge,
} from '@/services/notifications';
import {useAppSelector} from '@/store';

const AppContent = () => {
  const {isDark, colors} = useTheme();
  const profile = useAppSelector(state => state.auth.profile);
  const lastSynced = useRef<string | null>(null);

  // Request notification permission for Android 13+
  const requestNotificationPermission = async () => {
    if (Platform.OS === 'android' && Platform.Version >= 33) {
      try {
        const granted = await PermissionsAndroid.request(
          'android.permission.POST_NOTIFICATIONS' as any,
        );
        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          console.log('Notification permission granted');
        } else {
          console.log('Notification permission denied');
        }
      } catch (err) {
        console.warn('Error requesting notification permission:', err);
      }
    }
    // SCHEDULE_EXACT_ALARM is automatically granted via AndroidManifest
  };

  useEffect(() => {
    const setupNotifications = async () => {
      try {
        // Request permission first (Android 13+)
        await requestNotificationPermission();
        
        // Then configure notifications
        configureNotifications();
        scheduleDailyChallenge();
      } catch (error) {
        console.warn('Notification setup failed:', error);
      }
    };

    setupNotifications();
  }, []);

  useEffect(() => {
    if (!profile) {
      lastSynced.current = null;
      return;
    }
    const signature = JSON.stringify(profile);
    if (signature === lastSynced.current) {
      return;
    }
    lastSynced.current = signature;
    
    // Safely import and use database
    try {
      const {isFirebaseInitialized} = require('@/services/firebase');
      if (isFirebaseInitialized()) {
        const database = require('@react-native-firebase/database').default;
        database()
          .ref(`users/${profile.uid}`)
          .set(profile)
          .catch((error: any) => {
            console.warn('Failed to sync profile:', error);
          });
      }
    } catch (error) {
      console.warn('Firebase database not available:', error);
    }
  }, [profile]);

  return (
    <>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />
      <RootNavigator />
    </>
  );
};

function App(): React.JSX.Element {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <ThemeProvider>
          <GestureHandlerRootView style={styles.flex}>
            <SafeAreaProvider>
              <AppContent />
            </SafeAreaProvider>
          </GestureHandlerRootView>
        </ThemeProvider>
      </Provider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});

export default App;