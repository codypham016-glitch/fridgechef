import Utensils from 'lucide-react-native/icons/utensils';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { colors, foodColors, radius, spacing } from '@/constants/theme';
import { photoOf } from '@/features/recipes/photos';
import type { Recipe } from '@/services/recipes';

import { IngredientStickers, MealPhotoFrame, type Sticker } from './meal-picture';

const THUMB = 56;
const LINES = 5;

type Titled = Pick<Recipe, 'title'>;
type Pictured = Titled & {
  ingredients?: readonly { ingredient_name: string }[];
};

/**
 * The dish: a photograph when there is one that really shows it, with the food from this kitchen as
 * stickers on its edge. Without one, a handwritten card with its name. Never a drawing in the place of a
 * photo. Decorative, because the name is always beside it.
 */
export function RecipePicture(props: {
  recipe: Pictured;
  /** What goes in, to put on the photo. */
  stickers?: readonly Sticker[];
  /** Width divided by height. */
  ratio?: number;
}) {
  const { recipe, stickers = [], ratio = 4 / 3 } = props;
  const photo = photoOf(recipe.title);
  return (
    <View>
      <View style={styles.frame}>
        {photo ? (
          <MealPhotoFrame photo={photo} ratio={ratio} />
        ) : (
          <NameCard recipe={recipe} ratio={ratio} />
        )}
      </View>
      {photo && stickers.length > 0 && (
        <View style={styles.stickers}>
          <IngredientStickers foods={stickers} />
        </View>
      )}
    </View>
  );
}

/** A recipe card from a kitchen drawer, for a dish nobody has photographed. */
function NameCard({ recipe, ratio }: { recipe: Pictured; ratio: number }) {
  const foods = (recipe.ingredients ?? []).slice(0, LINES).map((item) => item.ingredient_name);
  return (
    <View aria-hidden style={[styles.drawer, { aspectRatio: ratio }]}>
      <View style={styles.card}>
        <View style={styles.redLine} />
        <AppText
          variant="heading"
          numberOfLines={2}
          maxFontSizeMultiplier={1.2}
          style={styles.title}
        >
          {recipe.title}
        </AppText>
        {foods.map((food) => (
          <View key={food} style={styles.line}>
            <AppText numberOfLines={1} maxFontSizeMultiplier={1.2}>
              {food}
            </AppText>
          </View>
        ))}
      </View>
    </View>
  );
}

/** The same at the size of a list row. */
export function RecipeThumb({ recipe }: { recipe: Titled; stock?: unknown }) {
  const photo = photoOf(recipe.title);
  return (
    <View style={styles.thumb}>
      {photo ? (
        <MealPhotoFrame photo={photo} height={THUMB} />
      ) : (
        <View aria-hidden style={styles.smallCard}>
          <View style={styles.redLine} />
          <Utensils size={24} color={colors.leaf} strokeWidth={2} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { borderRadius: radius.card, overflow: 'hidden' },
  stickers: { position: 'absolute', left: spacing.md, bottom: -14 },
  drawer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: foodColors.green.tile,
  },
  card: {
    width: '76%',
    height: '74%',
    paddingHorizontal: spacing.md,
    gap: spacing.xs + 2,
    overflow: 'hidden',
    borderRadius: spacing.sm,
    backgroundColor: colors.raised,
    transform: [{ rotate: '-3deg' }],
  },
  redLine: {
    alignSelf: 'stretch',
    height: 3,
    marginTop: spacing.md,
    backgroundColor: colors.orange,
  },
  title: { marginBottom: spacing.xs },
  line: { borderBottomWidth: 1.5, borderBottomColor: foodColors.blue.tile },
  thumb: {
    width: THUMB,
    height: THUMB,
    flexShrink: 0,
    borderRadius: radius.control,
    overflow: 'hidden',
  },
  smallCard: {
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: foodColors.green.tile,
  },
});
