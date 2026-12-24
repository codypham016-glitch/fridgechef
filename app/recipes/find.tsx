import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { Disclosure } from '@/components/common/disclosure';
import { EmptyState, ErrorNote, ErrorState } from '@/components/common/feedback';
import { LoadingRows } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { Stepper } from '@/components/common/stepper';
import { TagInput } from '@/components/common/tag-input';
import { TextField } from '@/components/common/text-field';
import { useToast } from '@/components/common/toast';
import { FoodChooser } from '@/components/recipes/food-chooser';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { mealOptions } from '@/features/recipes/browse';
import { useSuggestRecipes } from '@/features/recipes/queries';
import {
  describeUnchecked,
  equipmentOptions,
  minuteOptions,
  recipeErrorMessage,
  shoppingOptions,
  startingWishes,
  toRecipeWishes,
  type WishValues,
} from '@/features/recipes/wishes';
import { useStock } from '@/features/shopping/queries';
import { useBusy } from '@/hooks/use-busy';
import { useClose } from '@/hooks/use-close';
import { useNow } from '@/hooks/use-now';
import type { StockItem } from '@/services/shopping';
import type { DateKey } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';
import { pluralize } from '@/utils/text';

const yesNo = [
  { value: 'no', label: 'No' },
  { value: 'yes', label: 'Yes' },
] as const;

/** Asks for new recipes. Everything has a sensible start, so one tap is enough. */
export default function FindRecipesScreen() {
  const { today } = useNow();
  const stock = useStock();
  const close = useClose('/recipes');
  // Food past its date is left out: whether to use it is not for the app to say.
  const foods = stock.data
    ?.filter(
      (food) =>
        food.consumed_at === null && (!food.expiration_date || food.expiration_date >= today),
    )
    .sort(
      (a, b) =>
        (a.expiration_date ?? '9').localeCompare(b.expiration_date ?? '9') ||
        a.name.localeCompare(b.name),
    );

  return (
    <Screen>
      <AppText variant="title" headingLevel={1} style={styles.title}>
        Find recipes
      </AppText>
      {foods ? (
        foods.length === 0 ? (
          <EmptyState message="Add some food first.">
            <Button label="Add ingredient" href="/ingredients/new" replace />
            <Button variant="text" label="Cancel" onPress={close} />
          </EmptyState>
        ) : (
          <WishForm foods={foods} today={today} onCancel={close} />
        )
      ) : stock.isError ? (
        <ErrorState
          message={requestErrorMessage('load your kitchen')()}
          onRetry={() => stock.refetch()}
          retrying={stock.isFetching}
        />
      ) : (
        <LoadingRows count={5} />
      )}
    </Screen>
  );
}

function WishForm(props: { foods: readonly StockItem[]; today: DateKey; onCancel: () => void }) {
  const { foods, today } = props;
  const params = useLocalSearchParams<{ use?: string }>();
  const router = useRouter();
  const toast = useToast();
  const account = useAccount();
  const suggest = useSuggestRecipes();
  // Each request costs money, so a double tap must not send two.
  const { busy, run } = useBusy();
  const [more, setMore] = useState(false);
  const [values, setValues] = useState(() =>
    startingWishes(
      account,
      foods.filter((food) => food.id === params.use).map((food) => food.id),
    ),
  );
  const set = <K extends keyof WishValues>(field: K, value: WishValues[K]) =>
    setValues((current) => ({ ...current, [field]: value }));

  async function find() {
    let count: number;
    try {
      count = (await suggest.mutateAsync(toRecipeWishes(values, today))).length;
    } catch {
      return;
    }
    toast(pluralize(count, 'new recipe'));
    router.dismissTo('/recipes');
  }

  return (
    <View style={styles.form}>
      <FoodChooser
        foods={foods}
        today={today}
        value={values.use}
        onChange={(use) => set('use', use)}
      />
      {values.use.length > 0 && (
        <ChoiceChips
          label="Is it already cooked?"
          options={yesNo}
          value={values.leftovers}
          onChange={(value) => set('leftovers', value)}
        />
      )}
      {values.use.length > 0 && values.leftovers === 'yes' && (
        <TextField
          label="How much is left?"
          placeholder="About 2 cups"
          hint="Cooked leftovers keep 3 to 4 days in the refrigerator. Reheat them once, to 165°F (74°C)."
          maxLength={60}
          value={values.leftoverAmount}
          onChangeText={(value) => set('leftoverAmount', value)}
        />
      )}
      <ChoiceChips
        label="Meal"
        options={[{ value: 'any' as const, label: 'Any' }, ...mealOptions]}
        value={values.meal}
        onChange={(value) => set('meal', value)}
      />
      <ChoiceChips
        label="Most time"
        options={minuteOptions}
        value={values.minutes}
        onChange={(value) => set('minutes', value)}
      />
      <ChoiceChips
        label="What would you buy?"
        options={shoppingOptions}
        value={values.shopping}
        onChange={(value) => set('shopping', value)}
      />
      <Stepper
        label="Servings"
        value={values.servings}
        min={1}
        max={20}
        format={(value) => pluralize(value, 'serving')}
        onChange={(value) => set('servings', value)}
      />
      <Disclosure label="More choices" open={more} onToggle={() => setMore(!more)}>
        <ChoiceChips
          label="Only easy recipes"
          options={yesNo}
          value={values.easyOnly}
          onChange={(value) => set('easyOnly', value)}
        />
        <TagInput
          label="Leave out today"
          placeholder="For example, onions"
          value={values.leaveOut}
          onChange={(value) => set('leaveOut', value)}
        />
        <ChoiceChips
          multiple
          label="Only cook with"
          options={equipmentOptions.map((label) => ({ value: label as string, label }))}
          value={values.equipment}
          onChange={(value) => set('equipment', value)}
        />
      </Disclosure>
      <Limits />
      {suggest.isError && !busy && <ErrorNote>{recipeErrorMessage(suggest.error)}</ErrorNote>}
      <View style={styles.actions}>
        <Button
          label="Find recipes"
          loading={busy}
          loadingLabel="Finding recipes"
          onPress={() => run(find)}
        />
        <Button variant="text" label="Cancel" onPress={props.onCancel} />
      </View>
      {busy && <AppText role="status">This can take a minute or two. Keep this page open.</AppText>}
      <AppText variant="fine">
        The food in your kitchen, your allergies, diet and tastes are sent to Claude, an AI service
        from Anthropic. Your name isn&apos;t.
      </AppText>
    </View>
  );
}

/** What every recipe is checked against, where someone can see that it is right. */
function Limits() {
  const { preferences } = useAccount();
  const { allergies, dietary_preferences: diets, disliked_ingredients: dislikes } = preferences;
  const lines = [
    ['Allergies', allergies],
    ['Diet', diets],
    ['Dislikes', dislikes],
  ] as const;
  const unchecked = describeUnchecked([...allergies, ...diets]);
  return (
    <View role="region" aria-label="Your allergies and diet" style={styles.limits}>
      <View style={styles.limitsHeading}>
        <AppText variant="strong">Your allergies and diet</AppText>
        <Button
          variant="text"
          label="Change"
          subject="allergies and diet"
          href="/settings/preferences"
        />
      </View>
      {lines.map(([label, foods]) => (
        <AppText key={label}>
          {label}: {foods.length > 0 ? foods.join(', ') : 'none'}
        </AppText>
      ))}
      {unchecked && <AppText variant="fine">{unchecked}</AppText>}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: spacing.lg },
  form: { gap: spacing.xl },
  limits: { gap: spacing.xs },
  limitsHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.lg,
    rowGap: spacing.sm,
  },
});
