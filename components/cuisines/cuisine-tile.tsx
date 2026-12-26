import Check from 'lucide-react-native/icons/check';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Touchable } from '@/components/common/touchable';
import { MealPhotoFrame } from '@/components/recipes/meal-picture';
import { colors, radius, spacing } from '@/constants/theme';
import type { KnownCuisine } from '@/features/cuisines/cuisine-of';
import { coverOf } from '@/features/cuisines/cuisines';

/** A cuisine as a photo of one of its dishes, with how far someone got. */
export function CuisineTile(props: {
  cuisine: KnownCuisine;
  /** Under the name, such as "2 of 7 cooked". */
  detail: string;
  chosen?: boolean;
}) {
  const { cuisine, detail, chosen = false } = props;
  return (
    <Touchable
      squish
      href={{ pathname: '/cuisines/[id]', params: { id: cuisine.id } }}
      accessibilityLabel={`${cuisine.label}. ${detail}.${chosen ? ' One of your cuisines.' : ''}`}
      baseStyle={styles.tile}
      hoverStyle={styles.dim}
      pressedStyle={styles.dim}
    >
      <View style={styles.photo}>
        <MealPhotoFrame photo={coverOf(cuisine)} ratio={4 / 3} />
        {chosen && (
          <View style={styles.mark}>
            <Check size={16} strokeWidth={3} color={colors.white} aria-hidden />
          </View>
        )}
      </View>
      <AppText variant="strong">{cuisine.label}</AppText>
      <AppText variant="label">{detail}</AppText>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  tile: { borderRadius: radius.card, paddingBottom: spacing.sm },
  dim: { opacity: 0.88 },
  photo: { borderRadius: radius.card, overflow: 'hidden', marginBottom: spacing.sm },
  mark: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.white,
    backgroundColor: colors.forest,
  },
});
