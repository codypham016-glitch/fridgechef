import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { Disclosure } from '@/components/common/disclosure';
import { EmptyState, ErrorState } from '@/components/common/feedback';
import { Grid } from '@/components/common/grid';
import { LoadingRows } from '@/components/common/list';
import { PillTabs } from '@/components/common/pill-tabs';
import { TabScreen } from '@/components/common/tab-screen';
import { RecipeCard } from '@/components/recipes/recipe-card';
import {
  checkedDiets,
  filterCards,
  mealOptions,
  noFilters,
  views,
  type Filters,
  type View as RecipeView,
} from '@/features/recipes/browse';
import { useRecipeCards } from '@/features/recipes/queries';
import { useNow } from '@/hooks/use-now';
import { requestErrorMessage } from '@/utils/errors';

const emptyMessages: Record<RecipeView, string> = {
  all: 'Get ideas from what you already have.',
  ready: 'Find something that needs no shopping.',
  almost: 'Nothing is one or two items away.',
  soon: 'Nothing here uses food due this week.',
  saved: 'Open a recipe and tap Save.',
};

/** Ideas and saved recipes, compared with the kitchen. The meal planner will join them here. */
export default function RecipesScreen() {
  const { today } = useNow();
  const { cards, stock, isError, isFetching, retry } = useRecipeCards(today);
  const [view, setView] = useState<RecipeView>('all');
  const [filters, setFilters] = useState(noFilters);
  const [filtering, setFiltering] = useState(false);
  const shown = cards && filterCards(cards, view, filters);
  const active = describeFilters(filters);

  return (
    <TabScreen
      title="Recipes"
      actions={<Button variant="accent" label="Find recipes" href="/recipes/find" />}
      tools={
        cards &&
        cards.length > 0 && (
          <PillTabs label="Show" options={views} value={view} onChange={setView} />
        )
      }
    >
      {!cards || !stock ? (
        isError ? (
          <ErrorState
            message={requestErrorMessage('load your recipes')()}
            onRetry={retry}
            retrying={isFetching}
          />
        ) : (
          <LoadingRows count={4} />
        )
      ) : cards.length === 0 ? (
        <EmptyState message={emptyMessages.all}>
          <Button label="Find recipes" href="/recipes/find" />
        </EmptyState>
      ) : (
        <>
          <Disclosure
            label="Filter"
            value={active ?? undefined}
            open={filtering}
            onToggle={() => setFiltering(!filtering)}
          >
            <FilterFields value={filters} onChange={setFilters} />
          </Disclosure>
          <View style={styles.list}>
            {shown!.length > 0 ? (
              <Grid large label="Recipes">
                {shown!.map((card) => (
                  <RecipeCard key={card.recipe.id} card={card} stock={stock} />
                ))}
              </Grid>
            ) : active ? (
              <EmptyState message="No recipe matches those filters.">
                <Button
                  variant="secondary"
                  label="Clear filters"
                  onPress={() => setFilters(noFilters)}
                />
              </EmptyState>
            ) : (
              <EmptyState message={emptyMessages[view]} />
            )}
          </View>
        </>
      )}
    </TabScreen>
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
    </>
  );
}

/** What is switched on, readable while the filter is closed. Null when nothing is. */
function describeFilters(filters: Filters): string | null {
  const parts = [
    mealOptions.find((meal) => meal.value === filters.meal)?.label,
    filters.maxMinutes !== null && `under ${filters.maxMinutes} min`,
    filters.easyOnly && 'easy',
    ...filters.diets,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : null;
}

const styles = StyleSheet.create({ list: { marginTop: 8 } });
