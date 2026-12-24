import { randomUUID } from 'expo-crypto';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Disclosure } from '@/components/common/disclosure';
import { useToast } from '@/components/common/toast';
import { FoodPicture } from '@/components/inventory/food-picture';
import { colors, radius, spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { goalLabel } from '@/features/nutrition/goals';
import type { FoodGroup } from '@/features/nutrition/recipe';
import { weekNutrition, type Idea } from '@/features/nutrition/week';
import { classifyFood } from '@/features/shopping/foods';
import { useAddItem, useShoppingList } from '@/features/shopping/queries';
import { useBusy } from '@/hooks/use-busy';
import type { PlannedMeal } from '@/services/planner';
import type { StockItem } from '@/services/shopping';
import { requestErrorMessage } from '@/utils/errors';
import { pluralize } from '@/utils/text';

import { NutrientRows } from './nutrition-facts';

const pictures: Record<FoodGroup, string> = {
  plants: 'Carrots',
  grains: 'Bread',
  beans: 'Beans',
  fish: 'Salmon',
  meat: 'Chicken',
  dairy: 'Milk',
};

/** What a planned week looks like. Follows the plan, so replacing a meal changes it at once. */
export function WeekInsights(props: {
  planned: readonly PlannedMeal[];
  stock: readonly StockItem[];
}) {
  const { preferences } = useAccount();
  const [open, setOpen] = useState(useLocalSearchParams().insights === 'open');
  if (props.planned.length === 0) return null;
  const week = weekNutrition(props.planned, props.stock, preferences);
  return (
    <Disclosure
      label="Nutrition insights"
      value={pluralize(week.variety, 'different food')}
      open={open}
      onToggle={() => setOpen(!open)}
    >
      <View style={styles.part}>
        <AppText variant="strong">What the {pluralize(week.meals, 'meal')} have in them</AppText>
        <View role="list" style={styles.bars}>
          {week.groups.map(({ value, label, meals }) => (
            <View
              key={value}
              role="listitem"
              aria-label={`${label}: ${meals} of ${pluralize(week.meals, 'meal')}`}
              style={styles.group}
            >
              <FoodPicture
                name={pictures[value]}
                category={classifyFood(pictures[value])?.category ?? 'other'}
                size={40}
              />
              <View style={styles.bar} aria-hidden>
                <View style={styles.names}>
                  <AppText style={styles.name}>{label}</AppText>
                  <AppText variant="label" style={styles.count}>
                    {meals} of {week.meals}
                  </AppText>
                </View>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${(meals / week.meals) * 100}%` }]} />
                </View>
              </View>
            </View>
          ))}
        </View>
      </View>

      {week.goals.length > 0 && (
        <View style={styles.part}>
          <AppText variant="strong">Your food goals</AppText>
          {week.goals.map(({ goal, meals }) => (
            <AppText key={goal}>
              {goalLabel(goal)}: {meals} of {pluralize(week.meals, 'meal')} clearly{' '}
              {meals === 1 ? 'fits' : 'fit'}
            </AppText>
          ))}
        </View>
      )}

      {week.ideas.length > 0 && (
        <View style={styles.part}>
          <AppText variant="strong">For more variety</AppText>
          {week.ideas.map((idea) => (
            <IdeaLine key={idea.group} idea={idea} />
          ))}
        </View>
      )}

      <View style={styles.part}>
        <AppText variant="strong">An average meal, estimated</AppText>
        {week.average ? (
          <NutrientRows label="One serving of an average meal" totals={week.average} />
        ) : (
          <AppText>We don&apos;t know enough about these ingredients to say.</AppText>
        )}
        <AppText variant="fine">
          {week.counted < week.meals &&
            `Leaves out ${pluralize(week.meals - week.counted, 'meal')} with too many unknown ingredients. `}
          Only what is planned here, not everything you eat. General information, not medical
          advice.
        </AppText>
        <Button variant="text" label="About nutrition" href="/nutrition" />
      </View>
    </Disclosure>
  );
}

const lacking: Partial<Record<FoodGroup, string>> = {
  plants: 'Few of these meals have vegetables or fruit.',
  beans: 'No beans, nuts or seeds yet.',
  grains: 'No grains yet.',
  fish: 'No fish yet.',
};

function IdeaLine({ idea }: { idea: Idea }) {
  const toast = useToast();
  const add = useAddItem();
  const list = useShoppingList();
  const { busy, run } = useBusy();
  // The same for every try, so trying again never adds it twice.
  const [request] = useState(randomUUID);
  const listed = list.data?.some((item) => item.ingredient_name === idea.food);

  async function buy() {
    try {
      await add.mutateAsync({
        name: idea.food,
        aisle: classifyFood(idea.food)?.aisle ?? 'other',
        quantity: null,
        unit: null,
        request,
      });
    } catch {
      toast(requestErrorMessage(`add ${idea.food}`)(), { tone: 'error' });
      return;
    }
    toast(`${idea.food} added to your list`);
  }

  return (
    <View>
      <AppText>
        {lacking[idea.group]}{' '}
        {idea.atHome
          ? `You have ${idea.food.toLowerCase()} at home.`
          : listed
            ? `${idea.food}: on your shopping list.`
            : `${idea.food} would add some.`}
      </AppText>
      {!idea.atHome && !listed && (
        <Button
          variant="text"
          label={`Add ${idea.food.toLowerCase()} to shopping list`}
          loading={busy}
          loadingLabel="Adding"
          onPress={() => run(buy)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  part: { gap: spacing.sm },
  bars: { gap: spacing.md },
  group: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  bar: { flex: 1, gap: spacing.xs },
  names: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  name: { flexShrink: 1 },
  count: { flexShrink: 0 },
  track: {
    height: 8,
    borderRadius: radius.pill,
    overflow: 'hidden',
    backgroundColor: colors.neutral,
  },
  fill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.leaf },
});
