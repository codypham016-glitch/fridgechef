import { useMutation } from '@tanstack/react-query';
import { randomUUID } from 'expo-crypto';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { ErrorNote } from '@/components/common/feedback';
import { spacing } from '@/constants/theme';
import { reportContent, type ReportReason } from '@/services/reports';
import { requestErrorMessage } from '@/utils/errors';

const reasons: readonly { value: ReportReason; label: string }[] = [
  { value: 'unsafe', label: 'Unsafe to cook or eat' },
  { value: 'allergy', label: 'Ignores an allergy or diet' },
  { value: 'offensive', label: 'Offensive' },
  { value: 'wrong', label: "Doesn't make sense" },
  { value: 'other', label: 'Something else' },
];

/** Under everything AI wrote for someone. Google Play requires a way to report it inside the app. */
export function ReportAnswer({ what, content }: { what: 'recipe' | 'answer'; content: string }) {
  const [open, setOpen] = useState(false);
  const [id] = useState(randomUUID);
  const [reason, setReason] = useState<ReportReason | null>(null);
  const report = useMutation({ mutationFn: reportContent });

  if (report.isSuccess) return <AppText role="status">Thanks. We&apos;ll look at it.</AppText>;
  if (!open) {
    return <Button variant="text" label={`Report this ${what}`} onPress={() => setOpen(true)} />;
  }
  return (
    <View role="group" aria-label={`Report this ${what}`} style={styles.form}>
      <ChoiceChips
        label="What's wrong with it?"
        options={reasons}
        value={reason}
        onChange={setReason}
      />
      <AppText variant="fine">This {what} is sent with your report, so we can read it.</AppText>
      {report.isError && <ErrorNote>{requestErrorMessage('send your report')()}</ErrorNote>}
      <View style={styles.actions}>
        <Button
          variant="secondary"
          label="Send report"
          disabled={!reason}
          loading={report.isPending}
          loadingLabel="Sending"
          onPress={() => reason && report.mutate({ id, reason, content })}
        />
        <Button variant="text" label="Cancel" onPress={() => setOpen(false)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg, rowGap: spacing.sm },
});
