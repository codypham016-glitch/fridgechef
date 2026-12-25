import Check from 'lucide-react-native/icons/check';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Appear } from '@/components/common/motion';
import { FoodPicture } from '@/components/inventory/food-picture';
import { FoodToggles } from '@/components/inventory/food-toggles';
import { colors, radius, spacing } from '@/constants/theme';
import { categoryOf, type Starter } from '@/features/inventory/starters';
import { dishesFrom, type DishIdea } from '@/features/site/dishes';
import { useBreakpoint } from '@/hooks/use-breakpoint';

import { ToBuy } from './to-buy';

/** Tap foods, and see which everyday dishes they make. Works without an account and without AI. */
export function WhatsIn({ start }: { start: readonly Starter[] }) {
  const desktop = useBreakpoint() === 'desktop';
  const [foods, setFoods] = useState<readonly Starter[]>(start);
  const ideas = dishesFrom(foods);
  return (
    <View style={[styles.page, desktop && styles.wide]}>
      <View style={desktop && styles.half}>
        <FoodToggles label="What is in your fridge?" value={foods} onChange={setFoods} />
      </View>
      <View aria-live="polite" style={[styles.ideas, desktop && styles.half]}>
        {ideas.length === 0 ? (
          <AppText variant="heading">Tap a food to see what it could become.</AppText>
        ) : (
          ideas.map((idea, index) => (
            <Appear key={idea.title} from="side" index={index}>
              <Dish idea={idea} />
            </Appear>
          ))
        )}
      </View>
    </View>
  );
}

function Dish({ idea: { title, needs, missing } }: { idea: DishIdea }) {
  const ready = missing.length === 0;
  return (
    <View style={styles.dish}>
      <View style={styles.foods}>
        {needs.map((name) => (
          <View key={name} style={missing.includes(name) && styles.missing}>
            <FoodPicture
              name={name}
              category={categoryOf(name)}
              size={64}
              mood={missing.includes(name) ? undefined : 'happy'}
            />
          </View>
        ))}
      </View>
      <View style={styles.text}>
        <AppText variant="heading">{title}</AppText>
        {ready ? (
          <View style={styles.line}>
            <Check size={18} strokeWidth={2.6} color={colors.leaf} aria-hidden />
            <AppText variant="strong" color="leaf" style={styles.fill}>
              You have everything
            </AppText>
          </View>
        ) : (
          <ToBuy
            foods={missing.map((name) => ({ name, category: categoryOf(name) }))}
            text={`To buy: ${missing.join(' and ').toLowerCase()}`}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: spacing.xl },
  wide: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxxl },
  half: { flex: 1, minWidth: 0 },
  ideas: { gap: spacing.md },
  dish: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
  },
  foods: { flexDirection: 'row', gap: spacing.xs },
  missing: { opacity: 0.35 },
  text: { flexGrow: 1, flexShrink: 1, flexBasis: 200, gap: spacing.xs },
  line: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  fill: { flex: 1 },
});
