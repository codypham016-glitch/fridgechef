import { brand } from '@/constants/brand';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { colors, radius, spacing } from '@/constants/theme';
import { useAccount, useSavePreferences } from '@/features/auth/use-account';
import { requestErrorMessage } from '@/utils/errors';

export const useAiAllowed = () => useAccount().preferences.ai_allowed_at !== null;

/**
 * Asks before anything goes to the AI provider. Apple requires it, and the server checks the answer
 * too. Say here exactly what is sent, and keep it the same as features/legal/privacy.ts.
 */
export function AiPermission(props: { onAllowed?: () => void; onDecline: () => void }) {
  const save = useSavePreferences();

  async function allow() {
    try {
      await save.mutateAsync({ ai_allowed_at: new Date().toISOString() });
    } catch {
      return;
    }
    props.onAllowed?.();
  }

  return (
    <View role="region" aria-label="Use AI features?" style={styles.panel}>
      <AppText variant="heading" headingLevel={2}>
        Use AI features?
      </AppText>
      <AppText>
        Recipes, plans, answers and photo reading are written by Claude, an AI service from
        Anthropic. When you use one of them, {brand.name} sends Anthropic what it needs:
      </AppText>
      <View role="list" style={styles.list}>
        <AppText role="listitem">{'\u2022'} the food in your kitchen and your recipes</AppText>
        <AppText role="listitem">
          {'\u2022'} your allergies, diet, tastes, food goals and cooking experience
        </AppText>
        <AppText role="listitem">
          {'\u2022'} your appliances, what you always have, and what you wrote about your kitchen
        </AppText>
        <AppText role="listitem">
          {'\u2022'} what you type, and photos you choose to have read
        </AppText>
      </View>
      <AppText>
        Your name and email are never sent. You can turn this off in Profile at any time. Everything
        else in {brand.name} works without it.
      </AppText>
      {save.isError && <ErrorNote>{requestErrorMessage('save this')()}</ErrorNote>}
      <View style={styles.actions}>
        <Button
          label="Allow"
          subject="AI features"
          loading={save.isPending}
          loadingLabel="Saving"
          onPress={allow}
        />
        <Button variant="secondary" label="Not now" onPress={props.onDecline} />
      </View>
      <Button variant="text" label="Read the privacy policy" href="/privacy" />
    </View>
  );
}

/** Shows `children` once someone has allowed AI, and asks first when they haven't. */
export function AiGate(props: { onDecline: () => void; children: ReactNode }) {
  return useAiAllowed() ? props.children : <AiPermission onDecline={props.onDecline} />;
}

const styles = StyleSheet.create({
  panel: {
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
  },
  list: { gap: spacing.xs },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});
