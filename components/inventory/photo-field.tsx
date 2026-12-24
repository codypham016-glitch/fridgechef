import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { Field } from '@/components/common/field';
import { colors, isWeb, radius, spacing } from '@/constants/theme';
import { usePhotoUrl } from '@/features/inventory/queries';
import { usePhotoPicker } from '@/hooks/use-photo-picker';
import type { PhotoChange } from '@/services/inventory';
import { preparePhoto } from '@/services/photos';

type Photo = { localUri: string } | { savedPath: string };

export function IngredientPhoto({ photo, subject }: { photo: Photo; subject: string }) {
  const saved = usePhotoUrl('savedPath' in photo ? photo.savedPath : null);
  const uri = 'localUri' in photo ? photo.localUri : saved.data;
  if (saved.isError)
    return <AppText>We couldn&apos;t load the photo. It&apos;s still saved.</AppText>;
  if (!uri) return <View role="status" aria-label="Loading photo" style={styles.photo} />;
  return (
    <Image
      source={{ uri }}
      // Private photos stay out of the device's long-lived image cache.
      cachePolicy="memory"
      contentFit="cover"
      accessibilityLabel={subject ? `Photo of ${subject}` : 'Photo of this ingredient'}
      style={styles.photo}
    />
  );
}

/** Optional photo. Nothing is uploaded until the form is saved. */
export function PhotoField(props: {
  /** Shown to screen readers, e.g. the ingredient's name. */
  subject: string;
  savedPath: string | null;
  change: PhotoChange;
  onChange: (change: PhotoChange) => void;
}) {
  const { savedPath, change, onChange } = props;
  const { choose, choosing, error, clearError } = usePhotoPicker(async (picked) =>
    onChange({ kind: 'replace', localUri: await preparePhoto(picked) }),
  );
  const photo: Photo | null =
    change.kind === 'replace'
      ? { localUri: change.localUri }
      : change.kind === 'keep' && savedPath !== null
        ? { savedPath }
        : null;

  function remove() {
    clearError();
    onChange(savedPath ? { kind: 'remove' } : { kind: 'keep' });
  }

  return (
    <Field label="Photo">
      {photo && <IngredientPhoto photo={photo} subject={props.subject} />}
      <View style={styles.actions}>
        {!isWeb && (
          <Button
            variant="secondary"
            label="Take photo"
            disabled={choosing}
            onPress={() => choose('camera')}
          />
        )}
        <Button
          variant="secondary"
          label={photo ? 'Change photo' : 'Choose photo'}
          loading={choosing}
          loadingLabel="Opening photo"
          onPress={() => choose('library')}
        />
        {photo && (
          <Button variant="text" label="Remove photo" disabled={choosing} onPress={remove} />
        )}
      </View>
      {error && <ErrorNote>{error}</ErrorNote>}
    </Field>
  );
}

const styles = StyleSheet.create({
  photo: { width: '100%', height: 220, borderRadius: radius.card, backgroundColor: colors.neutral },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg, rowGap: spacing.sm },
});
