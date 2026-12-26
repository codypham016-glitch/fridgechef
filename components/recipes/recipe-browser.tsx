import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { Disclosure } from '@/components/common/disclosure';
import { EmptyState, ErrorState } from '@/components/common/feedback';
import { Grid } from '@/components/common/grid';
import { LoadingRows, Section } from '@/components/common/list';
import { PillTabs } from '@/components/common/pill-tabs';
import { MyCuisines } from '@/components/cuisines/my-cuisines';
import { allCuisines, chosenCuisines } from '@/features/cuisines/cuisine-of';
import { useAccount } from '@/features/auth/use-account';
import { spacing } from '@/constants/theme';
import { usableFoods } from '@/features/inventory/freshness';
import { startersIn } from '@/features/inventory/starters';
import { goalLabel, goalOptions } from '@/features/nutrition/goals';
import {
  cardsWith,
  checkedDiets,
  filterCards,
  mealOptions,
  noFilters,
  rankCards,
  views,
  type Filters,
  type View as RecipeView,
} from '@/features/recipes/browse';
import { useRecipeCards } from '@/features/recipes/queries';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useNow } from '@/hooks/use-now';
import { requestErrorMessage } from '@/utils/errors';

import { PickFoods } from './pick-foods';
import { RecipeCard } from './recipe-card';
import { Usuals } from './usuals';
import { WhatsIn } from './whats-in';

const emptyMessages: Record<RecipeView, string> = {
  all: 'Get ideas from what you already have.',
  ready: 'Find something that needs no shopping.',
  almost: 'Nothing is one or two items away.',
  soon: 'Nothing here uses food due this week.',
  saved: 'Open a recipe and tap Save.',
};

/** One large, then full lines of two and of three. The photos of more would all load at once. */
const PAGE = 25;

/** Ideas and saved recipes, compared with the kitchen. */
export function RecipeBrowser({
  first = 'all',
  use,
}: {
  /** What is shown to begin with. */
  first?: RecipeView;
  /** The id of a food to cook with, chosen before coming here. */
  use?: string;
}) {
  const { today } = useNow();
  const { preferences } = useAccount();
  const { cards, stock, isError, isFetching, retry } = useRecipeCards(today);
  const wide = useBreakpoint() !== 'mobile';
  const [view, setView] = useState<RecipeView>(first);
  const [filters, setFilters] = useState(noFilters);
  const [chosen, setChosen] = useState<readonly string[]>(use ? [use] : []);
  const [filtering, setFiltering] = useState(false);
  const [pages, setPages] = useState(1);

  if (!cards || !stock) {
    return isError ? (
      <ErrorState
        message={requestErrorMessage('load your recipes')()}
        onRetry={retry}
        retrying={isFetching}
      />
    ) : (
      <LoadingRows count={4} />
    );
  }
  if (cards.length === 0) {
    return (
      <View>
        <EmptyState message={emptyMessages.all}>
          <Button label="Find recipes" href="/recipes/find" />
        </EmptyState>
        <Section title="What could it become?">
          <WhatsIn start={startersIn(usableFoods(stock, today))} />
        </Section>
      </View>
    );
  }
  const foods = stock.filter((food) => chosen.includes(food.id));
  // Sorting is stable, so of two that use as much of the chosen food the better match comes first.
  const shown = cardsWith(
    rankCards(filterCards(cards, view, filters), chosenCuisines(preferences)),
    foods,
  );
  const newIdeas = (
    <Button
      variant="secondary"
      label={foods.length > 0 ? 'Find new ideas with these' : 'Find new ideas'}
      href={{ pathname: '/recipes/find', params: { use: chosen.join(',') || undefined } }}
      style={styles.more}
    />
  );
  const visible = shown.slice(0, pages * PAGE);
  const active = describeFilters(filters);
  return (
    <View style={styles.page}>
      {foods.length === 0 && view === 'all' && !active && <Usuals cards={cards} />}
      {foods.length === 0 && view === 'all' && !active && <MyCuisines cards={cards} />}
      <PickFoods stock={stock} today={today} value={chosen} onChange={setChosen} />
      <PillTabs onSheet label="Show" options={views} value={view} onChange={setView} />
      <Disclosure
        label="Filter"
        value={active ?? undefined}
        open={filtering}
        onToggle={() => setFiltering(!filtering)}
      >
        <FilterFields value={filters} onChange={setFilters} />
      </Disclosure>
      {shown.length > 0 ? (
        <View style={styles.results}>
          <View role="list" aria-label="Best match">
            <RecipeCard card={shown[0]!} stock={stock} lead={wide ? 'beside' : 'stacked'} />
          </View>
          {visible.length > 1 && (
            <Grid large label="Recipes">
              {visible.slice(1).map((card) => (
                <RecipeCard key={card.recipe.id} card={card} stock={stock} />
              ))}
            </Grid>
          )}
          {shown.length > visible.length && (
            <Button
              variant="secondary"
              label={`Show more (${shown.length - visible.length} left)`}
              onPress={() => setPages(pages + 1)}
              style={styles.more}
            />
          )}
        </View>
      ) : foods.length > 0 ? (
        <EmptyState
          mood="worried"
          message={`No recipe here uses ${foods.length > 1 ? 'those' : 'that'}.`}
        />
      ) : active ? (
        <EmptyState mood="worried" message="No recipe matches those filters.">
          <Button variant="secondary" label="Clear filters" onPress={() => setFilters(noFilters)} />
        </EmptyState>
      ) : (
        <EmptyState message={emptyMessages[view]} />
      )}
      {newIdeas}
    </View>
  );
}

