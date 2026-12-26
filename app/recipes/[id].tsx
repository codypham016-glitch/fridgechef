import { brand } from '@/constants/brand';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { ReportAnswer } from '@/components/ai/report-answer';
import { Macros } from '@/components/diary/day-total';
import { describeCalories, eatenOfRecipe } from '@/features/diary/diary';
import { NutritionFacts } from '@/components/nutrition/nutrition-facts';
import { reasonsFor } from '@/features/nutrition/reasons';
import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote, ErrorState } from '@/components/common/feedback';
import { ListCard, LoadingRows, Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { Stepper } from '@/components/common/stepper';
import { useToast } from '@/components/common/toast';
import { BuyMissing } from '@/components/recipes/buy-missing';
import { IngredientLine } from '@/components/recipes/ingredient-line';
import { stickersOf } from '@/components/recipes/recipe-card';
import { PhotoCredit } from '@/components/recipes/photo-credit';
import { RecipePicture } from '@/components/recipes/recipe-picture';
import { colors, radius, spacing } from '@/constants/theme';
import { useAccount, useUserId } from '@/features/auth/use-account';
import {
  checkedDiets,
  conflictsWith,
  describeMatch,
  difficultyLabels,
  fitsDiet,
  formatMinutes,
} from '@/features/recipes/browse';
import { useCooking } from '@/features/cooking/cooking-provider';
import { lacksFor } from '@/features/kitchen/setup';
import { enoughFor, matchRecipe, MAX_SERVINGS, type Enough } from '@/features/recipes/match';
import { photoOf } from '@/features/recipes/photos';
import { findInCookbook } from '@/features/recipes/cookbook';
import { siteOf } from '@/features/recipes/import';
import {
  useAddOwnRecipe,
  useDeleteRecipe,
  useRecipe,
  useSaveRecipe,
} from '@/features/recipes/queries';
import { useStock } from '@/features/shopping/queries';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useBusy } from '@/hooks/use-busy';
import { useClose } from '@/hooks/use-close';
import { useNow } from '@/hooks/use-now';
import type { Recipe } from '@/services/recipes';
import type { StockItem } from '@/services/shopping';
import { requestErrorMessage } from '@/utils/errors';
import { pluralize } from '@/utils/text';

