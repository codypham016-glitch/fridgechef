import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { CheckMark } from '@/components/common/check-mark';
import { Stepper } from '@/components/common/stepper';
import { Touchable } from '@/components/common/touchable';
import { colors, radius, spacing } from '@/constants/theme';
import { useCooking } from '@/features/cooking/cooking-provider';
import { toggleTicked, type CookingSession } from '@/features/cooking/session';
import type { MatchedIngredient } from '@/features/recipes/match';
import { formatAmount } from '@/features/recipes/units';
import { pluralize } from '@/utils/text';

/** Everything that goes in, to cross off while getting it out. */
export function CookingIngredients(props: {
  session: CookingSession;
  ingredients: readonly MatchedIngredient[];
}) {
  const { session } = props;
  const { update } = useCooking();
  return (
    <View style={styles.page}>
      <Stepper
        label="Servings"
        value={session.servings}
        min={1}
        max={20}
        format={(value) => pluralize(value, 'serving')}
        onChange={(servings) => update((current) => ({ ...current, servings }))}
      />
      <View role="group" aria-label="Ingredients" style={styles.card}>
        {props.ingredients.map((item) => {
          const ticked = session.ticked.includes(item.id);
          const name = item.is_essential
            ? item.ingredient_name
            : `${item.ingredient_name} (optional)`;
          const amount = formatAmount(item.needed, item.unit) ?? 'to taste';
          return (
            <Touchable
              key={item.id}
              role="checkbox"
              aria-checked={ticked}
              accessibilityLabel={`${name}, ${amount}`}
              onPress={() => update((current) => toggleTicked(current, item.id))}
              baseStyle={styles.row}
              hoverStyle={styles.active}
              pressedStyle={styles.active}
            >
              <CheckMark checked={ticked} />
              <AppText style={[styles.name, ticked && styles.ticked]}>{name}</AppText>
              <AppText variant="strong" style={styles.amount}>
                {amount}
              </AppText>
            </Touchable>
          );
        })}
      </View>
      {session.recipe.equipment.length > 0 && (
        <AppText variant="fine">Tools: {session.recipe.equipment.join(', ')}</AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: spacing.lg },
  card: { borderRadius: radius.card, backgroundColor: colors.raised, overflow: 'hidden' },
  row: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  active: { backgroundColor: colors.neutral },
  name: { flex: 1 },
  ticked: { color: colors.inkSoft, textDecorationLine: 'line-through' },
  amount: { flexShrink: 1, textAlign: 'right' },
});
