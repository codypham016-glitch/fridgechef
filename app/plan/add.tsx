import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { EmptyState, ErrorNote, ErrorState } from '@/components/common/feedback';
import { ListCard, LoadingRows, Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { useToast } from '@/components/common/toast';
import { Touchable } from '@/components/common/touchable';
import { PlaceFields, type Place } from '@/components/planner/place-fields';
import { RecipeThumb } from '@/components/recipes/recipe-picture';
import { colors, spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { usePlan, usePlanMeal, useUpdateMeal } from '@/features/planner/queries';
import { dayLabel, mealTypes, WEEK_DAYS } from '@/features/planner/week';
import {
  cardsForMeal,
  describeMatch,
  formatMinutes,
  totalMinutes,
  type RecipeCard,
} from '@/features/recipes/browse';
import { useRecipeCards } from '@/features/recipes/queries';
import { useBusy } from '@/hooks/use-busy';
import { useClose } from '@/hooks/use-close';
import { useNow } from '@/hooks/use-now';
import { AlreadyPlannedError, type MealType } from '@/services/planner';
import type { StockItem } from '@/services/shopping';
import { daysBetween, isDateKey, type DateKey } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

/**
 * Plans a recipe. Opened from an empty meal it asks which recipe, from a recipe it asks when, and
 * from a planned meal (`replace`) it swaps the recipe and keeps the rest.
 */
export default function AddMealScreen() {
  const params = useLocalSearchParams<{
    date?: string;
    meal?: string;
    recipe?: string;
    replace?: string;
  }>();
  const { today } = useNow();
  const close = useClose({ pathname: '/recipes', params: { section: 'week' } });
  const plan = usePlan(today);
  const { cards, stock, isError, isFetching, retry } = useRecipeCards(today);

  return (
    <Screen onBack={close}>
      <AppText variant="title" headingLevel={1} style={styles.title}>
        {params.replace ? 'Choose another recipe' : params.recipe ? 'Add to my week' : 'Add a meal'}
      </AppText>
      {cards && stock && (plan.data || plan.isError) ? (
        <AddMeal
          cards={cards}
          stock={stock}
          today={today}
          date={params.date && isDateKey(params.date) && params.date >= today ? params.date : today}
          asked={mealTypes.find((option) => option.value === params.meal)?.value}
          taken={(plan.data ?? []).map((meal) => `${meal.scheduled_date} ${meal.meal_type}`)}
          recipeId={params.recipe}
          replaceId={params.replace}
          onDone={close}
        />
      ) : isError ? (
        <ErrorState
          message={requestErrorMessage('load your recipes')()}
          onRetry={retry}
          retrying={isFetching}
        />
      ) : (
        <LoadingRows count={5} />
      )}
    </Screen>
  );
}

function AddMeal(props: {
  cards: readonly RecipeCard[];
  stock: readonly StockItem[];
  today: DateKey;
  date: DateKey;
  asked: MealType | undefined;
  taken: readonly string[];
  recipeId: string | undefined;
  replaceId: string | undefined;
  onDone: () => void;
}) {
  const { cards, stock, today, taken, replaceId, onDone } = props;
  const { profile, preferences } = useAccount();
  const toast = useToast();
  const plan = usePlanMeal();
  const update = useUpdateMeal();
  const { busy, run } = useBusy();
  const [error, setError] = useState<string | null>(null);
  const [place, setPlace] = useState<Place>({
    date: props.date,
    // Dinner, unless there is one: that is what most people plan.
    meal:
      props.asked ??
      (['dinner', 'lunch', 'breakfast'] as const).find(
        (meal) => !taken.includes(`${props.date} ${meal}`),
      ) ??
      'dinner',
    servings: profile.household_size,
  });
  const chosen = cards.find((card) => card.recipe.id === props.recipeId);

  async function choose({ recipe }: RecipeCard) {
    setError(null);
    try {
      if (replaceId) {
        await update.mutateAsync({ id: replaceId, changes: { recipe_id: recipe.id } });
      } else {
        await plan.mutateAsync({
          recipe_id: recipe.id,
          scheduled_date: place.date,
          meal_type: place.meal,
          servings: place.servings,
        });
      }
    } catch (failure) {
      setError(
        failure instanceof AlreadyPlannedError
          ? `${recipe.title} is already planned for that meal.`
          : requestErrorMessage('plan this meal')(),
      );
      return;
    }
    toast(
      replaceId
        ? `Changed to ${recipe.title}`
        : `${recipe.title} planned for ${dayLabel(place.date, today).replace(/^To/, 'to')}`,
    );
    onDone();
  }

  const options = cardsForMeal(cards, preferences, replaceId ? null : place.meal);
  return (
    <View style={styles.form}>
      {chosen && <AppText variant="heading">{chosen.recipe.title}</AppText>}
      {!replaceId && (
        <PlaceFields
          value={place}
          from={daysBetween(today, props.date) < WEEK_DAYS ? today : props.date}
          today={today}
          onChange={setPlace}
        />
      )}
      {error && <ErrorNote>{error}</ErrorNote>}
      {chosen ? (
        <View style={styles.actions}>
          <Button
            label="Add to my week"
            loading={busy}
            loadingLabel="Adding"
            onPress={() => run(() => choose(chosen))}
          />
          <Button variant="text" label="Cancel" onPress={onDone} />
        </View>
      ) : (
        <>
          {options.length === 0 ? (
            <EmptyState message="Find a recipe to plan first.">
              <Button label="Find recipes" href="/recipes/find" replace />
            </EmptyState>
          ) : (
            <Section title="Which recipe?" space="none">
              <ListCard label="Recipes">
                {options.map((card) => (
                  <Choice
                    key={card.recipe.id}
                    card={card}
                    stock={stock}
                    disabled={busy}
                    onPress={() => run(() => choose(card))}
                  />
                ))}
              </ListCard>
            </Section>
          )}
          <Button variant="text" label="Cancel" onPress={onDone} style={styles.cancel} />
        </>
      )}
    </View>
  );
}

function Choice(props: {
  card: RecipeCard;
  stock: readonly StockItem[];
  disabled: boolean;
  onPress: () => void;
}) {
  const { recipe, match } = props.card;
  return (
    <View role="listitem" style={styles.item}>
      <Touchable
        accessibilityRole="button"
        disabled={props.disabled}
        onPress={props.onPress}
        baseStyle={styles.choice}
        hoverStyle={styles.active}
        pressedStyle={styles.active}
      >
        <RecipeThumb recipe={recipe} stock={props.stock} />
        <View style={styles.text}>
          <AppText variant="strong">{recipe.title}</AppText>
          <AppText variant="fine">
            {formatMinutes(totalMinutes(recipe))}
            {recipe.is_favorite && ', saved'}
          </AppText>
          <AppText variant="label" color={match.missing.length === 0 ? 'leaf' : 'inkSoft'}>
            {describeMatch(match)}
          </AppText>
        </View>
      </Touchable>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: spacing.lg },
  form: { gap: spacing.xl },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg, rowGap: spacing.sm },
  cancel: { alignSelf: 'flex-start' },
  item: { borderBottomWidth: 1, borderBottomColor: colors.rule },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  active: { backgroundColor: colors.neutral },
  text: { flex: 1, minWidth: 0 },
});
