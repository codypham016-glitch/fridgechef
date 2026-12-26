import Check from 'lucide-react-native/icons/check';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Appear } from '@/components/common/motion';
import { FoodToggles } from '@/components/inventory/food-toggles';
import { mealPhotos } from '@/constants/meal-photos';
import { colors, radius, spacing } from '@/constants/theme';
import type { Starter } from '@/features/inventory/starters';
import { dishesFrom, type DishIdea } from '@/features/site/dishes';
import { useBreakpoint } from '@/hooks/use-breakpoint';

import { IngredientStickers, MealPhotoFrame } from './meal-picture';

/** Tap foods, and see which of our recipes they make. Works without an account and without AI. */
export function WhatsIn({ start }: { start: readonly Starter[] }) {
  const desktop = useBreakpoint() === 'desktop';
  const [foods, setFoods] = useState<readonly Starter[]>(start);
  const [best, ...others] = dishesFrom(foods);
  return (
    <View style={[styles.page, desktop && styles.wide]}>
      <View style={desktop && styles.half}>
        <FoodToggles label="What is in your fridge?" value={foods} onChange={setFoods} />
      </View>
      <View aria-live="polite" style={[styles.ideas, desktop && styles.half]}>
        {!best ? (
          <AppText variant="heading">Tap a food to see what it could become.</AppText>
        ) : (
          <>
            <Appear key={best.slug} from="pop">
              <Dish idea={best} large />
            </Appear>
            {others.map((idea, index) => (
              <Appear key={idea.slug} from="side" index={index + 1} style={styles.other}>
                <Dish idea={idea} />
              </Appear>
            ))}
            <AppText variant="fine">
              We assume you have flour, oil, broth, sugar and spices. In the app, your own kitchen
              counts.
            </AppText>
          </>
        )}
      </View>
    </View>
  );
}

function Dish({ idea, large }: { idea: DishIdea; large?: boolean }) {
  const { slug, title, needs, missing } = idea;
  const photo = mealPhotos[slug];
  const stickers = needs.map((name) => ({ name, missing: missing.includes(name) }));
  const words = (
    <View style={styles.text}>
      <AppText variant={large ? 'title' : 'heading'} headingLevel={3}>
        {title}
      </AppText>
      {missing.length === 0 ? (
        <View style={styles.line}>
          <Check size={18} strokeWidth={2.6} color={colors.leaf} aria-hidden />
          <AppText variant="strong" color="leaf" style={styles.fill}>
            You have everything
          </AppText>
        </View>
      ) : (
        <AppText variant="strong">To buy: {missing.join(' and ').toLowerCase()}</AppText>
      )}
    </View>
  );
  if (large) {
    return (
      <View>
        {photo && (
          <View style={styles.photo}>
            <MealPhotoFrame photo={photo} ratio={16 / 9} />
          </View>
        )}
        <View style={photo && styles.edge}>
          <IngredientStickers foods={stickers} size={60} />
        </View>
        {words}
      </View>
    );
  }
  return (
    <View style={styles.dish}>
      <View style={styles.thumb}>
        {photo ? (
          <MealPhotoFrame photo={photo} height={84} />
        ) : (
          <IngredientStickers foods={stickers.slice(0, 2)} size={52} />
        )}
      </View>
      {words}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: spacing.xxl },
  wide: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xxxl },
  half: { flex: 1, minWidth: 0 },
  ideas: { gap: spacing.lg },
  photo: { borderRadius: radius.sheet, overflow: 'hidden' },
  edge: { marginTop: -34, marginLeft: spacing.lg, marginBottom: spacing.md },
  dish: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  other: { paddingTop: spacing.lg, borderTopWidth: 1, borderTopColor: colors.rule },
  thumb: {
    width: 112,
    height: 84,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.control,
    overflow: 'hidden',
    backgroundColor: colors.neutral,
  },
  text: { flex: 1, gap: spacing.xs },
  line: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  fill: { flex: 1 },
});
