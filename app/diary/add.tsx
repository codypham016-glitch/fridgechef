import { useLocalSearchParams, useRouter } from 'expo-router';
import Search from 'lucide-react-native/icons/search';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { ListCard, LoadingRows, Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { Stepper } from '@/components/common/stepper';
import { TextField } from '@/components/common/text-field';
import { useToast } from '@/components/common/toast';
import { AmountPicker } from '@/components/diary/amount-picker';
import { EatenSum } from '@/components/diary/eaten-sum';
import { FoodRow } from '@/components/diary/food-row';
import { MealChips, OtherDay, useDayAndMeal } from '@/components/diary/meal-choice';
import { OwnFood } from '@/components/diary/own-food';
import { QuickWays } from '@/components/diary/quick-ways';
import { spacing } from '@/constants/theme';
import {
  describeServings,
  eatenOfMine,
  eatenOfOwn,
  eatenOfProduct,
  eatenOfRecipe,
  mealForRecipe,
  oftenEaten,
  toNumber,
  type Eaten,
} from '@/features/diary/diary';
import {
  describeAmount,
  eatenOfDish,
  searchDishes,
  usualPortion,
  type Dish,
} from '@/features/diary/dishes';
import type { Amount } from '@/features/diary/meal-words';
import {
  useDeleteEntry,
  useDeleteMyFood,
  useDishes,
  useLately,
  useMyFoods,
  useProductNutrition,
  useSaveEntry,
  useSaveMyFood,
} from '@/features/diary/queries';
import { useRecipeCards } from '@/features/recipes/queries';
import { useBusy, useRequestId } from '@/hooks/use-busy';
import { useClose } from '@/hooks/use-close';
import { useDebounced } from '@/hooks/use-debounced';
import { useNow } from '@/hooks/use-now';
import type { LogSource, MealTime } from '@/services/food-log';
import type { MyFood } from '@/services/my-foods';
import type { Recipe } from '@/services/recipes';
import { requestErrorMessage } from '@/utils/errors';

type Found = {
  title: string;
  portion: string | null;
  eaten: Eaten;
  source: LogSource;
  is_estimate?: boolean;
};
type OnAdd = (found: Found) => Promise<void>;

/** What was tapped, waiting for its amount. */
type Picked =
  | { kind: 'dish'; dish: Dish }
  | { kind: 'mine'; food: MyFood }
  | { kind: 'recipe'; recipe: Recipe }
  | { kind: 'own'; title: string };

/** Writes down something eaten. One search finds foods, recipes and what someone saved themselves. */
export default function AddEatenScreen() {
  const params = useLocalSearchParams<{
    date?: string;
    meal?: string;
    recipe?: string;
    barcode?: string;
  }>();
  const router = useRouter();
  const { today } = useNow();
  const close = useClose('/diary');
  const toast = useToast();
  const save = useSaveEntry();
  const remove = useDeleteEntry();
  const saveMine = useSaveMyFood();
  const requests = useRequestId();
  const { cards } = useRecipeCards(today);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [text, setText] = useState('');
  const linked = cards?.find((card) => card.recipe.id === params.recipe)?.recipe;
  const recipe = picked?.kind === 'recipe' ? picked.recipe : linked;
  const { date, meal, setMeal } = useDayAndMeal(
    params,
    recipe && mealForRecipe(recipe.meals, new Date().getHours()),
  );

  async function write({ eaten, ...found }: Found): Promise<string> {
    const wish = JSON.stringify([date, meal, found, eaten]);
    const id = requests.idFor(wish);
    await save.mutateAsync({
      id,
      eaten_on: date,
      meal,
      ...found,
      title: found.title.slice(0, 200),
      portion: found.portion?.slice(0, 60) ?? null,
      ...eaten,
    });
    requests.done(wish);
    return id;
  }

  async function add(found: Found) {
    await write(found);
    toast(`${found.title} added`, {
      action: { label: 'See the day', onPress: () => router.navigate('/diary') },
    });
    close();
  }

  /** From the plus on a row. The list stays, for the next thing of the same meal. */
  async function addAtOnce(found: Found) {
    try {
      const id = await write(found);
      toast(`${found.title} added`, {
        action: {
          label: 'Undo',
          onPress: () =>
            remove.mutate(id, {
              onError: () => toast("We couldn't remove that.", { tone: 'error' }),
            }),
        },
      });
    } catch {
      toast(requestErrorMessage('save this')(), { tone: 'error' });
    }
  }

  const own = (title: string) => (
    <OwnFood
      title={title}
      onAdd={async (values, keep) => {
        const eaten = eatenOfOwn(values);
        const { calories, protein, carbs, fat } = eaten;
        const serving = values.serving || null;
        if (keep) {
          const wish = JSON.stringify(['mine', values]);
          await saveMine.mutateAsync({
            id: requests.idFor(wish),
            name: values.title,
            serving,
            calories,
            protein,
            carbs,
            fat,
          });
        }
        await add({ title: values.title, portion: serving, eaten, source: 'own' });
      }}
    />
  );

  const { barcode } = params;
  const open = picked !== null || barcode !== undefined || params.recipe !== undefined;
  return (
    <Screen onBack={picked ? () => setPicked(null) : close}>
      <AppText variant="title" headingLevel={1} style={styles.title}>
        What did you eat?
      </AppText>
      <OtherDay date={date} />
      <View style={styles.parts}>
        <MealChips meal={meal} onChange={setMeal} />
        {picked?.kind === 'dish' ? (
          <DishAmount key={picked.dish.id} dish={picked.dish} onAdd={add} />
        ) : picked?.kind === 'mine' ? (
          <MineAmount food={picked.food} onAdd={add} onGone={() => setPicked(null)} />
        ) : picked?.kind === 'own' ? (
          own(picked.title)
        ) : barcode ? (
          <Product barcode={barcode} onAdd={add} own={own('')} />
        ) : recipe ? (
          <RecipeAmount recipe={recipe} onAdd={add} />
        ) : open && !cards ? (
          <LoadingRows count={2} />
        ) : (
          <Find
            text={text}
            onChangeText={setText}
            meal={meal}
            recipes={cards?.map((card) => card.recipe) ?? []}
            onPick={setPicked}
            onAdd={addAtOnce}
            quickWays={
              <QuickWays
                date={date}
                meal={meal}
                onType={() => setPicked({ kind: 'own', title: '' })}
              />
            }
          />
        )}
      </View>
    </Screen>
  );
}

const MAX_MINE = 5;
const MAX_RECIPES = 4;

function Find(props: {
  text: string;
  onChangeText: (text: string) => void;
  meal: MealTime;
  recipes: readonly Recipe[];
  onPick: (picked: Picked) => void;
  onAdd: OnAdd;
  quickWays: ReactNode;
}) {
  const { onPick, onAdd } = props;
  const { today } = useNow();
  const dishes = useDishes();
  const mine = useMyFoods();
  const lately = useLately(today);
  const { busy, run } = useBusy();
  const text = useDebounced(props.text.trim(), 150);
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = (name: string) => words.every((word) => name.toLowerCase().includes(word));
  const searching = text.length >= 2;

  const again = searching ? [] : oftenEaten(lately.data ?? [], props.meal);
  const myFoods = (mine.data ?? []).filter(({ name }) => matches(name));
  const recipes = searching ? props.recipes.filter(({ title }) => matches(title)) : [];
  const found = searching && dishes.data ? searchDishes(dishes.data, text) : [];
  const nothing = searching && dishes.data && found.length + myFoods.length + recipes.length === 0;
  const adding = (entry: Found) => () => run(() => onAdd(entry));

  return (
    <>
      <TextField
        hideLabel
        label="Search foods and recipes"
        placeholder="Search foods and recipes"
        icon={Search}
        inputMode="search"
        value={props.text}
        onChangeText={props.onChangeText}
      />
      {!searching && props.quickWays}
      {again.length > 0 && (
        <Section title="Again" space="none">
          <ListCard label="Again">
            {again.map((entry) => (
              <FoodRow
                key={entry.id}
                title={entry.title}
                portion={entry.portion}
                calories={entry.calories}
                adding={busy}
                onAdd={adding({
                  title: entry.title,
                  portion: entry.portion,
                  source: entry.source,
                  is_estimate: entry.is_estimate,
                  eaten: {
                    calories: entry.calories,
                    protein: entry.protein,
                    carbs: entry.carbs,
                    fat: entry.fat,
                    is_partial: entry.is_partial,
                  },
                })}
              />
            ))}
          </ListCard>
        </Section>
      )}
      {myFoods.length > 0 && (
        <Section title="My foods" space="none">
          <ListCard label="My foods">
            {myFoods.slice(0, MAX_MINE).map((food) => (
              <FoodRow
                key={food.id}
                title={food.name}
                portion={food.serving}
                calories={food.calories}
                adding={busy}
                onOpen={() => onPick({ kind: 'mine', food })}
                onAdd={adding(mineFound(food, 1))}
              />
            ))}
          </ListCard>
        </Section>
      )}
      {recipes.length > 0 && (
        <Section title="Recipes" space="none">
          <ListCard label="Recipes">
            {recipes.slice(0, MAX_RECIPES).map((recipe) => (
              <FoodRow
                key={recipe.id}
                title={recipe.title}
                portion="1 serving"
                calories={eatenOfRecipe(recipe, 1).calories}
                adding={busy}
                onOpen={() => onPick({ kind: 'recipe', recipe })}
                onAdd={adding(recipeFound(recipe, 1))}
              />
            ))}
          </ListCard>
        </Section>
      )}
      {searching && dishes.isPending && <LoadingRows count={4} />}
      {dishes.isError && searching && (
        <ErrorNote>{requestErrorMessage('load the list of foods')()}</ErrorNote>
      )}
      {found.length > 0 && (
        <Section title="Foods" space="none">
          <ListCard label="Foods">
            {found.map((dish) => {
              const usual = dishFound(dish, usualPortion(dish), true);
              return (
                <FoodRow
                  key={dish.id}
                  title={dish.name}
                  portion={usual.portion}
                  calories={usual.eaten.calories}
                  adding={busy}
                  onOpen={() => onPick({ kind: 'dish', dish })}
                  onAdd={adding(usual)}
                />
              );
            })}
          </ListCard>
        </Section>
      )}
      {searching && (dishes.data || dishes.isError) && (
        <View style={styles.missing}>
          {nothing && <AppText>We don&apos;t have that one.</AppText>}
          <Button
            variant={nothing ? 'secondary' : 'text'}
            label="Not here? Type it in"
            onPress={() => onPick({ kind: 'own', title: text })}
            style={styles.start}
          />
        </View>
      )}
      {searching && (
        <AppText variant="fine">
          Food values come from the US Department of Agriculture. The amount is what people usually
          eat of it. Tap a name to change it.
        </AppText>
      )}
    </>
  );
}

const dishFound = (dish: Dish, amount: Amount, isEstimate: boolean): Found => ({
  title: dish.name,
  portion: describeAmount(amount.count, amount.portion),
  eaten: eatenOfDish(dish, amount.portion.grams * amount.count),
  source: 'food',
  is_estimate: isEstimate,
});

const recipeFound = (recipe: Recipe, servings: number): Found => ({
  title: recipe.title,
  portion: describeServings(servings),
  eaten: eatenOfRecipe(recipe, servings),
  source: 'recipe',
});

const mineFound = (food: MyFood, servings: number): Found => ({
  title: food.name,
  portion:
    servings === 1 && food.serving
      ? food.serving
      : food.serving
        ? describeAmount(servings, { label: food.serving, grams: 0 })
        : describeServings(servings),
  eaten: eatenOfMine(food, servings),
  source: 'own',
});

/** What the amount comes to, and the button that writes it down. */
function AddButton({ found, onAdd }: { found: Found | null; onAdd: OnAdd }) {
  const [state, setState] = useState<'idle' | 'saving' | 'failed'>('idle');
  async function press() {
    if (!found) return;
    setState('saving');
    try {
      await onAdd(found);
    } catch {
      setState('failed');
    }
  }
  return (
    <View style={styles.sum}>
      {found && <EatenSum eaten={found.eaten} />}
      {state === 'failed' && <ErrorNote>{requestErrorMessage('save this')()}</ErrorNote>}
      <Button
        label="Add it"
        disabled={!found}
        loading={state === 'saving'}
        loadingLabel="Adding"
        onPress={press}
        style={styles.start}
      />
    </View>
  );
}

function DishAmount({ dish, onAdd }: { dish: Dish; onAdd: OnAdd }) {
  const [amount, setAmount] = useState<Amount>(() => usualPortion(dish));
  return (
    <>
      <AppText variant="heading" headingLevel={2}>
        {dish.name}
      </AppText>
      <AmountPicker dish={dish} amount={amount} onChange={setAmount} />
      <AddButton found={dishFound(dish, amount, false)} onAdd={onAdd} />
    </>
  );
}

/** Servings, counted in halves. */
function Servings(props: {
  value: number;
  format: (servings: number) => string;
  onChange: (servings: number) => void;
}) {
  return (
    <Stepper
      label="How much of it?"
      value={props.value * 2}
      min={1}
      max={20}
      format={() => props.format(props.value)}
      onChange={(halves) => props.onChange(halves / 2)}
    />
  );
}

function RecipeAmount({ recipe, onAdd }: { recipe: Recipe; onAdd: OnAdd }) {
  const [servings, setServings] = useState(1);
  return (
    <>
      <AppText variant="heading" headingLevel={2}>
        {recipe.title}
      </AppText>
      <Servings value={servings} format={describeServings} onChange={setServings} />
      <AddButton found={recipeFound(recipe, servings)} onAdd={onAdd} />
    </>
  );
}

function MineAmount(props: { food: MyFood; onAdd: OnAdd; onGone: () => void }) {
  const { food, onAdd } = props;
  const [servings, setServings] = useState(1);
  const toast = useToast();
  const remove = useDeleteMyFood();
  const save = useSaveMyFood();

  async function take() {
    try {
      await remove.mutateAsync(food.id);
    } catch {
      toast("We couldn't remove that.", { tone: 'error' });
      return;
    }
    toast(`${food.name} removed from your foods`, {
      action: {
        label: 'Undo',
        onPress: () =>
          save.mutate(food, {
            onError: () => toast("We couldn't put that back.", { tone: 'error' }),
          }),
      },
    });
    props.onGone();
  }

  return (
    <>
      <AppText variant="heading" headingLevel={2}>
        {food.name}
      </AppText>
      <Servings
        value={servings}
        format={(count) => mineFound(food, count).portion ?? describeServings(count)}
        onChange={setServings}
      />
      <AddButton found={mineFound(food, servings)} onAdd={onAdd} />
      <Button
        variant="text"
        label="Remove from my foods"
        disabled={remove.isPending}
        onPress={take}
        style={styles.start}
      />
    </>
  );
}

const MAX_GRAMS = 5000;

function Product(props: { barcode: string; onAdd: OnAdd; own: ReactNode }) {
  const product = useProductNutrition(props.barcode);
  const [typed, setAmount] = useState<string | null>(null);
  if (product.isPending) return <LoadingRows count={2} />;
  if (!product.data) {
    return (
      <>
        <AppText>
          {product.isError
            ? "We couldn't reach the product database. You can copy the numbers from the label."
            : "Open Food Facts doesn't know what is in that product. You can copy the numbers from the label."}
        </AppText>
        {props.own}
      </>
    );
  }
  const { data } = product;
  const amount = typed ?? String(data.serving ?? 100);
  const value = toNumber(amount);
  const grams = value !== null && value > 0 && value <= MAX_GRAMS ? value : null;
  return (
    <>
      <AppText variant="heading" headingLevel={2}>
        {data.name}
      </AppText>
      <TextField
        label="How many grams or milliliters?"
        hint={data.serving ? `The label calls ${data.serving} one serving.` : undefined}
        inputMode="decimal"
        value={amount}
        onChangeText={setAmount}
      />
      <AddButton
        found={
          grams
            ? {
                title: data.name,
                portion: `${grams} g`,
                eaten: eatenOfProduct(data, grams),
                source: 'label',
              }
            : null
        }
        onAdd={props.onAdd}
      />
      <AppText variant="fine">
        From Open Food Facts, which volunteers copy from labels. Check it against yours.
      </AppText>
    </>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.sm },
  parts: { marginTop: spacing.lg, gap: spacing.lg },
  sum: { gap: spacing.lg },
  start: { alignSelf: 'flex-start' },
  missing: { gap: spacing.sm },
});
