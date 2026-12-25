import Utensils from 'lucide-react-native/icons/utensils';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Appear, Fidget } from '@/components/common/motion';
import { FoodDrawing } from '@/components/inventory/food-drawing';
import { tileColor } from '@/components/inventory/food-picture';
import { colors, foodColors, radius, spacing } from '@/constants/theme';
import { findDrawing } from '@/features/inventory/food-picture';
import { categoryOf } from '@/features/recipes/match';
import type { Recipe } from '@/services/recipes';
import type { StockItem } from '@/services/shopping';

const VISIBLE = 3;
const THUMB = 48;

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
 * What goes into a recipe, drawn together: its first few main ingredients. It never pretends to show
 * the finished dish. Decorative, because the name is always beside it.
 */
export function RecipePicture(props: {
  recipe: Recipe;
  stock: readonly StockItem[];
  height: number;
}) {
  const { main, shown } = pickFoods(props.recipe, props.stock);
  // Three side by side must also fit a narrow card.
  const [width, setWidth] = useState(Infinity);
  const room = (width - 2 * spacing.lg - (VISIBLE - 1) * spacing.md) / VISIBLE;
  const size = Math.min(props.height * 0.56, room);
  return (
    <View
      aria-hidden
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      style={[
        styles.tile,
        {
          height: props.height,
          backgroundColor: main ? tileColor(main.name, main.category) : foodColors.gray.tile,
        },
      ]}
    >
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

/** The same at the size of a list row: only the main ingredient. */
export function RecipeThumb(props: { recipe: Recipe; stock: readonly StockItem[] }) {
  const { main } = pickFoods(props.recipe, props.stock);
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
  thumb: { width: THUMB, height: THUMB, flexShrink: 0, borderRadius: radius.control },
  tile: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    overflow: 'hidden',
  },
});
