import { brand } from '@/constants/brand';
import * as Crypto from 'expo-crypto';
import { Image } from 'expo-image';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AiPermission, useAiAllowed } from '@/components/ai/ai-permission';
import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { EmptyState, ErrorNote } from '@/components/common/feedback';
import { ListCard, Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { TextField } from '@/components/common/text-field';
import { useToast } from '@/components/common/toast';
import { DraftRow } from '@/components/inventory/draft-row';
import { colors, isWeb, radius, spacing } from '@/constants/theme';
import type { IngredientValues } from '@/features/inventory/ingredient-form';
import { useAddIngredients } from '@/features/inventory/queries';
import {
  confirmDrafts,
  MAX_ENTRY,
  splitAsWritten,
  suggestionErrorMessage,
  toDrafts,
  type Draft,
  type DraftErrors,
} from '@/features/inventory/suggestions';
import { useBusy } from '@/hooks/use-busy';
import { useClose } from '@/hooks/use-close';
import { useDictation } from '@/hooks/use-dictation';
import { useDraft } from '@/hooks/use-draft';
import { usePhotoPicker } from '@/hooks/use-photo-picker';
import { suggestIngredients, type IngredientSuggestion } from '@/services/ai';
import { encodePhoto } from '@/services/photos';
import { requestErrorMessage } from '@/utils/errors';
import { pluralize } from '@/utils/text';

type Suggested = { drafts: Draft[]; photoUri: string | null };

/** Many ingredients at once, from words or a photo. Nothing is saved until the list is confirmed. */
export default function AddSeveralScreen() {
  const close = useClose('/kitchen');
  const [text, setText] = useState('');
  const [suggested, setSuggested] = useState<Suggested | null>(null);
  const draft = useDraft('several', text, {
    isEmpty: (value) => value.trim() === '',
    restore: (kept) => {
      if (typeof kept === 'string') setText(kept.slice(0, MAX_ENTRY));
      return typeof kept === 'string';
    },
  });
  const finish = () => {
    draft.forget();
    close();
  };

  return (
    <Screen onBack={suggested ? () => setSuggested(null) : close}>
      <AppText variant="title" headingLevel={1} style={styles.title}>
        {suggested ? 'Check the list' : 'Add several'}
      </AppText>
      {suggested ? (
        <Confirm
          initial={suggested.drafts}
          photoUri={suggested.photoUri}
          onBack={() => setSuggested(null)}
          onDone={finish}
        />
      ) : (
        <Describe
          text={text}
          onChangeText={setText}
          onSuggested={(items, photoUri) =>
            setSuggested({ drafts: toDrafts(items, Crypto.randomUUID), photoUri })
          }
          onCancel={finish}
        />
      )}
    </Screen>
  );
}

function Describe(props: {
  text: string;
  onChangeText: (change: (current: string) => string) => void;
  onSuggested: (items: IngredientSuggestion[], photoUri: string | null) => void;
  onCancel: () => void;
}) {
  const { busy, run } = useBusy();
  const [textError, setTextError] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [canSplit, setCanSplit] = useState(false);
  const text = props.text.trim();
  const aiAllowed = useAiAllowed();
  const [asking, setAsking] = useState(false);

  const dictation = useDictation((words) =>
    props.onChangeText((current) =>
      [current.trim(), words].filter(Boolean).join(', ').slice(0, MAX_ENTRY),
    ),
  );
  const photo = usePhotoPicker(async (picked) => {
    const { uri, base64 } = await encodePhoto(picked);
    try {
      props.onSuggested(await suggestIngredients({ photo: base64 }), uri);
    } catch (error) {
      setPhotoError(suggestionErrorMessage(error, 'photo'));
    }
  });

  function clearErrors() {
    setTextError(null);
    setPhotoError(null);
    setCanSplit(false);
    setAsking(false);
    photo.clearError();
  }

  function askFirst() {
    setAsking(true);
    setCanSplit(text !== '');
  }

  async function readText() {
    clearErrors();
    dictation?.stop();
    if (!text) {
      setTextError('Write what you have first.');
      return;
    }
    if (!aiAllowed) return askFirst();
    try {
      props.onSuggested(await suggestIngredients({ text }), null);
    } catch (error) {
      setTextError(suggestionErrorMessage(error, 'text'));
      setCanSplit(true);
    }
  }

  function readPhoto(source: 'camera' | 'library') {
    clearErrors();
    if (!aiAllowed) return askFirst();
    photo.choose(source);
  }

  return (
    <>
      <TextField
        multiline
        label="What do you have?"
        placeholder="6 eggs, 2 cartons of milk, spinach"
        hint={isWeb ? undefined : 'To talk instead, use the microphone on your keyboard.'}
        maxLength={MAX_ENTRY}
        value={props.text}
        onChangeText={(value) => props.onChangeText(() => value)}
      />
      {dictation?.error && <ErrorNote>{dictation.error}</ErrorNote>}
      {asking && !aiAllowed && (
        <View style={styles.error}>
          <AiPermission onDecline={() => setAsking(false)} />
        </View>
      )}
      {(textError || canSplit) && (
        <View style={styles.error}>
          {textError && <ErrorNote>{textError}</ErrorNote>}
          {canSplit && (
            <Button
              variant="secondary"
              label="Split it at the commas"
              onPress={() => props.onSuggested(splitAsWritten(text), null)}
              style={styles.start}
            />
          )}
        </View>
      )}
      <View style={styles.actions}>
        <Button
          label="Make a list"
          loading={busy}
          loadingLabel="Making a list"
          disabled={photo.choosing}
          onPress={() => run(readText)}
        />
        {dictation && (
          <Button
            variant="text"
            label={dictation.listening ? 'Stop listening' : 'Speak'}
            disabled={busy || photo.choosing}
            onPress={dictation.listening ? dictation.stop : dictation.start}
          />
        )}
        <Button variant="text" label="Cancel" onPress={props.onCancel} />
      </View>

      <Section title="Or use a photo">
        <View style={styles.photoActions}>
          {!isWeb && (
            <Button
              variant="secondary"
              label="Take photo"
              disabled={busy || photo.choosing}
              onPress={() => readPhoto('camera')}
            />
          )}
          <Button
            variant="secondary"
            label="Choose photo"
            loading={photo.choosing}
            loadingLabel="Reading photo"
            disabled={busy}
            onPress={() => readPhoto('library')}
          />
        </View>
        {(photoError ?? photo.error) && (
          <View style={styles.error}>
            <ErrorNote>{(photoError ?? photo.error)!}</ErrorNote>
          </View>
        )}
        <AppText variant="fine" style={styles.fine}>
          Your words or photo are sent to Claude, an AI service from Anthropic. {brand.name}{' '}
          doesn&apos;t keep the photo.
        </AppText>
      </Section>
    </>
  );
}

function Confirm(props: {
  initial: readonly Draft[];
  photoUri: string | null;
  onBack: () => void;
  onDone: () => void;
}) {
  const toast = useToast();
  const add = useAddIngredients();
  const { busy, run } = useBusy();
  const [drafts, setDrafts] = useState(props.initial);
  const [openId, setOpenId] = useState<string | null>(null);
  const [invalid, setInvalid] = useState<{ id: string; errors: DraftErrors } | null>(null);
  const kept = drafts.filter((draft) => draft.keep).length;

  function change(id: string, update: (draft: Draft) => Draft) {
    setInvalid(null);
    setDrafts((current) => current.map((draft) => (draft.id === id ? update(draft) : draft)));
  }

  async function save() {
    const result = confirmDrafts(drafts);
    if ('invalid' in result) {
      setInvalid(result.invalid);
      setOpenId(result.invalid.id);
      return;
    }
    try {
      await add.mutateAsync(result.items);
    } catch {
      return;
    }
    toast(`${pluralize(result.items.length, 'item')} added to your kitchen`);
    props.onDone();
  }

  if (drafts.length === 0) {
    return (
      <EmptyState message="No food found. Try again.">
        <Button label="Go back" onPress={props.onBack} />
      </EmptyState>
    );
  }

  const rows = (items: readonly Draft[]) =>
    items.map((draft) => (
      <DraftRow
        key={draft.id}
        draft={draft}
        errors={invalid?.id === draft.id ? invalid.errors : {}}
        open={openId === draft.id}
        onToggleOpen={() => setOpenId(openId === draft.id ? null : draft.id)}
        onKeep={(keep) => change(draft.id, (current) => ({ ...current, keep }))}
        onChange={(changes: Partial<IngredientValues>) =>
          change(draft.id, (current) => ({
            ...current,
            values: { ...current.values, ...changes },
          }))
        }
      />
    ));
  const certain = drafts.filter((draft) => draft.certain);
  const uncertain = drafts.filter((draft) => !draft.certain);

  return (
    <>
      {props.photoUri && (
        <Image
          source={{ uri: props.photoUri }}
          contentFit="cover"
          accessibilityLabel="The photo you chose"
          style={styles.photo}
        />
      )}
      {certain.length > 0 && (
        <Section
          title={props.photoUri ? 'In your photo' : 'What you wrote'}
          space={props.photoUri ? 'lg' : 'none'}
        >
          <ListCard label="Suggested ingredients">{rows(certain)}</ListCard>
        </Section>
      )}
      {uncertain.length > 0 && (
        <Section title="Not sure, tick what's right" space={certain.length > 0 ? 'xl' : 'lg'}>
          <ListCard label="Uncertain ingredients">{rows(uncertain)}</ListCard>
        </Section>
      )}
      {props.photoUri && (
        <AppText variant="fine" style={styles.fine}>
          Names come from AI and can be wrong. Amounts and dates are yours to add.
        </AppText>
      )}
      {add.isError && (
        <View style={styles.error}>
          <ErrorNote>{requestErrorMessage('add these')()}</ErrorNote>
        </View>
      )}
      <View style={styles.actions}>
        <Button
          label={kept === 0 ? 'Tick what to add' : `Add ${pluralize(kept, 'item')}`}
          disabled={kept === 0}
          loading={busy}
          loadingLabel="Adding"
          onPress={() => run(save)}
        />
        <Button variant="text" label="Start over" disabled={busy} onPress={props.onBack} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: spacing.lg },
  start: { alignSelf: 'flex-start' },
  error: { marginTop: spacing.lg, gap: spacing.md },
  actions: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.lg,
    rowGap: spacing.sm,
  },
  photoActions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  photo: { height: 220, borderRadius: radius.card, backgroundColor: colors.neutral },
  fine: { marginTop: spacing.md },
});
