import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote, ErrorState } from '@/components/common/feedback';
import { ListCard, LoadingRows, Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { Stepper } from '@/components/common/stepper';
import { useToast } from '@/components/common/toast';
import { IngredientLine } from '@/components/recipes/ingredient-line';
import { RecipePicture } from '@/components/recipes/recipe-picture';
import { colors, radius, spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import {
  checkedDiets,
  conflictsWith,
  describeMatch,
  difficultyLabels,
  fitsDiet,
  formatMinutes,
} from '@/features/recipes/browse';
import { matchRecipe, toShopping } from '@/features/recipes/match';
import { useAddMissing, useRecipe, useSaveRecipe } from '@/features/recipes/queries';
import { usePurchases, useShoppingList, useStock } from '@/features/shopping/queries';
import { useBusy } from '@/hooks/use-busy';
import { useClose } from '@/hooks/use-close';
import { useNow } from '@/hooks/use-now';
import type { Recipe } from '@/services/recipes';
import type { StockItem } from '@/services/shopping';
import { requestErrorMessage } from '@/utils/errors';
import { pluralize } from '@/utils/text';

export default function RecipeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const recipe = useRecipe(id);
  const stock = useStock();
  const close = useClose('/recipes');
  const failed = [recipe, stock].filter((query) => query.isError && !query.data);

  if (recipe.data === null) {
    return (
      <Screen>
        <AppText variant="title" headingLevel={1}>
          This recipe is gone
        </AppText>
        <AppText style={styles.after}>Ideas make room for new ones unless you save them.</AppText>
        <Button label="Go to Recipes" href="/recipes" replace style={styles.start} />
      </Screen>
    );
  }
  return (
    <Screen>
      <View style={styles.top}>
        <Button variant="text" label="Back" onPress={close} />
        {recipe.data && <SaveButton recipe={recipe.data} />}
      </View>
      {recipe.data && stock.data ? (
        <RecipeDetails recipe={recipe.data} stock={stock.data} />
      ) : failed.length > 0 ? (
        <ErrorState
          message={requestErrorMessage('load this recipe')()}
          onRetry={() => failed.forEach((query) => query.refetch())}
          retrying={recipe.isFetching || stock.isFetching}
        />
      ) : (
        <LoadingRows count={6} />
      )}
    </Screen>
  );
}

function SaveButton({ recipe }: { recipe: Recipe }) {
  const toast = useToast();
  const save = useSaveRecipe();
  const { busy, run } = useBusy();
  const saved = recipe.is_favorite;

  async function toggle() {
    try {
      await save.mutateAsync({ id: recipe.id, saved: !saved });
    } catch {
      toast(requestErrorMessage('save this change')());
      return;
    }
    toast(saved ? 'Removed from saved' : 'Recipe saved');
  }

  return (
    <Button
      variant="secondary"
      label={saved ? 'Remove from saved' : 'Save'}
      subject={recipe.title}
      loading={busy}
      loadingLabel="Saving"
      onPress={() => run(toggle)}
    />
  );
}

function RecipeDetails({ recipe, stock }: { recipe: Recipe; stock: readonly StockItem[] }) {
  const { today } = useNow();
  const { preferences } = useAccount();
  const [servings, setServings] = useState(recipe.servings);
  const match = matchRecipe(recipe, stock, today, servings);
  const conflicts = conflictsWith(recipe, preferences);
  const diets = checkedDiets.filter((diet) => fitsDiet(recipe, diet));
  const facts = [
    ['Prep', formatMinutes(recipe.prep_minutes)],
    ['Cook', formatMinutes(recipe.cook_minutes)],
    ['Level', difficultyLabels[recipe.difficulty]],
  ] as const;

  return (
    <>
      <View style={styles.picture}>
        <RecipePicture recipe={recipe} stock={stock} height={210} />
      </View>
      <AppText variant="title" headingLevel={1} style={styles.title}>
        {recipe.title}
      </AppText>
      {recipe.description !== '' && <AppText>{recipe.description}</AppText>}
      {conflicts.length > 0 && (
        <View style={styles.warning}>
          <ErrorNote>
            {conflicts
              .map(({ restriction, found }) => `Contains ${found}. You told us: ${restriction}.`)
              .join(' ')}
          </ErrorNote>
        </View>
      )}
      <View style={styles.facts}>
        {facts.map(([label, value]) => (
          <View key={label} style={styles.fact}>
            <AppText variant="fine">{label}</AppText>
            <AppText variant="strong">{value}</AppText>
          </View>
        ))}
      </View>

      <Section
        title="Ingredients"
        aside={<AppText variant="label">{describeMatch(match)}</AppText>}
      >
        <View style={styles.servings}>
          <Stepper
            label="Servings"
            value={servings}
            min={1}
            max={20}
            format={(value) => pluralize(value, 'serving')}
            onChange={setServings}
          />
        </View>
        <ListCard label="Ingredients">
          {match.ingredients.map((item) => (
            <IngredientLine key={item.id} item={item} stock={stock} today={today} />
          ))}
        </ListCard>
        <BuyMissing missing={match.missing} stock={stock} />
      </Section>

      {recipe.equipment.length > 0 && (
        <Section title="Tools">
          <AppText>{recipe.equipment.join(', ')}</AppText>
        </Section>
      )}

      <Section title="Steps">
        <View role="list" aria-label="Steps" style={styles.steps}>
          {recipe.steps.map((step, index) => (
            <View role="listitem" key={index} style={styles.step}>
              <View style={styles.number}>
                <AppText variant="strong" color="forest">
                  {index + 1}
                </AppText>
              </View>
              <AppText style={styles.stepText}>{step.text}</AppText>
            </View>
          ))}
        </View>
      </Section>

      <Section title="Good to know">
        <View style={styles.notes}>
          {diets.length > 0 && (
            <AppText>Going by the ingredient names, this looks {joinDiets(diets)}.</AppText>
          )}
          <AppText>
            If you have an allergy, check every label and ask about cross-contact. FridgeChef
            can&apos;t guarantee that a recipe is free of an allergen.
          </AppText>
          {recipe.source === 'ai' && (
            <AppText variant="fine">
              Written by AI and not tested in a kitchen. Salt, pepper and water aren&apos;t counted.
            </AppText>
          )}
        </View>
      </Section>
    </>
  );
}

const joinDiets = (diets: readonly string[]) =>
  diets
    .map((diet) => diet.toLowerCase())
    .join(', ')
    .replace(/, ([^,]*)$/, ' and $1');

function BuyMissing(props: {
  missing: ReturnType<typeof matchRecipe>['missing'];
  stock: readonly StockItem[];
}) {
  const toast = useToast();
  const list = useShoppingList();
  const purchases = usePurchases();
  const add = useAddMissing();
  const { busy, run } = useBusy();
  if (props.missing.length === 0) return null;
  const items = toShopping(props.missing, {
    list: list.data ?? [],
    purchases: purchases.data ?? [],
    stock: props.stock,
  });

  async function addAll() {
    let count: number;
    try {
      count = await add.mutateAsync(items);
    } catch {
      return;
    }
    toast(count > 0 ? `${pluralize(count, 'item')} added to your list` : 'Already on your list');
  }

  if (items.length === 0) {
    return (
      <View style={styles.buy}>
        <AppText>What you need is on your shopping list.</AppText>
        <Button variant="text" label="Open shopping list" href="/shopping" />
      </View>
    );
  }
  return (
    <View style={styles.buy}>
      <Button
        label={`Add ${pluralize(items.length, 'item')} to shopping list`}
        loading={busy}
        loadingLabel="Adding"
        onPress={() => run(addAll)}
      />
      {add.isError && <ErrorNote>{requestErrorMessage('add these')()}</ErrorNote>}
    </View>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  after: { marginTop: spacing.sm },
  start: { alignSelf: 'flex-start', marginTop: spacing.lg },
  picture: { borderRadius: radius.card, overflow: 'hidden' },
  title: { marginTop: spacing.lg, marginBottom: spacing.xs },
  warning: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.clayTint,
  },
  facts: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.xxl,
    rowGap: spacing.sm,
  },
  fact: { gap: 2 },
  servings: { marginBottom: spacing.lg },
  buy: { marginTop: spacing.lg, gap: spacing.sm, alignItems: 'flex-start' },
  steps: { gap: spacing.lg },
  step: { flexDirection: 'row', gap: spacing.md },
  number: {
    width: 32,
    height: 32,
    flexShrink: 0,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.forestTint,
  },
  stepText: { flex: 1, paddingTop: 4 },
  notes: { gap: spacing.sm },
});