export default function RecipeScreen() {
  const { id, servings, meal } = useLocalSearchParams<{
    id: string;
    servings?: string;
    meal?: string;
  }>();
  const recipe = useRecipe(id);
  const stock = useStock();
  const close = useClose('/recipes');
  const desktop = useBreakpoint() === 'desktop';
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
    <Screen
      wide={desktop}
      onBack={close}
      actions={recipe.data && <SaveButton recipe={recipe.data} />}
    >
      {recipe.data && stock.data ? (
        <RecipeDetails
          recipe={recipe.data}
          stock={stock.data}
          planned={Number(servings) || null}
          mealId={meal ?? null}
          desktop={desktop}
          onGone={close}
        />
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

function RecipeDetails(props: {
  recipe: Recipe;
  stock: readonly StockItem[];
  /** Servings, when it was opened from the week. */
  planned: number | null;
  mealId: string | null;
  /** Room for two columns. */
  desktop: boolean;
  /** After it was deleted. */
  onGone: () => void;
}) {
  const { recipe, stock, planned, mealId, desktop } = props;
  const router = useRouter();
  const { today } = useNow();
  const { preferences } = useAccount();
  const [servings, setServings] = useState(
    planned && planned >= 1 && planned <= MAX_SERVINGS ? Math.round(planned) : recipe.servings,
  );
  const { session, start } = useCooking();
  const cooking = session?.recipe.id === recipe.id;
  const match = matchRecipe(recipe, stock, today, servings, preferences.always_home);
  const enough = enoughFor(recipe, stock, today, preferences.always_home);
  const needed = match.ingredients.filter((item) =>
    ['missing', 'short', 'past'].includes(item.status),
  );
  const here = match.ingredients.filter((item) => !needed.includes(item));
  const reasons = reasonsFor(recipe, match, preferences);
  const conflicts = conflictsWith(recipe, preferences);
  const lacks = lacksFor(recipe, preferences.kitchen_equipment);
  const diets = checkedDiets.filter((diet) => fitsDiet(recipe, diet));
  const userId = useUserId()!;
  const own = recipe.source === 'manual' && findInCookbook(recipe.id, userId) === null;
  const eaten = eatenOfRecipe(recipe, 1);
  const photo = photoOf(recipe.title);
  const facts = [
    ['Prep', formatMinutes(recipe.prep_minutes)],
    ['Cook', formatMinutes(recipe.cook_minutes)],
    ['Level', difficultyLabels[recipe.difficulty]],
  ] as const;

  function cook() {
    // When something else is cooking, that screen asks before it ends it.
    if (!session) start(recipe, servings, mealId);
    // Not push: a double tap would open it twice.
    router.navigate({
      pathname: '/cooking/[id]',
      params: { id: recipe.id, servings: String(servings), ...(mealId && { meal: mealId }) },
    });
  }

  return (
    <>
      <View style={desktop && styles.columns}>
        <View style={[styles.picture, desktop && styles.left]}>
          <RecipePicture
            recipe={recipe}
            stock={stock}
            stickers={stickersOf({ match })}
            ratio={desktop ? 4 / 3 : 3 / 2}
          />
        </View>
        <View style={desktop && styles.right}>
          <AppText variant="title" headingLevel={1} style={!desktop && styles.title}>
            {recipe.title}
          </AppText>
          {recipe.description !== '' && (
            <AppText style={styles.description}>{recipe.description}</AppText>
          )}
          {recipe.source_url && (
            <Button
              variant="text"
              label={`From ${siteOf(recipe.source_url)}`}
              onPress={() => void Linking.openURL(recipe.source_url!)}
            />
          )}
          {conflicts.length > 0 && (
            <View style={styles.warning}>
              <ErrorNote>
                {conflicts
                  .map(
                    ({ restriction, found }) => `Contains ${found}. You told us: ${restriction}.`,
                  )
                  .join(' ')}
              </ErrorNote>
            </View>
          )}
          {lacks.length > 0 && (
            <View style={styles.lacks}>
              <AppText variant="strong">Not in your kitchen: {joinWords(lacks)}.</AppText>
              <Button
                variant="text"
                label="Ask for another way"
                href={{
                  pathname: '/cooking/ask',
                  params: { recipe: recipe.id, servings: String(servings) },
                }}
              />
              <Button variant="text" label="Change my kitchen" href="/settings/kitchen" />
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
          {eaten.calories !== null && (
            <View style={styles.serving}>
              <AppText variant="strong">{describeCalories(eaten)} in a serving</AppText>
              <Macros values={eaten} />
            </View>
          )}
          <View style={styles.actions}>
            <Button label={cooking ? 'Resume cooking' : 'Start cooking'} onPress={cook} />
            <Button
              variant="secondary"
              label="Add to my week"
              href={{ pathname: '/plan/add', params: { recipe: recipe.id } }}
            />
            <Button
              variant="text"
              label="I ate this"
              href={{ pathname: '/diary/add', params: { recipe: recipe.id } }}
            />
          </View>

          {reasons.length > 0 && (
            <Section title="Why this recipe">
              <View role="list" style={styles.reasons}>
                {reasons.map((reason) => (
                  <AppText key={reason} role="listitem">
                    {reason}
                  </AppText>
                ))}
              </View>
            </Section>
          )}
        </View>
      </View>

      <View style={desktop && styles.columns}>
        <View style={desktop && styles.left}>
          <Section
            title="Ingredients"
            aside={<AppText variant="label">{describeMatch(match)}</AppText>}
          >
            <View style={styles.servings}>
              <Stepper
                label="Servings"
                value={servings}
                min={1}
                max={MAX_SERVINGS}
                format={(value) => pluralize(value, 'serving')}
                onChange={setServings}
              />
            </View>
            {match.have > 0 && <HowMuch enough={enough} wanted={servings} />}
            {(
              [
                ['To buy', needed],
                ['At home', here],
              ] as const
            ).map(
              ([title, items]) =>
                items.length > 0 && (
                  <View key={title} style={styles.group}>
                    <AppText variant="strong" headingLevel={3}>
                      {title}
                    </AppText>
                    <ListCard label={title}>
                      {items.map((item) => (
                        <IngredientLine
                          key={item.id}
                          item={item}
                          stock={stock}
                          today={today}
                          limits={preferences}
                        />
                      ))}
                    </ListCard>
                  </View>
                ),
            )}
            {match.missing.length > 0 && (
              <View style={styles.buy}>
                <Button
                  label="Compare the cost at stores"
                  variant="secondary"
                  href={{
                    pathname: '/shopping/compare',
                    params: { recipe: recipe.id, servings: String(servings) },
                  }}
                />
                <BuyMissing secondary missing={match.missing} stock={stock} />
              </View>
            )}
          </Section>
        </View>
        <View style={desktop && styles.right}>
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
                    <AppText variant="strong" color="leaf">
                      {index + 1}
                    </AppText>
                  </View>
                  <AppText style={styles.stepText}>{step.text}</AppText>
                </View>
              ))}
            </View>
            <Button
              variant="secondary"
              label="Ask a question"
              href={{
                pathname: '/cooking/ask',
                params: { recipe: recipe.id, servings: String(servings) },
              }}
              style={styles.start}
            />
          </Section>

          <NutritionFacts recipe={recipe} />

          <Section title="Good to know">
            <View style={styles.notes}>
              {diets.length > 0 && (
                <AppText>Going by the ingredient names, this looks {joinWords(diets)}.</AppText>
              )}
              <AppText>
                If you have an allergy, check every label and ask about cross-contact. {brand.name}{' '}
                can&apos;t guarantee that a recipe is free of an allergen.
              </AppText>
              {photo && <PhotoCredit photo={photo} />}
              {!own && (
                <AppText variant="fine">
                  Written by AI and not tested in a kitchen. Salt, pepper and water aren&apos;t
                  counted.
                </AppText>
              )}
              {recipe.source === 'ai' && (
                <ReportAnswer what="recipe" content={describeRecipe(recipe)} />
              )}
            </View>
          </Section>
          {own && <DeleteRecipe recipe={recipe} onGone={props.onGone} />}
        </View>
      </View>
    </>
  );
}

/** Only for recipes people added themselves. Undo brings it back as it was. */
function DeleteRecipe({ recipe, onGone }: { recipe: Recipe; onGone: () => void }) {
  const toast = useToast();
  const remove = useDeleteRecipe();
  const add = useAddOwnRecipe();
  const { busy, run } = useBusy();

  async function putBack() {
    try {
      await add.mutateAsync(recipe);
    } catch {
      toast(requestErrorMessage('put that recipe back')(), { tone: 'error' });
    }
  }

  async function take() {
    try {
      await remove.mutateAsync(recipe.id);
    } catch {
      toast(requestErrorMessage('delete this recipe')(), { tone: 'error' });
      return;
    }
    onGone();
    toast('Recipe deleted', { action: { label: 'Undo', onPress: putBack } });
  }

  return (
    <Button
      variant="text"
      label="Delete this recipe"
      loading={busy}
      loadingLabel="Deleting"
      onPress={() => run(take)}
      style={styles.start}
    />
  );
}

/** How far the food at home goes, when that isn't what was asked for. */
function HowMuch({ enough, wanted }: { enough: Enough; wanted: number }) {
  const { servings, runsOut, unsure } = enough;
  if (servings === 0) return null;
  const more = servings >= MAX_SERVINGS ? 'at least ' : '';
  const first = joinWords(runsOut.slice(0, 2));
  return (
    <AppText style={styles.howMuch}>
      Your kitchen has enough for {more}
      {pluralize(servings, 'serving')}.
      {servings < wanted && first && ` After that you run out of ${first}.`}
      {unsure.length > 0 && ` Check how much ${joinWords(unsure)} you have.`}
    </AppText>
  );
}

/** The recipe as text, for a report about it. */
const describeRecipe = ({ title, description, ingredients, steps }: Recipe) =>
  JSON.stringify({
    title,
    description,
    ingredients: ingredients.map((item) => item.ingredient_name),
    steps: steps.map((step) => step.text),
  });

const joinWords = (words: readonly string[]) =>
  words
    .map((word) => word.toLowerCase())
    .join(', ')
    .replace(/, ([^,]*)$/, ' and $1');

const styles = StyleSheet.create({
  after: { marginTop: spacing.sm },
  start: { alignSelf: 'flex-start', marginTop: spacing.lg },
  reasons: { gap: spacing.xs },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  picture: { marginBottom: spacing.sm },
  columns: { flexDirection: 'row', gap: spacing.xxxl },
  left: { flex: 1, minWidth: 0 },
  right: { flex: 1.1, minWidth: 0 },
  description: { marginTop: spacing.xs },
  serving: { marginTop: spacing.lg, gap: spacing.xs },
  title: { marginTop: spacing.xl, marginBottom: spacing.xs },
  warning: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.clayTint,
  },
  lacks: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    alignItems: 'flex-start',
    borderRadius: radius.card,
    backgroundColor: colors.raised,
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
  howMuch: { marginBottom: spacing.lg },
  group: { gap: spacing.sm, marginBottom: spacing.lg },
  buy: { gap: spacing.xs, alignItems: 'flex-start' },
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
