import { CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { EmptyState } from '../components/EmptyState';
import { useTheme } from '../theme/ThemeContext';

/**
 * Camera screen: capture a storm photo, then hand off to the metadata form.
 * Uses expo-camera's CameraView (SDK 58 API).
 */
export default function CameraScreen() {
  const { colors } = useTheme();
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<'back' | 'front'>('back');
  const [capturing, setCapturing] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  if (!permission) {
    return <View style={[styles.fill, { backgroundColor: colors.background }]} />;
  }

  if (!permission.granted) {
    return (
      <View style={[styles.fill, { backgroundColor: colors.background }]}>
        <EmptyState
          title="Camera permission needed"
          message="Storm Chaser documents storms with your device's camera. Grant camera access to continue."
          actionLabel="Grant permission"
          onAction={() => void requestPermission()}
        />
      </View>
    );
  }

  async function capture() {
    if (!cameraRef.current || capturing) return;
    setCapturing(true);
    try {
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.7 });
      if (photo?.uri) {
        router.replace({
          pathname: '/storm-form',
          params: { photoUri: photo.uri },
        });
      }
    } finally {
      setCapturing(false);
    }
  }

  return (
    <View style={styles.fill}>
      <CameraView ref={cameraRef} style={styles.camera} facing={facing} />
      <View style={styles.controls}>
        <Pressable
          onPress={() =>
            setFacing((current) => (current === 'back' ? 'front' : 'back'))
          }
          style={[styles.sideButton, { backgroundColor: colors.surface }]}
        >
          <MaterialCommunityIcons name="camera-flip" size={22} color={colors.text} />
        </Pressable>
        <Pressable
          onPress={() => void capture()}
          style={[
            styles.shutter,
            { borderColor: colors.accent, opacity: capturing ? 0.5 : 1 },
          ]}
        />
        <View style={styles.sideButton} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  camera: { flex: 1 },
  controls: {
    position: 'absolute',
    bottom: 36,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 36,
  },
  shutter: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 5,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  sideButton: {
    width: 64,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