const ANY = 'any';
const timeOptions = [
  { value: ANY, label: 'Any' },
  { value: '15', label: 'Under 15 min' },
  { value: '30', label: 'Under 30 min' },
];

function FilterFields(props: { value: Filters; onChange: (value: Filters) => void }) {
  const { value, onChange } = props;
  return (
    <>
      <ChoiceChips
        label="Meal"
        options={[{ value: ANY, label: 'Any' }, ...mealOptions]}
        value={value.meal ?? ANY}
        onChange={(meal) => onChange({ ...value, meal: meal === ANY ? null : meal })}
      />
      <ChoiceChips
        label="Cuisine"
        options={[
          { value: ANY, label: 'Any' },
          ...allCuisines.map(({ id, label }) => ({ value: id, label })),
        ]}
        value={value.cuisine ?? ANY}
        onChange={(cuisine) => onChange({ ...value, cuisine: cuisine === ANY ? null : cuisine })}
      />
      <ChoiceChips
        label="Time"
        options={timeOptions}
        value={value.maxMinutes?.toString() ?? ANY}
        onChange={(minutes) =>
          onChange({ ...value, maxMinutes: minutes === ANY ? null : Number(minutes) })
        }
      />
      <ChoiceChips
        multiple
        label="Difficulty"
        options={[{ value: 'easy', label: 'Easy only' }]}
        value={value.easyOnly ? ['easy'] : []}
        onChange={(chosen) => onChange({ ...value, easyOnly: chosen.length > 0 })}
      />
      <ChoiceChips
        multiple
        label="Diet, going by ingredient names"
        options={checkedDiets.map((diet) => ({ value: diet, label: diet }))}
        value={value.diets}
        onChange={(diets) => onChange({ ...value, diets })}
      />
      <ChoiceChips
        multiple
        label="Food goals, estimated from the ingredients"
        options={goalOptions}
        value={value.goals}
        onChange={(goals) => onChange({ ...value, goals })}
      />
    </>
  );
}

/** What is switched on, readable while the filter is closed. Null when nothing is. */
function describeFilters(filters: Filters): string | null {
  const parts = [
    mealOptions.find((meal) => meal.value === filters.meal)?.label,
    allCuisines.find(({ id }) => id === filters.cuisine)?.label,
    filters.maxMinutes !== null && `under ${filters.maxMinutes} min`,
    filters.easyOnly && 'easy',
    ...filters.diets,
    ...filters.goals.map(goalLabel),
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : null;
}

const styles = StyleSheet.create({
  page: { gap: spacing.md },
  more: { alignSelf: 'center', marginTop: spacing.lg },
  results: { gap: spacing.lg, marginTop: spacing.sm },
});
