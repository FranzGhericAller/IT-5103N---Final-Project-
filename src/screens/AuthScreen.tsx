import React, {useState, useEffect} from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import auth from '@react-native-firebase/auth';
import database from '@react-native-firebase/database';
import {useAppDispatch, useAppSelector} from '@/store';
import {signIn, signUp, hydrateAuth} from '@/store/authSlice';
import {useTheme} from '@/theme';


const AuthScreen = () => {
  const dispatch = useAppDispatch();
  const {colors} = useTheme();
  const {status, error} = useAppSelector(state => state.auth);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');

  // Show alert when error occurs
  useEffect(() => {
    if (error && status === 'error') {
      Alert.alert(
        isSignUp ? 'Account Creation Failed' : 'Sign In Failed',
        error,
        [{text: 'OK', onPress: () => {}}],
      );
    }
  }, [error, status, isSignUp]);

  const toggleMode = () => setIsSignUp(prev => !prev);

  const handleSubmit = () => {
    if (!email || !password) {
      Alert.alert('Missing info', 'Email and password are required.');
      return;
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Invalid email', 'Please enter a valid email address.');
      return;
    }
    
    // Validate password length
    if (password.length < 6) {
      Alert.alert(
        'Password too short',
        'Password must be at least 6 characters long.',
      );
      return;
    }
    
    if (isSignUp && !displayName) {
      Alert.alert('Missing info', 'Display name is required to sign up.');
      return;
    }
    
    if (isSignUp) {
      dispatch(signUp({email, password, displayName}));
    } else {
      dispatch(signIn({email, password}));
    }
  };

  const handleAnonymous = async () => {
  console.log('🎮 Demo mode button pressed');
  try {
    console.log('🎮 Attempting anonymous sign in...');
    await auth().signInAnonymously();
    console.log('🎮 Anonymous sign in completed - calling hydrateAuth');
    
    // 🔥 ADD THIS LINE - Dispatch hydrateAuth to update Redux store
    dispatch(hydrateAuth());
    
  } catch (err: any) {
    console.error('🎮 Demo mode ERROR:', err);
    const errorMsg = err?.message || 'Unknown error';
    Alert.alert('Unable to start demo session', errorMsg);
  }
};

  return (
    <KeyboardAvoidingView
      style={[styles.container, {backgroundColor: colors.background}]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.header}>
        <View style={[styles.badge, {backgroundColor: `${colors.primary}15`}]}>
          <Icon name="shield-outline" size={18} color={colors.primary} />
          <Text style={[styles.badgeText, {color: colors.primary}]}>
            Trainer Access
          </Text>
        </View>
        <Text style={[styles.title, {color: colors.text}]}>PokeExplorer</Text>
        <Text style={[styles.subtitle, {color: colors.muted}]}>
          Sign in to sync hunts, captures, and your Pokédex.
        </Text>
      </View>

      <View style={[styles.card, {backgroundColor: colors.card, borderColor: colors.border}]}>
        {isSignUp && (
          <TextInput
            placeholder="Display name"
            placeholderTextColor={colors.muted}
            style={[
              styles.input,
              {borderColor: colors.border, color: colors.text},
            ]}
            value={displayName}
            onChangeText={setDisplayName}
          />
        )}
        <TextInput
          placeholder="Email"
          placeholderTextColor={colors.muted}
          style={[
            styles.input,
            {borderColor: colors.border, color: colors.text},
          ]}
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          placeholder="Password"
          placeholderTextColor={colors.muted}
          style={[
            styles.input,
            {borderColor: colors.border, color: colors.text},
          ]}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />
        {error ? (
          <Text style={[styles.error, {color: colors.danger}]}>
            {error}
            {error.includes('Firebase not initialized') && (
              <Text style={styles.errorLink}>
                {'\n\nSee QUICK_SETUP.md for setup instructions.'}
              </Text>
            )}
          </Text>
        ) : null}
        <TouchableOpacity
          style={[styles.primaryButton, {backgroundColor: colors.primary}]}
          onPress={handleSubmit}
          disabled={status === 'loading'}>
          {status === 'loading' ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.primaryText}>
              {isSignUp ? 'Create account' : 'Log in'}
            </Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity style={styles.secondaryButton} onPress={toggleMode}>
          <Text style={[styles.secondaryText, {color: colors.secondary}]}>
            {isSignUp
              ? 'Already have an account? Sign in'
              : "New here? Let's sign up"}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.ghostButton} onPress={handleAnonymous}>
          <Icon name="planet-outline" size={16} color={colors.muted} />
          <Text style={[styles.ghostText, {color: colors.muted}]}>
            Try demo mode
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: 16,
    marginTop: 8,
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 10,
  },
  badgeText: {
    fontWeight: '700',
    fontSize: 13,
  },
  card: {
    padding: 22,
    borderRadius: 18,
    borderWidth: 1,
    elevation: 3,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  primaryButton: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  secondaryButton: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  secondaryText: {
    fontWeight: '700',
    fontSize: 14,
  },
  ghostButton: {
    marginTop: 6,
    alignItems: 'center',
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  ghostText: {
    fontWeight: '600',
  },
  error: {
    color: '#E53E3E',
    marginBottom: 8,
    textAlign: 'center',
    fontSize: 14,
    padding: 8,
  },
  errorLink: {
    color: '#2A75BB',
    fontWeight: '600',
  },
});

export default AuthScreen;
