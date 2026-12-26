import { useLocalSearchParams, useRouter } from 'expo-router';
import ScanBarcode from 'lucide-react-native/icons/scan-barcode';
import Search from 'lucide-react-native/icons/search';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { ErrorNote } from '@/components/common/feedback';
import { ListCard, ListRow, LoadingRows } from '@/components/common/list';
import { PillTabs } from '@/components/common/pill-tabs';
import { Screen } from '@/components/common/screen';
import { Stepper } from '@/components/common/stepper';
import { TextField } from '@/components/common/text-field';
import { useToast } from '@/components/common/toast';
import { Macros } from '@/components/diary/day-total';
import { FoodPicture } from '@/components/inventory/food-picture';
import { RecipeThumb } from '@/components/recipes/recipe-picture';
import { colors, spacing } from '@/constants/theme';
import {
  describeCalories,
  describePortion,
  describeServings,
  eatenOfFood,
  eatenOfOwn,
  eatenOfProduct,
  eatenOfRecipe,
  isMealTime,
  mealAt,
  mealForRecipe,
  mealTimes,
  ownEntrySchema,
  searchFoods,
  toNumber,
  unitsFor,
  type Eaten,
  type FoodUnit,
} from '@/features/diary/diary';
import { useProductNutrition, useSaveEntry } from '@/features/diary/queries';
import { useRecipeCards } from '@/features/recipes/queries';
import { useRequestId } from '@/hooks/use-busy';
import { useClose } from '@/hooks/use-close';
import { useForm } from '@/hooks/use-form';
import { useNow } from '@/hooks/use-now';
import type { LogSource, MealTime } from '@/services/food-log';
import type { Recipe } from '@/services/recipes';
import type { StockItem } from '@/services/shopping';
import { formatDate, isDateKey } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

const ways = [
  { value: 'recipe', label: 'A recipe' },
  { value: 'food', label: 'A food' },
  { value: 'own', label: 'Something else' },
] as const;
type Way = (typeof ways)[number]['value'];

type Found = { title: string; portion: string | null; eaten: Eaten; source: LogSource };

/** Writes down something eaten: a recipe, one food, a scanned package, or words and a number. */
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
  const requests = useRequestId();
  const { cards, stock } = useRecipeCards(today);
  const [way, setWay] = useState<Way>('recipe');
  const date = params.date && isDateKey(params.date) && params.date <= today ? params.date : today;
  const recipe = cards?.find((card) => card.recipe.id === params.recipe)?.recipe;
  const hour = new Date().getHours();
  const usual = recipe ? mealForRecipe(recipe.meals, hour) : mealAt(hour);
  const [chosenMeal, setMeal] = useState<MealTime | null>(
    isMealTime(params.meal) ? params.meal : null,
  );
  const meal = chosenMeal ?? usual;

  async function add({ title, portion, eaten, source }: Found) {
    const wish = JSON.stringify([date, meal, title, portion, eaten]);
    await save.mutateAsync({
      id: requests.idFor(wish),
      eaten_on: date,
      meal,
      title: title.slice(0, 200),
      portion,
      source,
      ...eaten,
    });
    requests.done(wish);
    toast(`${title} added`, {
      action: { label: 'See the day', onPress: () => router.navigate('/diary') },
    });
    close();
  }

  const barcode = params.barcode ?? null;
  return (
    <Screen onBack={close}>
      <AppText variant="title" headingLevel={1} style={styles.title}>
        What did you eat?
      </AppText>
      {date !== today && (
        <AppText style={styles.day}>
          {formatDate(date, { weekday: 'long', month: 'long', day: 'numeric' })}
        </AppText>
      )}
      <View style={styles.parts}>
        <ChoiceChips
          hideLabel
          label="Meal"
          options={mealTimes.map(({ value, label }) => ({
            value,
            label: value === 'snack' ? 'Snack' : label,
          }))}
          value={meal}
          onChange={setMeal}
        />
        {barcode ? (
          <Product barcode={barcode} onAdd={add} />
        ) : params.recipe ? (
          recipe ? (
            <RecipePortion recipe={recipe} onAdd={add} />
          ) : (
            <LoadingRows count={2} />
          )
        ) : (
          <>
            <PillTabs onSheet label="Kind" options={ways} value={way} onChange={setWay} />
            {way === 'recipe' && (
              <RecipeSearch
                recipes={cards?.map((card) => card.recipe)}
                stock={stock ?? []}
                onChoose={(id) => router.setParams({ recipe: id })}
              />
            )}
            {way === 'food' && (
              <>
                <FoodSearch onAdd={add} />
                <Button
                  variant="secondary"
                  icon={<ScanBarcode size={20} color={colors.ink} aria-hidden />}
                  label="Scan a package"
                  href={{ pathname: '/ingredients/scan', params: { for: 'diary', date, meal } }}
                  style={styles.start}
                />
              </>
            )}
            {way === 'own' && <OwnWords onAdd={add} />}
          </>
        )}
      </View>
    </Screen>
  );
}

