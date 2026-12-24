import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Logo } from '@/components/common/logo';
import { Screen } from '@/components/common/screen';
import { FoodPicture } from '@/components/inventory/food-picture';
import { SiteLinks } from '@/components/site/site-page';
import { colors, spacing } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import type { IngredientCategory } from '@/services/inventory';

export const foods: readonly [string, IngredientCategory][] = [
  ['Tomato', 'vegetables'],
  ['Lemon', 'fruits'],
  ['Egg', 'eggs'],
  ['Salmon', 'seafood'],
  ['Basil', 'spices'],
  ['Milk', 'dairy'],
  ['Carrot', 'vegetables'],
  ['Pasta', 'pasta'],
  ['Strawberry', 'fruits'],
  ['Mushroom', 'vegetables'],
  ['Cheddar', 'dairy'],
  ['Avocado', 'fruits'],
];

/** Signed-out pages: the logo above the form, and on desktop a shelf of food beside them. */
export function AuthLayout(props: { title: string; children: ReactNode }) {
  const desktop = useBreakpoint() === 'desktop';
  return (
    <View style={styles.spread}>
      {desktop && (
        <View role="complementary" aria-label="About FridgeChef" style={styles.panel}>
          <View style={styles.foods}>
            {foods.map(([name, category]) => (
              <FoodPicture key={name} name={name} category={category} size={112} />
            ))}
          </View>
          <AppText variant="title" color="white" style={styles.promise}>
            Everything in your kitchen, working together.
          </AppText>
        </View>
      )}
      <View style={styles.form}>
        <Screen>
          <View style={styles.logo}>
            <Logo width={desktop ? 240 : 200} />
          </View>
          <AppText variant="title" headingLevel={1}>
            {props.title}
          </AppText>
          <View style={styles.fields}>{props.children}</View>
          <SiteLinks />
        </Screen>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  spread: { flex: 1, flexDirection: 'row', backgroundColor: colors.paper },
  panel: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.xxxl,
    padding: spacing.xxxl,
    backgroundColor: colors.forest,
  },
  foods: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, maxWidth: 490 },
  promise: { maxWidth: 420 },
  form: { flex: 1 },
  logo: { alignItems: 'center', marginBottom: spacing.xl },
  fields: { marginTop: spacing.lg, gap: spacing.lg },
});
