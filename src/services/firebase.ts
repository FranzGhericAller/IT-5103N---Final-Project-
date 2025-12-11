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
 *
 * We intentionally do NOT run manual JS-side initialization checks here,
 * to avoid false negatives where native initialization hasn't completed yet.
 */

export default firebase;

