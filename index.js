/**
 * @format
 */

import 'react-native-gesture-handler';
import {AppRegistry} from 'react-native';
// Initialize Firebase early - wrapped in try-catch to prevent app crash
try {
  require('@/services/firebase');
} catch (error) {
  console.warn('Firebase initialization warning:', error);
}
import App from './App';
import {name as appName} from './app.json';

AppRegistry.registerComponent(appName, () => App);
