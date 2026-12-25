import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { describeUnchecked } from '@/features/recipes/wishes';

/** What every recipe is checked against, where someone can see that it is right. */
export function Limits() {
  const { preferences } = useAccount();
  const { allergies, dietary_preferences: diets, disliked_ingredients: dislikes } = preferences;
  const lines = [
    ['Allergies', allergies],
    ['Diet', diets],
    ['Dislikes', dislikes],
  ] as const;
  const unchecked = describeUnchecked([...allergies, ...diets]);
  return (
    <View role="region" aria-label="Your allergies and diet" style={styles.limits}>
      <View style={styles.limitsHeading}>
        <AppText variant="strong">Your allergies and diet</AppText>
        <Button
          variant="text"
          label="Change"
          subject="allergies and diet"
          href="/settings/preferences"
        />
      </View>
      {lines.map(([label, foods]) => (
        <AppText key={label}>
          {label}: {foods.length > 0 ? foods.join(', ') : 'none'}
        </AppText>
      ))}
      {unchecked && <AppText variant="fine">{unchecked}</AppText>}
    </View>
  );
}

/** What leaves the app when someone asks for recipes or a plan. */
export function AiNote() {
  return (
    <AppText variant="fine">
      The food in your kitchen, your recipes, allergies, diet, tastes, food goals and what you told
      us about your kitchen are sent to Claude, an AI service from Anthropic. Your name isn&apos;t.
    </AppText>
  );
}

const styles = StyleSheet.create({
  limits: { gap: spacing.xs },
  limitsHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
