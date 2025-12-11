import React, {useEffect, useRef, useState} from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Image,
  Alert,
} from 'react-native';
import {Camera, useCameraDevice} from 'react-native-vision-camera';
import type {Camera as CameraType} from 'react-native-vision-camera';
import {useAppDispatch, useAppSelector} from '@/store';
import {saveCapture} from '@/store/captureSlice';
import {addCapture} from '@/store/authSlice';
import {useTheme} from '@/theme';
import {refreshLocation} from '@/store/huntSlice';

const CaptureScreen = () => {
  const cameraRef = useRef<CameraType>(null);
  const device = useCameraDevice('back');
  const dispatch = useAppDispatch();
  const {colors} = useTheme();
  const {encounters, location} = useAppSelector(state => state.hunt);
  const [permission, setPermission] = useState<
    'authorized' | 'denied' | 'not-determined'
  >('not-determined');
  const [isSaving, setIsSaving] = useState(false);
  const targetPokemon = encounters[0]?.pokemon;

  useEffect(() => {
    Camera.requestCameraPermission().then(result => {
      if (result === 'granted') {
        setPermission('authorized');
      } else if (result === 'denied') {
        setPermission('denied');
      } else {
        setPermission('not-determined');
      }
    });
    dispatch(refreshLocation());
  }, [dispatch]);

  const handleCapture = async () => {
    if (permission !== 'authorized') {
      Alert.alert('Camera blocked', 'Please enable camera access in settings.');
      return;
    }
    try {
      setIsSaving(true);
      const photo = await cameraRef.current?.takePhoto({
        flash: 'off',
      });
      if (!photo || !targetPokemon) {
        return;
      }
      const record = await dispatch(
        saveCapture({
          pokemon: targetPokemon,
          photoUri: `file://${photo.path}`,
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

  if (permission === 'denied') {
    return (
      <View style={[styles.center, {backgroundColor: colors.background}]}>
        <Text style={{color: colors.text}}>
          Enable camera access to capture Pokémon.
        </Text>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={[styles.center, {backgroundColor: colors.background}]}>
        <Text style={{color: colors.text}}>Camera not available</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={permission === 'authorized'}
        photo
      />
      {targetPokemon ? (
        <View style={styles.overlay}>
          <Image source={{uri: targetPokemon.sprite}} style={styles.pokemon} />
          <Text style={[styles.overlayText, {color: colors.card}]}>
            Align and tap capture
          </Text>
        </View>
      ) : (
        <View style={styles.overlay}>
          <Text style={[styles.overlayText, {color: colors.card}]}>
            Start a hunt to select a target Pokémon.
          </Text>
        </View>
      )}
      <TouchableOpacity
        style={[styles.captureButton, {borderColor: colors.card}]}
        onPress={handleCapture}
        disabled={isSaving || !targetPokemon}>
        <View
          style={[styles.captureInner, {backgroundColor: colors.primary}]}
        />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlay: {
    position: 'absolute',
    top: 80,
    alignSelf: 'center',
    alignItems: 'center',
  },
  pokemon: {
    width: 180,
    height: 180,
    resizeMode: 'contain',
  },
  overlayText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '600',
  },
  captureButton: {
    position: 'absolute',
    bottom: 40,
    alignSelf: 'center',
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  captureInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
});

export default CaptureScreen;
