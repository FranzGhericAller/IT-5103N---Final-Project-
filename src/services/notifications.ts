import {Platform} from 'react-native';
import {HuntEncounter} from '@/types';

// Lazy-load push notifications only on Android to avoid iOS NativeEventEmitter issues
let PushNotification: any = null;
if (Platform.OS === 'android') {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    PushNotification = require('react-native-push-notification');
  } catch (error) {
    console.warn('Failed to load react-native-push-notification:', error);
  }
}

export const configureNotifications = () => {
  // Only configure on Android; iOS support for this library requires extra setup
  if (Platform.OS !== 'android' || !PushNotification) {
    return;
  }

  try {
    PushNotification.configure({
      onRegister: () => undefined,
      onNotification: () => undefined,
      permissions: {
        alert: true,
        badge: true,
        sound: true,
      },
      popInitialNotification: true,
      requestPermissions: false, // handled manually if needed
    });

    PushNotification.createChannel(
      {
        channelId: 'encounters',
        channelName: 'Nearby Pokémon',
      },
      () => undefined,
    );
  } catch (error) {
    console.warn('Push notification configuration failed:', error);
  }
};

export const notifyEncounter = (encounter: HuntEncounter) => {
  if (Platform.OS !== 'android' || !PushNotification) {
    return;
  }

  try {
    PushNotification.localNotification({
      channelId: 'encounters',
      title: `A wild ${encounter.pokemon.name} appeared!`,
      message: `You're ${Math.round(encounter.distanceMeters)}m away.`,
    });
  } catch (error) {
    console.warn('Failed to send notification:', error);
  }
};

export const scheduleDailyChallenge = () => {
  if (Platform.OS !== 'android' || !PushNotification) {
    return;
  }

  try {
    PushNotification.localNotificationSchedule({
      channelId: 'encounters',
      title: 'Daily challenge ready',
      message: "Head outside and find today's featured Pokémon!",
      date: new Date(Date.now() + 1000 * 60 * 60 * 24),
      repeatType: 'day',
    });
  } catch (error) {
    console.warn('Failed to schedule daily challenge:', error);
  }
};
