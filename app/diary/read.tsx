import * as Crypto from 'expo-crypto';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AiPermission, useAiAllowed } from '@/components/ai/ai-permission';
import { ReportAnswer } from '@/components/ai/report-answer';
import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { EmptyState, ErrorNote, ErrorState } from '@/components/common/feedback';
import { ListCard, LoadingRows, Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { TextField } from '@/components/common/text-field';
import { useToast } from '@/components/common/toast';
import { EatenSum } from '@/components/diary/eaten-sum';
import { MealChips, OtherDay, useDayAndMeal } from '@/components/diary/meal-choice';
import { MealDraftRow } from '@/components/diary/meal-draft-row';
import { brand } from '@/constants/brand';
import { colors, isWeb, radius, spacing } from '@/constants/theme';
import type { DishTable } from '@/features/diary/dishes';
import { readWords } from '@/features/diary/meal-words';
import { useDishes, useSaveEntries } from '@/features/diary/queries';
import {
  fromSeen,
  fromWords,
  readingErrorMessage,
  toChange,
  toEntries,
  totalOfDrafts,
  type MealDraft,
} from '@/features/diary/reading';
import { useBusy } from '@/hooks/use-busy';
import { useClose } from '@/hooks/use-close';
import { useDictation } from '@/hooks/use-dictation';
import { usePhotoPicker } from '@/hooks/use-photo-picker';
import { readMeal } from '@/services/meal-reader';
import { encodePhoto } from '@/services/photos';
import { requestErrorMessage } from '@/utils/errors';
import { pluralize } from '@/utils/text';

/** The server takes no more. */
const MAX_TEXT = 600;

/** `ai` says whether Claude made the list. Words that the food table knows are read without it. */
type Reading = { drafts: MealDraft[]; photoUri: string | null; ai: boolean };

/** A whole meal at once, from a photo or a few words. Nothing is saved until the list is confirmed. */
export default function ReadMealScreen() {
  const params = useLocalSearchParams<{ date?: string; meal?: string; way?: string }>();
  const router = useRouter();
  const close = useClose('/diary');
  const toast = useToast();
  const dishes = useDishes();
  const { date, meal, setMeal } = useDayAndMeal(params);
  const [reading, setReading] = useState<Reading | null>(null);
  const [text, setText] = useState('');
  const back = () => setReading(null);
  const photoWay = params.way === 'photo';

  return (
    <Screen onBack={reading ? back : close}>
      <AppText variant="title" headingLevel={1} style={styles.title}>
        {reading ? 'Is this right?' : photoWay ? 'Photo of your meal' : 'Describe your meal'}
      </AppText>
      <OtherDay date={date} />
      <View style={styles.parts}>
        {dishes.isPending ? (
          <LoadingRows count={3} />
        ) : !dishes.data ? (
          <ErrorState
            message={requestErrorMessage('load the list of foods')()}
            onRetry={() => dishes.refetch()}
            retrying={dishes.isFetching}
          />
        ) : reading ? (
          <Confirm
            reading={reading}
            table={dishes.data}
            day={{ date, meal }}
            onChange={setReading}
            onBack={back}
            meals={<MealChips meal={meal} onChange={setMeal} />}
            onDone={(count) => {
              toast(`${pluralize(count, 'food')} added`, {
                action: { label: 'See the day', onPress: () => router.navigate('/diary') },
              });
              close();
            }}
          />
        ) : photoWay ? (
          <FromPhoto
            table={dishes.data}
            onRead={setReading}
            onDescribe={() => router.setParams({ way: 'words' })}
          />
        ) : (
          <FromWords table={dishes.data} text={text} onChangeText={setText} onRead={setReading} />
        )}
      </View>
    </Screen>
  );
}

function FromPhoto(props: {
  table: DishTable;
  onRead: (reading: Reading) => void;
  onDescribe: () => void;
}) {
  const allowed = useAiAllowed();
  const [error, setError] = useState<string | null>(null);
  const photo = usePhotoPicker(async (picked) => {
    const { uri, base64 } = await encodePhoto(picked);
    try {
      const foods = await readMeal({ photo: base64 });
      props.onRead({
        drafts: fromSeen(props.table, foods, Crypto.randomUUID),
        photoUri: uri,
        ai: true,
      });
    } catch (reason) {
      setError(readingErrorMessage(reason, 'photo'));
    }
  });
  if (!allowed) return <AiPermission onDecline={props.onDescribe} />;

  function choose(source: 'camera' | 'library') {
    setError(null);
    photo.clearError();
    photo.choose(source);
  }
  const problem = error ?? photo.error;
  return (
    <>
      <AppText>
        Claude names what is on the plate and judges how much. You check the list before it counts.
      </AppText>
      <View style={styles.buttons}>
        {!isWeb && (
          <Button label="Take photo" disabled={photo.choosing} onPress={() => choose('camera')} />
        )}
        <Button
          variant={isWeb ? 'primary' : 'secondary'}
          label={isWeb ? 'Take or choose a photo' : 'Choose photo'}
          loading={photo.choosing}
          loadingLabel="Reading photo"
          onPress={() => choose('library')}
        />
      </View>
      {problem && <ErrorNote>{problem}</ErrorNote>}
      <Button
        variant={problem ? 'secondary' : 'text'}
        label="Describe it in words instead"
        disabled={photo.choosing}
        onPress={props.onDescribe}
        style={styles.start}
      />
      <AppText variant="fine">
        A photo from above, with a fork or your hand beside the plate, makes the amounts more exact.
        It is sent to Claude, an AI service from Anthropic. {brand.name} doesn&apos;t keep it.
      </AppText>
    </>
  );
}

function FromWords(props: {
  table: DishTable;
  text: string;
  onChangeText: (change: (current: string) => string) => void;
  onRead: (reading: Reading) => void;
}) {
  const { table } = props;
  const allowed = useAiAllowed();
  const { busy, run } = useBusy();
  const [error, setError] = useState<string>();
  const dictation = useDictation((words) =>
    props.onChangeText((current) =>
      [current.trim(), words].filter(Boolean).join(', ').slice(0, MAX_TEXT),
    ),
  );

  async function read() {
    dictation?.stop();
    const text = props.text.trim();
    if (!text) {
      setError('Write what you ate first.');
      return;
    }
    const words = fromWords(readWords(table, text), Crypto.randomUUID);
    // Nothing leaves the device when the food table knows every word.
    if (allowed && words.some(({ dish }) => dish === null)) {
      try {
        const foods = await readMeal({ text });
        if (foods.length > 0) {
          const drafts = fromSeen(table, foods, Crypto.randomUUID);
          return props.onRead({ drafts, photoUri: null, ai: true });
        }
      } catch {
        // What the table does know still helps, and the rest can be corrected by hand.
      }
    }
    props.onRead({ drafts: words, photoUri: null, ai: false });
  }

  return (
    <>
      <TextField
        multiline
        label="What did you eat?"
        placeholder="2 eggs, toast with butter and a glass of orange juice"
        hint={isWeb ? undefined : 'To talk instead, use the microphone on your keyboard.'}
        maxLength={MAX_TEXT}
        value={props.text}
        onChangeText={(value) => {
          setError(undefined);
          props.onChangeText(() => value);
        }}
        error={error}
      />
      {dictation?.error && <ErrorNote>{dictation.error}</ErrorNote>}
      <View style={styles.buttons}>
        <Button label="Count it" loading={busy} loadingLabel="Reading" onPress={() => run(read)} />
        {dictation && (
          <Button
            variant="secondary"
            label={dictation.listening ? 'Stop listening' : 'Speak'}
            disabled={busy}
            onPress={dictation.listening ? dictation.stop : dictation.start}
          />
        )}
      </View>
      {allowed && (
        <AppText variant="fine">
          Words we don&apos;t know are sent to Claude, an AI service from Anthropic, to work out
          what they mean.
        </AppText>
      )}
    </>
  );
}

function Confirm(props: {
  reading: Reading;
  table: DishTable;
  day: Parameters<typeof toEntries>[1];
  meals: ReactNode;
  onChange: (reading: Reading) => void;
  onBack: () => void;
  onDone: (count: number) => void;
}) {
  const { reading, table } = props;
  const { drafts, photoUri, ai } = reading;
  const save = useSaveEntries();
  const { busy, run } = useBusy();
  const [openId, setOpenId] = useState<string | null>(null);
  const kept = drafts.filter(({ keep }) => keep).length;

  async function add() {
    try {
      await save.mutateAsync(toEntries(drafts, props.day));
    } catch {
      return;
    }
    props.onDone(kept);
  }

  if (drafts.length === 0) {
    return (
      <EmptyState message="No food found. Try again.">
        <Button label="Go back" onPress={props.onBack} />
      </EmptyState>
    );
  }

  const rows = (items: readonly MealDraft[]) =>
    items.map((draft) => (
      <MealDraftRow
        key={draft.id}
        draft={draft}
        table={table}
        open={openId === draft.id}
        onToggleOpen={() => setOpenId(openId === draft.id ? null : draft.id)}
        onChange={(changes) =>
          props.onChange({
            ...reading,
            drafts: drafts.map((one) => (one.id === draft.id ? { ...one, ...changes } : one)),
          })
        }
      />
    ));
  const certain = drafts.filter((draft) => draft.certain);
  const uncertain = drafts.filter((draft) => !draft.certain);

  return (
    <>
      {photoUri && (
        <Image
          source={{ uri: photoUri }}
          contentFit="cover"
          accessibilityLabel="The photo you chose"
          style={styles.photo}
        />
      )}
      {props.meals}
      {certain.length > 0 && <ListCard label="What you ate">{rows(certain)}</ListCard>}
      {uncertain.length > 0 && (
        <Section title="Not sure, tick what's right" space="none">
          <ListCard label="Not sure">{rows(uncertain)}</ListCard>
        </Section>
      )}
      {kept > 0 && <EatenSum eaten={totalOfDrafts(drafts)} />}
      {save.isError && <ErrorNote>{requestErrorMessage('add these')()}</ErrorNote>}
      <View style={styles.buttons}>
        <Button
          label={kept === 0 ? 'Tick what to add' : `Add ${pluralize(kept, 'food')}`}
          disabled={kept === 0}
          loading={busy}
          loadingLabel="Adding"
          onPress={() => run(add)}
        />
        <Button variant="text" label="Start over" disabled={busy} onPress={props.onBack} />
      </View>
      <ChangeWithWords
        drafts={drafts}
        table={table}
        disabled={busy}
        onChanged={(next) => props.onChange({ ...reading, drafts: next, ai: true })}
      />
      <AppText variant="fine">
        {ai
          ? 'Claude judged what it is and how much. The calories come from the US Department of Agriculture, never from AI.'
          : "Where you didn't say how much, this is what people usually eat of it. The calories come from the US Department of Agriculture."}
      </AppText>
      {ai && <ReportAnswer what="answer" content={drafts.map(({ name }) => name).join(', ')} />}
    </>
  );
}

/** Corrections in someone's own words. Every food can also be opened and changed by hand. */
function ChangeWithWords(props: {
  drafts: readonly MealDraft[];
  table: DishTable;
  disabled: boolean;
  onChanged: (drafts: MealDraft[]) => void;
}) {
  const allowed = useAiAllowed();
  const { busy, run } = useBusy();
  const [text, setText] = useState('');
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState<string>();
  const foods = toChange(props.drafts);
  if (foods.length === 0) return null;

  async function change() {
    if (!text.trim()) return;
    if (!allowed) return setAsking(true);
    try {
      const seen = await readMeal({ change: text.trim(), foods });
      props.onChanged([
        // Someone asked for these, so they are ticked.
        ...fromSeen(props.table, seen, Crypto.randomUUID, props.drafts).map((draft) => ({
          ...draft,
          keep: true,
          certain: true,
        })),
        ...props.drafts.filter(({ keep }) => !keep),
      ]);
      setText('');
    } catch (reason) {
      setError(readingErrorMessage(reason, 'change'));
    }
  }

  return (
    <View style={styles.change}>
      <TextField
        label="Something off? Say what to change"
        placeholder="No rice, and the chicken was grilled"
        maxLength={MAX_TEXT}
        value={text}
        onChangeText={(value) => {
          setError(undefined);
          setText(value);
        }}
        error={error}
        onSubmitEditing={() => run(change)}
      />
      {asking && !allowed && (
        <AiPermission onAllowed={() => setAsking(false)} onDecline={() => setAsking(false)} />
      )}
      <Button
        variant="secondary"
        label="Change it"
        loading={busy}
        loadingLabel="Changing it"
        disabled={props.disabled || text.trim() === ''}
        onPress={() => run(change)}
        style={styles.start}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.sm },
  parts: { marginTop: spacing.lg, gap: spacing.lg },
  start: { alignSelf: 'flex-start' },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.md },
  photo: { height: 220, borderRadius: radius.card, backgroundColor: colors.neutral },
  change: { gap: spacing.md },
});
