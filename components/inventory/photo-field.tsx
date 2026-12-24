import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import Camera from 'lucide-react-native/icons/camera';
import ImagePlus from 'lucide-react-native/icons/image-plus';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/button';
import { Notice, Skeleton } from '@/components/common/feedback';
import { Field } from '@/components/common/field';
import { colors, isWeb, radius, spacing } from '@/constants/theme';
import { usePhotoUrl } from '@/features/inventory/queries';
import type { PhotoChange } from '@/services/inventory';
import { preparePhoto } from '@/services/photos';

const PHOTO_HEIGHT = 200;

type PhotoFieldProps = {
  /** Shown to screen readers, e.g. the ingredient's name. */
  subject: string;
  savedPath: string | null;
  change: PhotoChange;
  onChange: (change: PhotoChange) => void;
};

/** Optional photo. Nothing is uploaded until the form is saved. */
export function PhotoField({ subject, savedPath, change, onChange }: PhotoFieldProps) {
  const [preparing, setPreparing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const showsSaved = change.kind === 'keep' && savedPath !== null;
  const saved = usePhotoUrl(showsSaved ? savedPath : null);
  const uri = change.kind === 'replace' ? change.localUri : showsSaved ? saved.data : undefined;
  const hasPhoto = change.kind === 'replace' || showsSaved;

  async function choose(source: 'camera' | 'library') {
    setError(null);
    setPreparing(true);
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
      const asset = result.assets?.[0];
      if (asset) onChange({ kind: 'replace', localUri: await preparePhoto(asset) });
    } catch {
      setError("We couldn't open that photo. Try a different one.");
    } finally {
      setPreparing(false);
    }
  }

  function remove() {
    setError(null);
    onChange(savedPath ? { kind: 'remove' } : { kind: 'keep' });
  }

  return (
    <Field label="Photo">
      {uri ? (
        <Image
          source={{ uri }}
          // Private photos stay out of the device's long-lived image cache.
          cachePolicy="memory"
          contentFit="cover"
          accessibilityLabel={subject ? `Photo of ${subject}` : 'Photo of this ingredient'}
          style={styles.photo}
        />
      ) : (
        showsSaved &&
        (saved.isError ? (
          <Notice tone="warning">We couldn&apos;t load the photo. It&apos;s still saved.</Notice>
        ) : (
          <Skeleton height={PHOTO_HEIGHT} />
        ))
      )}
      <View style={styles.actions}>
        {!isWeb && (
          <Button
            variant="secondary"
            icon={Camera}
            label="Take photo"
            disabled={preparing}
            onPress={() => choose('camera')}
          />
        )}
        <Button
          variant="secondary"
          icon={ImagePlus}
          label={hasPhoto ? 'Change photo' : 'Choose photo'}
          loading={preparing}
          loadingLabel="Opening photo"
          onPress={() => choose('library')}
        />
        {hasPhoto && (
          <Button variant="quiet" label="Remove photo" disabled={preparing} onPress={remove} />
        )}
      </View>
      {error && <Notice tone="error">{error}</Notice>}
    </Field>
  );
}

const styles = StyleSheet.create({
  photo: {
    width: '100%',
    height: PHOTO_HEIGHT,
    borderRadius: radius.control,
    backgroundColor: colors.sage,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
