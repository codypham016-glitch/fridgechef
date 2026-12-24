import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { useToast } from '@/components/common/toast';
import { colors, radius, spacing } from '@/constants/theme';
import { useCooking } from '@/features/cooking/cooking-provider';

/** The way back to a recipe that is still cooking. */
export function NowCooking() {
  const { session, stop, restore } = useCooking();
  const toast = useToast();
  if (!session) return null;
  const { recipe, step } = session;
  const count = recipe.steps.length;

  function end() {
    const ended = stop();
    toast(`Stopped cooking ${recipe.title}`, {
      action: { label: 'Undo', onPress: () => ended && restore(ended) },
    });
  }

  return (
    <View role="region" aria-label="Now cooking" style={styles.card}>
      <View style={styles.text}>
        <AppText variant="label">
          {step >= count ? 'Ready to eat' : `Step ${step + 1} of ${count}`}
        </AppText>
        <AppText variant="heading" headingLevel={2}>
          {recipe.title}
        </AppText>
      </View>
      <View style={styles.actions}>
        <Button
          label="Resume cooking"
          href={{ pathname: '/cooking/[id]', params: { id: recipe.id } }}
        />
        <Button variant="text" label="Stop" subject="cooking" onPress={end} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: spacing.xl,
    padding: spacing.lg,
    gap: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
  },
  text: { gap: 2 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg, rowGap: spacing.sm },
});
