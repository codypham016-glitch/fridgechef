import type { LucideIcon } from 'lucide-react-native';
import Apple from 'lucide-react-native/icons/apple';
import Beef from 'lucide-react-native/icons/beef';
import Carrot from 'lucide-react-native/icons/carrot';
import Cookie from 'lucide-react-native/icons/cookie';
import Croissant from 'lucide-react-native/icons/croissant';
import CupSoda from 'lucide-react-native/icons/cup-soda';
import Droplet from 'lucide-react-native/icons/droplet';
import Egg from 'lucide-react-native/icons/egg';
import Fish from 'lucide-react-native/icons/fish';
import Leaf from 'lucide-react-native/icons/leaf';
import Milk from 'lucide-react-native/icons/milk';
import Package from 'lucide-react-native/icons/package';
import Snowflake from 'lucide-react-native/icons/snowflake';
import Utensils from 'lucide-react-native/icons/utensils';
import Wheat from 'lucide-react-native/icons/wheat';
import { StyleSheet, View } from 'react-native';

import { Fidget } from '@/components/common/motion';
import { foodColors, radius } from '@/constants/theme';
import { findDrawing, tintOf } from '@/features/inventory/food-picture';
import type { IngredientCategory } from '@/services/inventory';

import { FoodDrawing, type FoodMood } from './food-drawing';

/** Colors and a stand-in icon for each category. */
export const foodLooks: Record<
  IngredientCategory,
  { color: { tile: string; line: string }; icon: LucideIcon }
> = {
  fruits: { color: foodColors.peach, icon: Apple },
  vegetables: { color: foodColors.green, icon: Carrot },
  meat: { color: foodColors.rose, icon: Beef },
  seafood: { color: foodColors.blue, icon: Fish },
  dairy: { color: foodColors.blue, icon: Milk },
  eggs: { color: foodColors.butter, icon: Egg },
  grains: { color: foodColors.butter, icon: Wheat },
  pasta: { color: foodColors.butter, icon: Utensils },
  bread: { color: foodColors.peach, icon: Croissant },
  frozen_foods: { color: foodColors.blue, icon: Snowflake },
  condiments: { color: foodColors.rose, icon: Droplet },
  spices: { color: foodColors.green, icon: Leaf },
  beverages: { color: foodColors.blue, icon: CupSoda },
  snacks: { color: foodColors.peach, icon: Cookie },
  other: { color: foodColors.gray, icon: Package },
};

/** The tile a food lies on, in its own color, or that of its category when it has none. */
export function tileColor(name: string, category: IngredientCategory): string {
  const tint = tintOf(name);
  return tint ? foodColors[tint].tile : foodLooks[category].color.tile;
}

/**
 * The food itself when it can be drawn, or its category. Decorative: the name is always beside it.
 * Give it a `size` for a square, or leave that out to fill the parent's width.
 */
export function FoodPicture(props: {
  name: string;
  category: IngredientCategory;
  size?: number;
  mood?: FoodMood;
  /** Leaves room for a badge in the top corner. */
  badged?: boolean;
}) {
  const { name, size } = props;
  const drawing = findDrawing(name);
  const picture = drawing && (
    <FoodDrawing drawing={drawing} size={size ? size * 0.76 : 92} mood={props.mood} />
  );
  const { color, icon: Icon } = foodLooks[props.category];
  return (
    <View
      aria-hidden
      style={[
        styles.tile,
        { backgroundColor: tileColor(name, props.category) },
        size ? { width: size, height: size, borderRadius: radius.control } : styles.wide,
        props.badged && styles.badged,
      ]}
    >
      {picture && props.mood === 'worried' ? (
        <Fidget move="shiver" index={name.length % 5}>
          {picture}
        </Fidget>
      ) : picture ? (
        picture
      ) : (
        <Icon size={size ? size * 0.55 : 52} color={color.line} strokeWidth={1.75} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  wide: { width: '100%', height: 132 },
  badged: { paddingTop: 28 },
});
