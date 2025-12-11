import React from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Switch,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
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

  const getTrainerLevel = () => {
    const encounters = profile.stats.totalEncounters;
    if (encounters < 10) return {level: 1, title: 'Rookie Trainer'};
    if (encounters < 25) return {level: 2, title: 'Rising Trainer'};
    if (encounters < 50) return {level: 3, title: 'Skilled Trainer'};
    if (encounters < 100) return {level: 4, title: 'Expert Trainer'};
    return {level: 5, title: 'Master Trainer'};
  };

  const trainerInfo = getTrainerLevel();

  return (
    <ScrollView 
      style={[styles.container, {backgroundColor: colors.background}]}
      showsVerticalScrollIndicator={false}>
      
      {/* Header Card */}
      <View style={[styles.headerCard, {backgroundColor: colors.card}]}>
        <View style={styles.headerContent}>
          <View style={[styles.avatarCircle, {backgroundColor: `${colors.primary}20`}]}>
            <Icon name="person-outline" size={40} color={colors.primary} />
          </View>
          
          <View style={styles.headerText}>
            <Text style={[styles.trainerName, {color: colors.text}]}>
              {profile.displayName ?? 'Trainer'}
            </Text>
            <View style={styles.levelBadge}>
              <Icon name="shield-checkmark-outline" size={14} color={colors.accent} />
              <Text style={[styles.levelText, {color: colors.accent}]}>
                Level {trainerInfo.level} • {trainerInfo.title}
              </Text>
            </View>
            <Text style={[styles.emailText, {color: colors.muted}]}>
              {profile.email}
            </Text>
          </View>
        </View>
      </View>

      {/* Stats Card */}
      <View style={[styles.statsCard, {backgroundColor: colors.card}]}>
        <View style={styles.sectionHeader}>
          <Icon name="stats-chart-outline" size={20} color={colors.primary} />
          <Text style={[styles.sectionTitle, {color: colors.text}]}>
            Trainer Statistics
          </Text>
        </View>

        <View style={styles.statsGrid}>
          <View style={[styles.statBox, {backgroundColor: colors.background}]}>
            <View style={[styles.statIconCircle, {backgroundColor: `${colors.primary}15`}]}>
              <Icon name="eye-outline" size={24} color={colors.primary} />
            </View>
            <Text style={[styles.statNumber, {color: colors.text}]}>
              {profile.stats.totalEncounters}
            </Text>
            <Text style={[styles.statLabel, {color: colors.muted}]}>
              Encounters
            </Text>
          </View>

          <View style={[styles.statBox, {backgroundColor: colors.background}]}>
            <View style={[styles.statIconCircle, {backgroundColor: `${colors.secondary}15`}]}>
              <Icon name="trophy-outline" size={24} color={colors.secondary} />
            </View>
            <Text style={[styles.statNumber, {color: colors.text}]}>
              {profile.stats.totalCaptures}
            </Text>
            <Text style={[styles.statLabel, {color: colors.muted}]}>
              Captures
            </Text>
          </View>

          <View style={[styles.statBox, {backgroundColor: colors.background}]}>
            <View style={[styles.statIconCircle, {backgroundColor: `${colors.accent}15`}]}>
              <Icon name="library-outline" size={24} color={colors.accent} />
            </View>
            <Text style={[styles.statNumber, {color: colors.text}]}>
              {profile.discoveredPokemon.length}
            </Text>
            <Text style={[styles.statLabel, {color: colors.muted}]}>
              Discovered
            </Text>
          </View>
        </View>

        {/* Progress Indicators */}
        <View style={styles.progressSection}>
          <View style={styles.progressItem}>
            <View style={styles.progressHeader}>
              <Text style={[styles.progressLabel, {color: colors.muted}]}>
                Pokédex Completion
              </Text>
              <Text style={[styles.progressPercentage, {color: colors.primary}]}>
                {Math.round((profile.discoveredPokemon.length / 151) * 100)}%
              </Text>
            </View>
            <View style={[styles.progressBar, {backgroundColor: `${colors.primary}20`}]}>
              <View 
                style={[
                  styles.progressFill, 
                  {
                    backgroundColor: colors.primary,
                    width: `${Math.min((profile.discoveredPokemon.length / 151) * 100, 100)}%`
                  }
                ]} 
              />
            </View>
          </View>

          <View style={styles.progressItem}>
            <View style={styles.progressHeader}>
              <Text style={[styles.progressLabel, {color: colors.muted}]}>
                Capture Rate
              </Text>
              <Text style={[styles.progressPercentage, {color: colors.secondary}]}>
                {profile.stats.totalEncounters > 0 
                  ? Math.round((profile.stats.totalCaptures / profile.stats.totalEncounters) * 100)
                  : 0}%
              </Text>
            </View>
            <View style={[styles.progressBar, {backgroundColor: `${colors.secondary}20`}]}>
              <View 
                style={[
                  styles.progressFill, 
                  {
                    backgroundColor: colors.secondary,
                    width: `${profile.stats.totalEncounters > 0 
                      ? Math.min((profile.stats.totalCaptures / profile.stats.totalEncounters) * 100, 100)
                      : 0}%`
                  }
                ]} 
              />
            </View>
          </View>
        </View>
      </View>

      {/* Settings Card */}
      <View style={[styles.settingsCard, {backgroundColor: colors.card}]}>
        <View style={styles.sectionHeader}>
          <Icon name="settings-outline" size={20} color={colors.primary} />
          <Text style={[styles.sectionTitle, {color: colors.text}]}>
            Preferences
          </Text>
        </View>

        <View style={[styles.settingItem, {borderBottomColor: colors.border}]}>
          <View style={styles.settingLeft}>
            <View style={[styles.settingIconCircle, {backgroundColor: `${colors.primary}15`}]}>
              <Icon name="notifications-outline" size={18} color={colors.primary} />
            </View>
            <View style={styles.settingText}>
              <Text style={[styles.settingLabel, {color: colors.text}]}>
                Notifications
              </Text>
              <Text style={[styles.settingDescription, {color: colors.muted}]}>
                Get alerts for nearby Pokémon
              </Text>
            </View>
          </View>
          <Switch
            value={profile.settings.notificationsEnabled}
            onValueChange={() => handleToggle('notificationsEnabled')}
            trackColor={{false: colors.border, true: colors.primary}}
            thumbColor="#fff"
          />
        </View>

        <View style={[styles.settingItem, {borderBottomColor: colors.border}]}>
          <View style={styles.settingLeft}>
            <View style={[styles.settingIconCircle, {backgroundColor: `${colors.secondary}15`}]}>
              <Icon name="mic-outline" size={18} color={colors.secondary} />
            </View>
            <View style={styles.settingText}>
              <Text style={[styles.settingLabel, {color: colors.text}]}>
                Voice Search
              </Text>
              <Text style={[styles.settingDescription, {color: colors.muted}]}>
                Enable voice search hints
              </Text>
            </View>
          </View>
          <Switch
            value={profile.settings.voiceSearch}
            onValueChange={() => handleToggle('voiceSearch')}
            trackColor={{false: colors.border, true: colors.primary}}
            thumbColor="#fff"
          />
        </View>

        <View style={[styles.settingItem, {borderBottomWidth: 0}]}>
          <View style={styles.settingLeft}>
            <View style={[styles.settingIconCircle, {backgroundColor: `${colors.accent}15`}]}>
              <Icon name="cloud-offline" size={18} color={colors.accent} />
            </View>
            <View style={styles.settingText}>
              <Text style={[styles.settingLabel, {color: colors.text}]}>
                Offline Mode
              </Text>
              <Text style={[styles.settingDescription, {color: colors.muted}]}>
                Use cached data when offline
              </Text>
            </View>
          </View>
          <Switch
            value={profile.settings.offlineMode}
            onValueChange={() => handleToggle('offlineMode')}
            trackColor={{false: colors.border, true: colors.primary}}
            thumbColor="#fff"
          />
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={[styles.primaryActionButton, {backgroundColor: colors.primary}]}
          onPress={() => navigation.navigate('Gallery' as never)}>
          <Icon name="images-outline" size={20} color="#fff" />
          <Text style={styles.primaryActionText}>View Gallery</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.secondaryActionButton, {backgroundColor: colors.secondary}]}
          onPress={() =>
            Alert.alert(
              'Daily Challenge',
              'Find a fire-type Pokémon near notable landmarks today! Complete this challenge to earn bonus XP.',
            )
          }>
          <Icon name="trophy-outline" size={20} color="#fff" />
          <Text style={styles.secondaryActionText}>Daily Challenge</Text>
        </TouchableOpacity>
      </View>

      {/* Sign Out */}
      <TouchableOpacity
        style={[styles.signOutButton, {borderColor: colors.danger}]}
        onPress={() => {
          Alert.alert(
            'Sign Out',
            'Are you sure you want to sign out?',
            [
              {text: 'Cancel', style: 'cancel'},
              {
                text: 'Sign Out',
                style: 'destructive',
                onPress: () => dispatch(signOut()),
              },
            ]
          );
        }}>
        <Icon name="log-out-outline" size={20} color={colors.danger} />
        <Text style={[styles.signOutText, {color: colors.danger}]}>
          Sign Out
        </Text>
      </TouchableOpacity>

      <View style={styles.bottomSpacer} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerCard: {
    marginTop: 20,
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  avatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    flex: 1,
  },
  trainerName: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 6,
  },
  levelBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 6,
  },
  levelText: {
    fontSize: 13,
    fontWeight: '700',
  },
  emailText: {
    fontSize: 14,
    fontWeight: '500',
  },
  statsCard: {
    marginTop: 16,
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 8,
    borderRadius: 16,
    gap: 8,
  },
  statIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  progressSection: {
    gap: 16,
  },
  progressItem: {
    gap: 8,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  progressPercentage: {
    fontSize: 14,
    fontWeight: '800',
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  settingsCard: {
    marginTop: 16,
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  settingIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingText: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 12,
    fontWeight: '500',
  },
  actionsContainer: {
    marginTop: 16,
    marginHorizontal: 20,
    gap: 12,
  },
  primaryActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  primaryActionText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
  secondaryActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  secondaryActionText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 16,
    marginHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 16,
    borderWidth: 2,
  },
  signOutText: {
    fontSize: 15,
    fontWeight: '700',
  },
  bottomSpacer: {
    height: 24,
  },
});

export default ProfileScreen;