type OnAdd = (found: Found) => Promise<void>;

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
      {found && (
        <View aria-live="polite" style={styles.values}>
          <AppText variant="heading">{describeCalories(found.eaten)}</AppText>
          {found.eaten.calories !== null && (
            <Macros values={found.eaten} atLeast={found.eaten.is_partial} />
          )}
        </View>
      )}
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

function RecipePortion({ recipe, onAdd }: { recipe: Recipe; onAdd: OnAdd }) {
  // Half servings, counted in halves.
  const [halves, setHalves] = useState(2);
  const servings = halves / 2;
  const eaten = eatenOfRecipe(recipe, servings);
  const portion =
    servings % 1 === 0
      ? describeServings(servings)
      : servings < 1
        ? 'Half a serving'
        : `${servings} servings`;
  return (
    <>
      <AppText variant="heading" headingLevel={2}>
        {recipe.title}
      </AppText>
      <Stepper
        label="How much of it?"
        value={halves}
        min={1}
        max={20}
        format={() => portion}
        onChange={setHalves}
      />
      <AddButton found={{ title: recipe.title, portion, eaten, source: 'recipe' }} onAdd={onAdd} />
    </>
  );
}

function RecipeSearch(props: {
  recipes: readonly Recipe[] | undefined;
  stock: readonly StockItem[];
  onChoose: (id: string) => void;
}) {
  const [text, setText] = useState('');
  if (!props.recipes) return <LoadingRows count={4} />;
  const words = text.trim().toLowerCase();
  const found = props.recipes
    .filter((recipe) => recipe.title.toLowerCase().includes(words))
    .sort((a, b) => Number(b.is_favorite) - Number(a.is_favorite))
    .slice(0, 8);
  return (
    <View style={styles.search}>
      <TextField
        hideLabel
        label="Search recipes"
        placeholder="Search recipes"
        icon={Search}
        inputMode="search"
        value={text}
        onChangeText={setText}
      />
      {found.length === 0 ? (
        <AppText>No recipe has that name.</AppText>
      ) : (
        <View role="list" aria-label="Recipes">
          {found.map((recipe) => (
            <ListRow
              key={recipe.id}
              title={recipe.title}
              start={<RecipeThumb recipe={recipe} stock={props.stock} />}
              onPress={() => props.onChoose(recipe.id)}
            />
          ))}
        </View>
      )}
    </View>
  );
}

function FoodSearch({ onAdd }: { onAdd: OnAdd }) {
  const [text, setText] = useState('');
  const [name, setName] = useState<string | null>(null);
  if (name) {
    return (
      <>
        <View style={styles.food}>
          <FoodPicture name={name} category="other" size={64} />
          <AppText variant="heading" headingLevel={2}>
            {name}
          </AppText>
          <Button variant="text" label="Change" subject="food" onPress={() => setName(null)} />
        </View>
        <FoodPortion key={name} name={name} onAdd={onAdd} />
      </>
    );
  }
  const found = searchFoods(text);
  return (
    <View style={styles.search}>
      <TextField
        hideLabel
        label="Search foods"
        placeholder="Apple, rice, salmon"
        icon={Search}
        inputMode="search"
        value={text}
        onChangeText={setText}
      />
      {found.length > 0 && (
        <ListCard label="Foods">
          {found.map((food) => (
            <ListRow
              key={food}
              title={food}
              start={<FoodPicture name={food} category="other" size={44} />}
              onPress={() => setName(food)}
            />
          ))}
        </ListCard>
      )}
      {text.trim().length >= 2 && found.length === 0 && (
        <AppText>
          We have no numbers for that. Scan its package, or choose &quot;Something else&quot;.
        </AppText>
      )}
      <AppText variant="fine">
        These are values for raw food from the US Department of Agriculture.
      </AppText>
    </View>
  );
}

