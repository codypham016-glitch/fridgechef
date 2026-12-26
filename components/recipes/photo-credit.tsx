import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { WebLink } from '@/components/shopping/web-link';
import type { MealPhoto } from '@/constants/meal-photos';
import { spacing } from '@/constants/theme';

/** Who took a photo, under which license and what we changed, as the licenses ask. */
export function PhotoCredit({ photo }: { photo: MealPhoto }) {
  const { title, author, license, licenseUrl, page } = photo;
  return (
    <View>
      <AppText variant="fine">
        Photo: {title} by {author}, {license}. We cropped it and adjusted the light. It shows the
        dish, not this exact recipe.
      </AppText>
      <View style={styles.links}>
        <WebLink label="Photo" subject={title} url={page} />
        {licenseUrl && <WebLink label="License" subject={license} url={licenseUrl} />}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  links: { flexDirection: 'row', columnGap: spacing.lg },
});
