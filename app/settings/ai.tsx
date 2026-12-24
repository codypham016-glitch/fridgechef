import { StyleSheet, View } from 'react-native';

import { AiPermission, useAiAllowed } from '@/components/ai/ai-permission';
import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { Screen } from '@/components/common/screen';
import { useToast } from '@/components/common/toast';
import { spacing } from '@/constants/theme';
import { useSavePreferences } from '@/features/auth/use-account';
import { useClose } from '@/hooks/use-close';
import { requestErrorMessage } from '@/utils/errors';

export default function AiSettingsScreen() {
  const allowed = useAiAllowed();
  const save = useSavePreferences();
  const toast = useToast();
  const close = useClose('/profile');

  return (
    <Screen>
      <Button variant="text" label="Back" onPress={close} />
      <AppText variant="title" headingLevel={1} style={styles.title}>
        AI features
      </AppText>
      {allowed ? (
        <View style={styles.page}>
          <AppText>
            On. When you ask for recipes, a plan, an answer, or have a photo or list read, what is
            needed for it goes to Claude, an AI service from Anthropic. Your name and email
            don&apos;t.
          </AppText>
          <AppText>Turning this off keeps the recipes and plans you have.</AppText>
          {save.isError && <ErrorNote>{requestErrorMessage('save this')()}</ErrorNote>}
          <Button
            variant="secondary"
            label="Turn off AI features"
            loading={save.isPending}
            loadingLabel="Saving"
            onPress={() =>
              save.mutate(
                { ai_allowed_at: null },
                { onSuccess: () => toast('AI features are off') },
              )
            }
            style={styles.start}
          />
          <Button variant="text" label="Read the privacy policy" href="/privacy" />
        </View>
      ) : (
        <AiPermission onAllowed={() => toast('AI features are on')} onDecline={close} />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.sm, marginBottom: spacing.lg },
  page: { gap: spacing.lg },
  start: { alignSelf: 'flex-start' },
});
