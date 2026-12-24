import CircleCheck from 'lucide-react-native/icons/circle-check';
import Trash2 from 'lucide-react-native/icons/trash-2';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { Notice } from '@/components/common/feedback';
import { Panel } from '@/components/common/panel';
import { useToast } from '@/components/common/toast';
import { spacing } from '@/constants/theme';
import { wasteReasonOptions } from '@/features/inventory/options';
import {
  useDiscardIngredient,
  useRemoveIngredient,
  useSetIngredientUsed,
} from '@/features/inventory/queries';
import type { Ingredient, WasteReason } from '@/services/inventory';
import { requestErrorMessage } from '@/utils/errors';

type Confirming = 'discard' | 'remove' | null;

/** The three ways an ingredient leaves the kitchen: used, thrown away, or added by mistake. */
export function IngredientOutcome(props: { ingredient: Ingredient; onDone: () => void }) {
  const { ingredient } = props;
  const toast = useToast();
  const setUsed = useSetIngredientUsed();
  const discard = useDiscardIngredient();
  const remove = useRemoveIngredient();
  const [confirming, setConfirming] = useState<Confirming>(null);
  const [reason, setReason] = useState<WasteReason | null>(null);
  const [error, setError] = useState<string | null>(null);
  const busy = setUsed.isPending || discard.isPending || remove.isPending;

  function ask(next: Confirming) {
    setError(null);
    setReason(null);
    setConfirming(next);
  }

  async function run(action: () => Promise<void>, failure: string, onSuccess: () => void) {
    setError(null);
    try {
      await action();
    } catch {
      setError(requestErrorMessage(failure)());
      return;
    }
    onSuccess();
    props.onDone();
  }

  async function putBack() {
    try {
      await setUsed.mutateAsync({ id: ingredient.id, used: false });
      toast(`${ingredient.name} is back in your kitchen`);
    } catch {
      toast(`We couldn't put ${ingredient.name} back. Add it again if you still have it.`, {
        tone: 'error',
      });
    }
  }

  const markUsed = () =>
    run(
      () => setUsed.mutateAsync({ id: ingredient.id, used: true }),
      'mark this as used',
      () =>
        toast(`${ingredient.name} marked as used`, { action: { label: 'Undo', onPress: putBack } }),
    );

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
    <Panel>
      {confirming === null && (
        <View style={styles.actions}>
          <Button
            icon={CircleCheck}
            label="Used it up"
            loading={setUsed.isPending}
            loadingLabel="Saving"
            onPress={markUsed}
          />
          <Button
            variant="secondary"
            icon={Trash2}
            label="Threw it away"
            disabled={busy}
            onPress={() => ask('discard')}
          />
          <Button
            variant="quiet"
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
            hint="This helps you see what goes to waste. It also takes the food off your list."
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
            <Button variant="quiet" label="Go back" disabled={busy} onPress={() => ask(null)} />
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
            <Button variant="quiet" label="Go back" disabled={busy} onPress={() => ask(null)} />
          </View>
        </>
      )}
      {error && <Notice tone="error">{error}</Notice>}
    </Panel>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