function FoodPortion({ name, onAdd }: { name: string; onAdd: OnAdd }) {
  const units = unitsFor(name);
  const [unit, setUnit] = useState<FoodUnit>(units[0]?.value ?? 'g');
  const [amount, setAmount] = useState(units[0]?.value === '' ? '1' : '100');
  const quantity = readAmount(amount);
  return (
    <>
      <TextField label="How much?" inputMode="decimal" value={amount} onChangeText={setAmount} />
      <ChoiceChips hideLabel label="Unit" options={units} value={unit} onChange={setUnit} />
      <AddButton
        found={
          quantity
            ? {
                title: name,
                portion: describePortion(quantity, unit),
                eaten: eatenOfFood(name, quantity, unit),
                source: 'food',
              }
            : null
        }
        onAdd={onAdd}
      />
    </>
  );
}

const MAX_AMOUNT = 5000;
function readAmount(text: string): number | null {
  const value = toNumber(text);
  return value !== null && value > 0 && value <= MAX_AMOUNT ? value : null;
}

function Product({ barcode, onAdd }: { barcode: string; onAdd: OnAdd }) {
  const product = useProductNutrition(barcode);
  const [typed, setAmount] = useState<string | null>(null);
  if (product.isPending) return <LoadingRows count={2} />;
  if (!product.data) {
    return (
      <>
        <AppText>
          {product.isError
            ? "We couldn't reach the product database. You can type it in from the label."
            : "Open Food Facts doesn't know what is in that product. You can type it in from the label."}
        </AppText>
        <OwnWords onAdd={onAdd} />
      </>
    );
  }
  const { data } = product;
  const amount = typed ?? String(data.serving ?? 100);
  const grams = readAmount(amount);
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
        onAdd={onAdd}
      />
      <AppText variant="fine">
        From Open Food Facts, which volunteers copy from labels. Check it against yours.
      </AppText>
    </>
  );
}

function OwnWords({ onAdd }: { onAdd: OnAdd }) {
  const form = useForm({
    schema: ownEntrySchema,
    initial: { title: '', calories: '', protein: '', carbs: '', fat: '' },
    describeError: requestErrorMessage('save this'),
    onSubmit: (values) =>
      onAdd({ title: values.title, portion: null, eaten: eatenOfOwn(values), source: 'own' }),
  });
  const { values, errors, set } = form;
  return (
    <>
      <TextField
        label="What was it?"
        placeholder="Slice of pizza at work"
        value={values.title}
        onChangeText={(value) => set('title', value)}
        error={errors.title}
        onSubmitEditing={form.submit}
      />
      <TextField
        label="Calories"
        hint="Optional. Leave it blank when you don't know."
        inputMode="decimal"
        value={values.calories}
        onChangeText={(value) => set('calories', value)}
        error={errors.calories}
        onSubmitEditing={form.submit}
      />
      <View style={styles.three}>
        {(
          [
            ['protein', 'Protein, g'],
            ['carbs', 'Carbs, g'],
            ['fat', 'Fat, g'],
          ] as const
        ).map(([key, label]) => (
          <View key={key} style={styles.third}>
            <TextField
              label={label}
              inputMode="decimal"
              value={values[key]}
              onChangeText={(value) => set(key, value)}
              error={errors[key]}
              onSubmitEditing={form.submit}
            />
          </View>
        ))}
      </View>
      {form.formError && <ErrorNote>{form.formError}</ErrorNote>}
      <Button
        label="Add it"
        loading={form.submitting}
        loadingLabel="Adding"
        onPress={form.submit}
        style={styles.start}
      />
    </>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.sm },
  day: { marginTop: spacing.xs },
  parts: { marginTop: spacing.lg, gap: spacing.lg },
  search: { gap: spacing.md },
  food: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
  sum: { gap: spacing.lg },
  values: { gap: spacing.xs },
  start: { alignSelf: 'flex-start' },
  three: { flexDirection: 'row', gap: spacing.md },
  third: { flex: 1, minWidth: 0 },
});
