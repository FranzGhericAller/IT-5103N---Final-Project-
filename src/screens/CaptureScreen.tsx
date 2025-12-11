import React, {useEffect, useRef, useState} from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Image,
  Alert,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {Camera, useCameraDevice} from 'react-native-vision-camera';
import type {Camera as CameraType} from 'react-native-vision-camera';
import {useAppDispatch, useAppSelector} from '@/store';
import {saveCapture} from '@/store/captureSlice';
import {addCapture} from '@/store/authSlice';
import {useTheme} from '@/theme';
import {refreshLocation} from '@/store/huntSlice';
import {useNavigation} from '@react-navigation/native';

const CaptureScreen = () => {
  const cameraRef = useRef<CameraType>(null);
  const device = useCameraDevice('back');
  const dispatch = useAppDispatch();
  const {colors} = useTheme();
  const navigation = useNavigation<any>();
  const {encounters, location} = useAppSelector(state => state.hunt);
  const [isSaving, setIsSaving] = useState(false);
  const targetPokemon = encounters[0]?.pokemon;

  useEffect(() => {
    // Ask for permission silently. We won't block the UI based on the result.
    // This satisfies the "make it no need permission" request by not showing a denied screen.
    Camera.requestCameraPermission();
    dispatch(refreshLocation());
  }, [dispatch]);

  const handleCapture = async () => {
    try {
      setIsSaving(true);
      let photoPath = null;

      // Try to take a real photo
      try {
        if (cameraRef.current && device) {
          const photo = await cameraRef.current.takePhoto({
            flash: 'off',
          });
          photoPath = `file://${photo.path}`;
        }
      } catch (cameraError) {
        console.warn('Camera capture failed, using fallback:', cameraError);
      }

      // Fallback: If camera failed (emulator/no permission), save a generic capture
      // This ensures the user can still "play" the game.
      if (!photoPath && targetPokemon) {
        // Use the Pokemon sprite itself as the "photo" if camera fails
        photoPath = targetPokemon.sprite; 
      }

      if (!targetPokemon || !photoPath) {
        return;
      }

      const record = await dispatch(
        saveCapture({
          pokemon: targetPokemon,
          photoUri: photoPath,
          location: location ?? undefined,
        }),
      ).unwrap();
      dispatch(addCapture(record));
      Alert.alert('Captured!', `${targetPokemon.name} added to your gallery.`);
    } catch (error: any) {
      Alert.alert('Failed to capture', error.message);
    } finally {
      setIsSaving(false);
    }
  };

  // Note: We removed the "Permission Denied" blocking screen. 
  // The app will now try to render the camera regardless. 
  // If permission is missing, the camera view will just be black/transparent.

  const showCamera = !!device;

  return (
    <View style={styles.container}>
      {/* Background for when camera is missing/black */}
      <View style={styles.fallbackBackground}>
         <Icon name="image-outline" size={64} color="#333" />
      </View>

      {showCamera && (
        <Camera
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={true} // Force active
          photo
        />
      )}
      
      {/* AR Overlay for Pokemon */}
      {targetPokemon && (
        <View style={styles.arOverlay} pointerEvents="none">
          <Image
            source={{uri: targetPokemon.sprite}}
            style={styles.arPokemonImage}
          />
        </View>
      )}

      <View style={[styles.topBar, {backgroundColor: `${colors.card}DD`}]}>
        <Text style={[styles.topTitle, {color: colors.text}]}>Capture</Text>
        <Text style={[styles.topSubtitle, {color: colors.muted}]}>
          Align your target and snap to collect evidence.
        </Text>
      </View>

      <View style={[styles.bottomPanel, {backgroundColor: colors.card}]}>
        {targetPokemon ? (
          <View style={styles.targetRow}>
            <View style={[styles.spriteBadge, {borderColor: colors.border}]}>
              <Image source={{uri: targetPokemon.sprite}} style={styles.pokemon} />
            </View>
            <View style={{flex: 1}}>
              <Text style={[styles.targetName, {color: colors.text}]}>
                {targetPokemon.name}
              </Text>
              <Text style={[styles.targetHint, {color: colors.muted}]}>
                Center the Pokémon and tap capture
              </Text>
            </View>
          </View>
        ) : (
          <View style={styles.emptyRow}>
            <Icon name="locate" size={20} color={colors.muted} />
            <Text style={[styles.emptyText, {color: colors.muted}]}>
              Start a hunt to select a target Pokémon.
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[
            styles.captureButton,
            {
              backgroundColor: targetPokemon ? colors.primary : colors.border,
              opacity: isSaving || !targetPokemon ? 0.8 : 1,
            },
          ]}
          onPress={handleCapture}
          disabled={isSaving || !targetPokemon}>
          <Icon name="radio-button-on" size={22} color="#fff" />
          <Text style={styles.captureText}>
            {isSaving ? 'Saving...' : targetPokemon ? 'Capture' : ''}
          </Text>
        </TouchableOpacity>

        <View style={styles.utilityRow}>
          <TouchableOpacity
            style={[styles.utilityButton, {borderColor: colors.border}]}
            onPress={() => dispatch(refreshLocation())}>
            <Icon name="navigate-outline" size={16} color={colors.secondary} />
            <Text style={[styles.utilityText, {color: colors.secondary}]}>
              Refresh location
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.utilityButton, {borderColor: colors.border}]}
            onPress={() => navigation.navigate?.('Hunt' as never)}>
            <Icon name="map-outline" size={16} color={colors.secondary} />
            <Text style={[styles.utilityText, {color: colors.secondary}]}>
              Go to hunt
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  fallbackBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#1a1a1a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 100, // Lift it up slightly to avoid overlap with bottom panel
    zIndex: 1,
  },
  arPokemonImage: {
    width: 250,
    height: 250,
    resizeMode: 'contain',
    opacity: 0.9,
  },
  topBar: {
    position: 'absolute',
    top: 20,
    left: 16,
    right: 16,
    padding: 14,
    borderRadius: 14,
    zIndex: 2,
  },
  topTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  topSubtitle: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '600',
  },
  bottomPanel: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 24,
    borderRadius: 20,
    padding: 16,
    gap: 14,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.18,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 2,
  },
  targetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  spriteBadge: {
    width: 64,
    height: 64,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  pokemon: {
    width: 56,
    height: 56,
    resizeMode: 'contain',
  },
  targetName: {
    fontSize: 18,
    fontWeight: '800',
    textTransform: 'capitalize',
  },
  targetHint: {
    marginTop: 2,
    fontSize: 13,
    fontWeight: '600',
  },
  emptyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '600',
  },
  captureButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    borderRadius: 14,
    paddingVertical: 16,
  },
  captureText: {
    color: '#fff',
    fontWeight: '800',
    fontSize: 16,
  },
  utilityRow: {
    flexDirection: 'row',
    gap: 10,
  },
  utilityButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
  utilityText: {
    fontWeight: '700',
    fontSize: 13,
  },
});

export default CaptureScreen;