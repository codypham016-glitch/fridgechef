import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote, ErrorState } from '@/components/common/feedback';
import { LoadingRows, Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { TextField } from '@/components/common/text-field';
import { useToast } from '@/components/common/toast';
import { colors, radius, spacing } from '@/constants/theme';
import { savedListSchema } from '@/features/shopping/item-form';
import {
  useAddSavedList,
  useDeleteSavedList,
  useSavedLists,
  useSaveList,
  useShoppingList,
} from '@/features/shopping/queries';
import { useBusy, useRequestId } from '@/hooks/use-busy';
import { useClose } from '@/hooks/use-close';
import { useForm } from '@/hooks/use-form';
import type { SavedList } from '@/services/shopping';
import { requestErrorMessage } from '@/utils/errors';
import { pluralize } from '@/utils/text';

export default function SavedListsScreen() {
  const saved = useSavedLists();
  const count = useShoppingList().data?.length ?? 0;
  const close = useClose('/shopping');

  return (
    <Screen>
      <Button variant="text" label="Back" onPress={close} />
      <AppText variant="title" headingLevel={1} style={styles.title}>
        Saved lists
      </AppText>
      {saved.isPending ? (
        <LoadingRows count={4} />
      ) : saved.isLoadingError ? (
        <ErrorState
          message={requestErrorMessage('load your saved lists')()}
          onRetry={() => saved.refetch()}
          retrying={saved.isFetching}
        />
      ) : (
        <View role="list" aria-label="Saved lists" style={saved.data.length > 0 && styles.list}>
          {saved.data.map((list) => (
            <SavedListRow key={list.id} list={list} onAdded={close} />
          ))}
        </View>
      )}
      {count > 0 ? (
        <SaveCurrent count={count} />
      ) : (
        saved.data?.length === 0 && <AppText>Fill your shopping list first.</AppText>
      )}
    </Screen>
  );
}

function SavedListRow({ list, onAdded }: { list: SavedList; onAdded: () => void }) {
  const toast = useToast();
  const addList = useAddSavedList();
  const deleteList = useDeleteSavedList();
  const { busy, run } = useBusy();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function add() {
    setError(null);
    try {
      const added = await addList.mutateAsync(list.id);
      toast(
        added > 0
          ? `${pluralize(added, 'item')} added from ${list.name}`
          : `Everything on ${list.name} is already on your list`,
      );
      onAdded();
    } catch {
      setError(requestErrorMessage(`add ${list.name}`)());
    }
  }

  async function remove() {
    setError(null);
    try {
      await deleteList.mutateAsync(list.id);
      toast(`${list.name} deleted`);
    } catch {
      setError(requestErrorMessage(`delete ${list.name}`)());
    }
  }

  return (
    <View role="listitem" style={styles.row}>
      <AppText variant="strong">{list.name}</AppText>
      <AppText variant="fine">{list.items.join(', ')}</AppText>
      {error && <ErrorNote>{error}</ErrorNote>}
      <View style={styles.actions}>
        {deleting ? (
          <>
            <Button
              variant="danger"
              label="Delete list"
              subject={list.name}
              loading={busy}
              loadingLabel="Deleting"
              onPress={() => run(remove)}
            />
            <Button
              variant="text"
              label="Keep it"
              subject={list.name}
              onPress={() => setDeleting(false)}
            />
          </>
        ) : (
          <>
            <Button
              variant="text"
              label="Add to my list"
              subject={list.name}
              loading={busy}
              loadingLabel="Adding"
              onPress={() => run(add)}
            />
            <Button
              variant="text"
              label="Delete"
              subject={list.name}
              onPress={() => setDeleting(true)}
            />
          </>
        )}
      </View>
    </View>
  );
}

function SaveCurrent({ count }: { count: number }) {
  const toast = useToast();
  const saveList = useSaveList();
  const requests = useRequestId();
  const form = useForm({
    schema: savedListSchema,
    initial: { name: '' },
    describeError: requestErrorMessage('save this list'),
    onSubmit: async ({ name }) => {
      await saveList.mutateAsync({ id: requests.idFor(name), name });
      requests.done(name);
      toast(`${name} saved`);
      form.set('name', '');
    },
  });

  return (
    <Section title="Save what's on your list" space="xxl">
      <View style={styles.save}>
        <TextField
          label="Name"
          placeholder="Weekly basics"
          value={form.values.name}
          onChangeText={(value) => form.set('name', value)}
          error={form.errors.name}
          onSubmitEditing={form.submit}
        />
        {form.formError && <ErrorNote>{form.formError}</ErrorNote>}
        <Button
          label={`Save ${pluralize(count, 'item')}`}
          loading={form.submitting}
          loadingLabel="Saving"
          onPress={form.submit}
          style={styles.start}
        />
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.sm, marginBottom: spacing.lg },
  list: { gap: spacing.md },
  row: {
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xs,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
  },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg },
  save: { gap: spacing.lg },
  start: { alignSelf: 'flex-start' },
});
