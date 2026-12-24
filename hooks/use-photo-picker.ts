import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';

import type { PickedPhoto } from '@/services/photos';

/** Asks for one photo, from the camera or the library, and hands it to `onPicked`. */
export function usePhotoPicker(onPicked: (photo: PickedPhoto) => Promise<void>) {
  const [choosing, setChoosing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function choose(source: 'camera' | 'library') {
    setError(null);
    setChoosing(true);
    try {
      if (source === 'camera') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          setError('Camera access is off. Turn it on in Settings, or choose a photo instead.');
          return;
        }
      }
      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync({ mediaTypes: 'images' })
          : await ImagePicker.launchImageLibraryAsync({ mediaTypes: 'images' });
      const photo = result.assets?.[0];
      if (photo) await onPicked(photo);
    } catch {
      setError("We couldn't open that photo. Try a different one.");
    } finally {
      setChoosing(false);
    }
  }

  return { choose, choosing, error, clearError: () => setError(null) };
}
