import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { ErrorNote } from '@/components/common/feedback';
import { useToast } from '@/components/common/toast';
import { spacing } from '@/constants/theme';
import { wasteReasonOptions } from '@/features/inventory/options';
import { useDiscardIngredient, useRemoveIngredient } from '@/features/inventory/queries';
import type { Ingredient, WasteReason } from '@/services/inventory';
import { requestErrorMessage } from '@/utils/errors';

import { useMarkUsed } from './use-mark-used';

type Confirming = 'discard' | 'remove' | null;

/** The three ways an ingredient leaves the kitchen: used, thrown away, or added by mistake. */
export function IngredientOutcome(props: { ingredient: Ingredient; onDone: () => void }) {
  const { ingredient } = props;
  const toast = useToast();
  const used = useMarkUsed();
  const discard = useDiscardIngredient();
  const remove = useRemoveIngredient();
  const [confirming, setConfirming] = useState<Confirming>(null);
  const [reason, setReason] = useState<WasteReason | null>(null);
  const [error, setError] = useState<string | null>(null);
  const failure = error ?? used.error;
  const busy = used.savingId !== null || discard.isPending || remove.isPending;

  function ask(next: Confirming) {
    setError(null);
    used.clearError();
    setReason(null);
    setConfirming(next);
  }

  async function run(action: () => Promise<void>, attempt: string, onSuccess: () => void) {
    setError(null);
    try {
      await action();
    } catch {
      setError(requestErrorMessage(attempt)());
      return;
    }
    onSuccess();
    props.onDone();
  }

  async function finish() {
    if (await used.markUsed(ingredient)) props.onDone();
  }

  const throwAway = (chosen: WasteReason) =>
    run(
      () => discard.mutateAsync({ ingredient, reason: chosen }),
      'record this',
      () => toast(`${ingredient.name} recorded as thrown away`),
    );

  const removeForGood = () =>
    run(
      () => remove.mutateAsync(ingredient),
      'remove this ingredient',
      () => toast(`${ingredient.name} removed`),
    );

  return (
    <View style={styles.container}>
      {confirming === null && (
        <View style={styles.actions}>
          <Button
            label="Used it up"
            loading={used.savingId !== null}
            loadingLabel="Saving"
            onPress={finish}
          />
          <Button
            variant="secondary"
            label="Threw it away"
            disabled={busy}
            onPress={() => ask('discard')}
          />
          <Button
            variant="text"
            label="Added by mistake"
            disabled={busy}
            onPress={() => ask('remove')}
          />
        </View>
      )}
      {confirming === 'discard' && (
        <>
          <ChoiceChips
            label="Why did you throw it away?"
            options={wasteReasonOptions}
            value={reason}
            onChange={setReason}
          />
          <View style={styles.actions}>
            <Button
              variant="danger"
              label="Record as thrown away"
              disabled={reason === null}
              loading={discard.isPending}
              loadingLabel="Saving"
              onPress={() => reason && throwAway(reason)}
            />
            <Button variant="text" label="Go back" disabled={busy} onPress={() => ask(null)} />
          </View>
        </>
      )}
      {confirming === 'remove' && (
        <>
          <AppText>
            Remove {ingredient.name}? It won&apos;t count as used or wasted, and you can&apos;t undo
            this.
          </AppText>
          <View style={styles.actions}>
            <Button
              variant="danger"
              label="Remove ingredient"
              loading={remove.isPending}
              loadingLabel="Removing"
              onPress={removeForGood}
            />
            <Button variant="text" label="Go back" disabled={busy} onPress={() => ask(null)} />
          </View>
        </>
      )}
      {failure && <ErrorNote>{failure}</ErrorNote>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.lg },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg, rowGap: spacing.md },
});
