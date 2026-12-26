import Utensils from 'lucide-react-native/icons/utensils';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Appear, Fidget } from '@/components/common/motion';
import { FoodDrawing } from '@/components/inventory/food-drawing';
import { tileColor } from '@/components/inventory/food-picture';
import { colors, foodColors, radius, spacing } from '@/constants/theme';
import { findDrawing } from '@/features/inventory/food-picture';
import { categoryOf } from '@/features/recipes/match';
import { photoOf } from '@/features/recipes/photos';
import type { Recipe } from '@/services/recipes';
import type { StockItem } from '@/services/shopping';

import { IngredientStickers, MealPhotoFrame, type Sticker } from './meal-picture';

const VISIBLE = 3;
const THUMB = 56;

function pickFoods(recipe: Recipe, stock: readonly StockItem[]) {
  const foods = recipe.ingredients.flatMap((item) => {
    const name = item.ingredient_name;
    const drawing = item.is_essential ? findDrawing(name) : null;
    return drawing ? [{ name, drawing, category: categoryOf(name, stock) }] : [];
  });
  const seasoning = (food: (typeof foods)[number]) =>
    food.category === 'condiments' || food.category === 'spices';
  const shown = [...foods.filter((food) => !seasoning(food)), ...foods.filter(seasoning)]
    .filter((food, index, all) => all.findIndex((one) => one.drawing === food.drawing) === index)
    .slice(0, VISIBLE);
  return { main: shown[0], shown };
}

/**
 * The dish: a photograph when there is one that really shows it, with the food from this kitchen as
 * stickers on its edge. Without one, a drawing of what goes in, which never pretends to be the
 * finished dish. Decorative, because the name is always beside it.
 */
export function RecipePicture(props: {
  recipe: Recipe;
  stock: readonly StockItem[];
  /** What goes in, to put on the photo. */
  stickers?: readonly Sticker[];
  /** Width divided by height. */
  ratio?: number;
}) {
  const { recipe, stock, stickers = [], ratio = 4 / 3 } = props;
  const photo = photoOf(recipe.title);
  if (!photo) return <DrawnDish recipe={recipe} stock={stock} ratio={ratio} />;
  return (
    <View>
      <View style={styles.frame}>
        <MealPhotoFrame photo={photo} ratio={ratio} />
      </View>
      {stickers.length > 0 && (
        <View style={styles.stickers}>
          <IngredientStickers foods={stickers} />
        </View>
      )}
    </View>
  );
}

function DrawnDish(props: { recipe: Recipe; stock: readonly StockItem[]; ratio: number }) {
  const { main, shown } = pickFoods(props.recipe, props.stock);
  // Three side by side must also fit a narrow card.
  const [width, setWidth] = useState(240);
  const room = (width - 2 * spacing.xl - (VISIBLE - 1) * spacing.sm) / VISIBLE;
  const size = Math.min((width / props.ratio) * 0.5, room);
  return (
    <View
      aria-hidden
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={[
        styles.tile,
        styles.frame,
        {
          aspectRatio: props.ratio,
          backgroundColor: main ? tileColor(main.name, main.category) : foodColors.gray.tile,
        },
      ]}
    >
      {/* A plate, so it reads as a meal and not as a shopping list. */}
      <View
        style={[
          styles.plate,
          { width: (width / props.ratio) * 0.84, height: (width / props.ratio) * 0.84 },
        ]}
      />
      {shown.length === 0 && (
        <Utensils size={size * 0.7} color={colors.inkSoft} strokeWidth={1.5} />
      )}
      {shown.map((food, index) => (
        <Appear key={food.name} from="pop" index={index * 2 + 2}>
          <Fidget move="hop" index={index}>
            <FoodDrawing drawing={food.drawing} size={size} mood="happy" />
          </Fidget>
        </Appear>
      ))}
    </View>
  );
}

/** The same at the size of a list row. */
export function RecipeThumb(props: { recipe: Recipe; stock: readonly StockItem[] }) {
  const { main } = pickFoods(props.recipe, props.stock);
  const photo = photoOf(props.recipe.title);
  if (photo) {
    return (
      <View style={styles.thumb}>
        <MealPhotoFrame photo={photo} height={THUMB} />
      </View>
    );
  }
  const size = THUMB * 0.76;
  return (
    <View
      aria-hidden
      style={[
        styles.tile,
        styles.thumb,
        { backgroundColor: main ? tileColor(main.name, main.category) : foodColors.gray.tile },
      ]}
    >
      {main ? (
        <FoodDrawing drawing={main.drawing} size={size} />
      ) : (
        <Utensils size={size * 0.8} color={colors.inkSoft} strokeWidth={1.5} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { borderRadius: radius.card, overflow: 'hidden' },
  stickers: { position: 'absolute', left: spacing.md, bottom: -14 },
  thumb: {
    width: THUMB,
    height: THUMB,
    flexShrink: 0,
    borderRadius: radius.control,
    overflow: 'hidden',
  },
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  plate: {
    position: 'absolute',
    borderRadius: radius.pill,
    borderWidth: 10,
    borderColor: colors.white,
    backgroundColor: colors.paper,
  },
});
