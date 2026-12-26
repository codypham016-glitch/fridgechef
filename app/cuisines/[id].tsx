import { useLocalSearchParams } from 'expo-router';
import Check from 'lucide-react-native/icons/check';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorState } from '@/components/common/feedback';
import { Grid } from '@/components/common/grid';
import { LoadingRows, Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { FoodPicture, tileColor } from '@/components/inventory/food-picture';
import { BuyMissing } from '@/components/recipes/buy-missing';
import { RecipeCard } from '@/components/recipes/recipe-card';
import { colors, radius, spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { useCookedMeals } from '@/features/cooking/queries';
import type { KnownCuisine } from '@/features/cuisines/cuisine-of';
import {
  basicsFor,
  describeProgress,
  dishesOf,
  findCuisine,
  progressIn,
} from '@/features/cuisines/cuisines';
import { useSpecialize } from '@/components/cuisines/use-specialize';
import { categoryOf, matchRecipe } from '@/features/recipes/match';
import { useRecipeCards } from '@/features/recipes/queries';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useClose } from '@/hooks/use-close';
import { useNow } from '@/hooks/use-now';
import type { StockItem } from '@/services/shopping';
import type { DateKey } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

/** One cuisine: what to cook next, what to keep at home, how it is done, and all its dishes. */
export default function CuisineScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const close = useClose('/cuisines');
  const { today } = useNow();
  const cuisine = findCuisine(id);
  const { cards, stock, isError, isFetching, retry } = useRecipeCards(today);

  if (!cuisine) {
    return (
      <Screen title="There is no such cuisine" onBack={close}>
        <Button label="See all cuisines" href="/cuisines" replace style={styles.start} />
      </Screen>
    );
  }
  return (
    <Screen
      wide
      title={cuisine.label}
      summary={cuisine.about}
      onBack={close}
      actions={<Specialize cuisine={cuisine} />}
    >
      {cards && stock ? (
        <CuisinePage
          cuisine={cuisine}
          dishes={dishesOf(cards, cuisine.id)}
          stock={stock}
          today={today}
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

function Specialize({ cuisine }: { cuisine: KnownCuisine }) {
  const { chosen, busy, toggle } = useSpecialize(cuisine.label);
  return (
    <Button
      variant={chosen ? 'secondary' : 'primary'}
      label={chosen ? 'Your cuisine' : 'Specialize in this'}
      subject={chosen ? `${cuisine.label}. Press to take it off your list` : cuisine.label}
      icon={chosen && <Check size={18} strokeWidth={3} color={colors.leaf} aria-hidden />}
      loading={busy}
      loadingLabel="Saving"
      onPress={toggle}
    />
  );
}

function CuisinePage(props: {
  cuisine: KnownCuisine;
  dishes: ReturnType<typeof dishesOf>;
  stock: readonly StockItem[];
  today: DateKey;
}) {
  const { cuisine, dishes, stock, today } = props;
  const size = useBreakpoint();
  const wide = size !== 'mobile';
  const { preferences } = useAccount();
  const { next, cooked, done } = progressIn(dishes, useCookedMeals().data ?? []);
  const basics = matchRecipe(
    basicsFor(cuisine, preferences),
    stock,
    today,
    1,
    preferences.always_home,
  );
  const rest = dishes.filter((card) => card !== next);
  return (
    <>
      {dishes.length > 0 && (
        <Section
          title={next ? (done > 0 ? 'Cook this next' : 'Start here') : 'You cooked them all'}
          space="none"
          aside={<AppText variant="label">{describeProgress(done, dishes.length)}</AppText>}
        >
          <View
            role="progressbar"
            aria-label={`${cuisine.label} dishes cooked`}
            aria-valuemin={0}
            aria-valuemax={dishes.length}
            aria-valuenow={done}
            style={styles.bar}
          >
            <View style={[styles.fill, { width: `${(100 * done) / dishes.length}%` }]} />
          </View>
          {next && (
            <View role="list" aria-label="Next dish">
              <RecipeCard card={next} stock={stock} lead={wide ? 'beside' : 'stacked'} />
            </View>
          )}
        </Section>
      )}

      <View style={size === 'desktop' && styles.columns}>
        {basics.ingredients.length > 0 && (
          <View style={size === 'desktop' && styles.half}>
            <Section title="Keep these at home">
              <View role="list" aria-label="Keep these at home" style={styles.basics}>
                {basics.ingredients.map(({ ingredient_name: name, status }) => {
                  const here = status !== 'missing' && status !== 'past';
                  const category = categoryOf(name, stock);
                  return (
                    <View
                      key={name}
                      role="listitem"
                      style={[styles.basic, { backgroundColor: tileColor(name, category) }]}
                    >
                      <FoodPicture name={name} category={category} size={64} />
                      <AppText variant="strong" style={styles.centered}>
                        {name}
                      </AppText>
                      <AppText variant="label" color={here ? 'leaf' : 'inkSoft'}>
                        {here ? 'At home' : 'To buy'}
                      </AppText>
                    </View>
                  );
                })}
              </View>
              <BuyMissing secondary missing={basics.missing} stock={stock} />
            </Section>
          </View>
        )}
        <View style={size === 'desktop' && styles.half}>
          <Section title="What makes the difference">
            <View style={styles.tips}>
              {cuisine.knowHow.map(([title, text]) => (
                <View key={title} style={styles.tip}>
                  <AppText variant="heading" headingLevel={3}>
                    {title}
                  </AppText>
                  <AppText>{text}</AppText>
                </View>
              ))}
            </View>
          </Section>
        </View>
      </View>

      {rest.length > 0 && (
        <Section title="From easy to hard">
          <Grid large label={`${cuisine.label} dishes`}>
            {rest.map((card) => (
              <RecipeCard
                key={card.recipe.id}
                card={card}
                stock={stock}
                cooked={cooked.has(card.recipe.id)}
              />
            ))}
          </Grid>
        </Section>
      )}
      <Button
        variant="secondary"
        label={`Find new ${cuisine.label} ideas`}
        href={{ pathname: '/recipes/find', params: { cuisine: cuisine.id } }}
        style={styles.more}
      />
    </>
  );
}

const styles = StyleSheet.create({
  start: { alignSelf: 'flex-start', marginTop: spacing.lg },
  bar: {
    height: 10,
    marginBottom: spacing.lg,
    overflow: 'hidden',
    borderRadius: radius.pill,
    backgroundColor: colors.rule,
  },
  fill: { height: '100%', borderRadius: radius.pill, backgroundColor: colors.leaf },
  columns: { flexDirection: 'row', gap: spacing.xxxl },
  half: { flex: 1, minWidth: 0 },
  basics: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  basic: {
    flexGrow: 1,
    flexBasis: '30%',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.card,
  },
  centered: { textAlign: 'center' },
  tips: { gap: spacing.lg },
  tip: { gap: 2 },
  more: { alignSelf: 'center', marginTop: spacing.xl },
});
