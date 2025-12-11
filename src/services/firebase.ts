import firebase from '@react-native-firebase/app';

/**
 * Simple Firebase wrapper.
 *
 * React Native Firebase automatically initializes from native config files:
 * - iOS: GoogleService-Info.plist in ios/PokeExplorer/
 * - Android: google-services.json in android/app/
 *
 * As long as those files exist and you rebuilt the app, firebase.app()
 * and the Firebase modules (auth, database, storage, etc.) will work.
 */

export const isFirebaseInitialized = () => {
  return firebase.apps.length > 0;
};

export default firebase;
