import React from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Switch,
} from 'react-native';
import {useAppDispatch, useAppSelector} from '@/store';
import {signOut, updateSettings} from '@/store/authSlice';
import {useTheme} from '@/theme';
import {useNavigation} from '@react-navigation/native';
import database from '@react-native-firebase/database';
import {isFirebaseInitialized} from '@/services/firebase';

const ProfileScreen = () => {
  const {profile} = useAppSelector(state => state.auth);
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const {colors} = useTheme();

  if (!profile) {
    return null;
  }

  const handleToggle = (key: keyof typeof profile.settings) => {
    const updated = {...profile.settings, [key]: !profile.settings[key]};
    dispatch(updateSettings(updated));
    if (isFirebaseInitialized()) {
    database()
      .ref(`users/${profile.uid}/settings`)
      .set(updated)
        .catch((error) => {
          console.warn('Failed to sync settings:', error);
        });
    }
  };

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      <View style={[styles.card, {backgroundColor: colors.card}]}>
        <Text style={[styles.name, {color: colors.text}]}>
          {profile.displayName ?? 'Trainer'}
        </Text>
        <Text style={{color: colors.muted}}>{profile.email}</Text>
        <View style={styles.statsRow}>
          <View style={styles.stat}>
            <Text style={[styles.statValue, {color: colors.text}]}>
              {profile.stats.totalEncounters}
            </Text>
            <Text style={{color: colors.muted}}>Encounters</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statValue, {color: colors.text}]}>
              {profile.stats.totalCaptures}
            </Text>
            <Text style={{color: colors.muted}}>Captures</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[styles.statValue, {color: colors.text}]}>
              {profile.discoveredPokemon.length}
            </Text>
            <Text style={{color: colors.muted}}>Discovered</Text>
          </View>
        </View>
        <View style={styles.toggleRow}>
          <Text style={{color: colors.text}}>Notifications</Text>
          <Switch
            value={profile.settings.notificationsEnabled}
            onValueChange={() => handleToggle('notificationsEnabled')}
          />
        </View>
        <View style={styles.toggleRow}>
          <Text style={{color: colors.text}}>Voice search hints</Text>
          <Switch
            value={profile.settings.voiceSearch}
            onValueChange={() => handleToggle('voiceSearch')}
          />
        </View>
        <View style={styles.toggleRow}>
          <Text style={{color: colors.text}}>Offline mode</Text>
          <Switch
            value={profile.settings.offlineMode}
            onValueChange={() => handleToggle('offlineMode')}
          />
        </View>
      </View>
      <TouchableOpacity
        style={[styles.actionButton, {backgroundColor: colors.primary}]}
        onPress={() => navigation.navigate('Gallery' as never)}>
        <Text style={styles.actionText}>Open gallery</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.actionButton, {backgroundColor: colors.secondary}]}
        onPress={() =>
          Alert.alert(
            'Daily challenge',
            'Find a fire-type Pokémon near notable landmarks today!',
          )
        }>
        <Text style={styles.actionText}>Daily challenge</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.signOut}
        onPress={() => {
          dispatch(signOut());
        }}>
        <Text style={{color: colors.danger}}>Sign out</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  card: {
    borderRadius: 16,
    padding: 20,
    elevation: 3,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  stat: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: '600',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    alignItems: 'center',
  },
  actionButton: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  actionText: {
    color: '#fff',
    fontWeight: '600',
  },
  signOut: {
    alignItems: 'center',
    padding: 12,
    marginTop: 12,
  },
});

export default ProfileScreen;

