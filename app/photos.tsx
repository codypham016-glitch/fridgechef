import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { MealPhotoFrame } from '@/components/recipes/meal-picture';
import { PhotoCredit } from '@/components/recipes/photo-credit';
import { SitePage } from '@/components/site/site-page';
import { radius, spacing } from '@/constants/theme';
import { photoCredits } from '@/features/recipes/photos';

/** Everyone whose photograph is in the app. */
export default function PhotosScreen() {
  return (
    <SitePage
      title="Photo credits"
      intro="Real photographs, shared by the people who took them. None were made with AI."
    >
      <View role="list" style={styles.list}>
        {photoCredits.map((photo) => (
          <View key={photo.dish} role="listitem" style={styles.row}>
            <View style={styles.photo}>
              <MealPhotoFrame photo={photo} height={90} />
            </View>
            <View style={styles.text}>
              <AppText variant="strong">{photo.dish}</AppText>
              <PhotoCredit photo={photo} />
            </View>
          </View>
        ))}
      </View>
    </SitePage>
  );
}

const styles = StyleSheet.create({
  list: { marginTop: spacing.xl, gap: spacing.lg },
  row: { flexDirection: 'row', gap: spacing.lg },
  photo: { width: 104, height: 90, borderRadius: radius.control, overflow: 'hidden' },
  text: { flex: 1, minWidth: 0 },
});
