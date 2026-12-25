import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Section } from '@/components/common/list';
import { Appear } from '@/components/common/motion';
import { radius, spacing } from '@/constants/theme';
import { keepingTips } from '@/features/inventory/keeping';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import type { IngredientCategory } from '@/services/inventory';

import { FoodPicture, tileColor } from './food-picture';

type Food = { name: string; category: IngredientCategory };

/** How to keep the foods that are here fresh for longer. Nothing when there is no tip for any. */
export function MakeItLast(props: { foods: readonly Food[]; limit?: number }) {
  const tips = keepingTips(props.foods, props.limit ?? 3);
  if (tips.length === 0) return null;
  return (
    <Section title="Make it last">
      <TipCards tips={tips} />
    </Section>
  );
}

export function TipCards({ tips }: { tips: readonly { food: Food; tip: string }[] }) {
  const wide = useBreakpoint() !== 'mobile';
  return (
    <View role="list" aria-label="Make it last" style={styles.grid}>
      {tips.map(({ food, tip }, index) => (
        <Appear
          key={food.name}
          role="presentation"
          index={index}
          style={[styles.cell, wide && styles.wide]}
        >
          <View
            role="listitem"
            style={[styles.card, { backgroundColor: tileColor(food.name, food.category) }]}
          >
            <FoodPicture name={food.name} category={food.category} size={84} />
            <View style={styles.text}>
              <AppText variant="heading">{food.name}</AppText>
              <AppText>{tip}</AppText>
            </View>
          </View>
        </Appear>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  cell: { width: '100%' },
  wide: { width: 'auto', flexGrow: 1, flexShrink: 1, flexBasis: 290 },
  card: {
    flexGrow: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingLeft: spacing.sm,
    paddingRight: spacing.lg,
    borderRadius: radius.card,
  },
  text: { flex: 1, gap: 2 },
});
