import { randomUUID } from 'expo-crypto';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { ErrorNote } from '@/components/common/feedback';
import { Screen } from '@/components/common/screen';
import { Stepper } from '@/components/common/stepper';
import { TextField } from '@/components/common/text-field';
import { useToast } from '@/components/common/toast';
import { colors, radius, spacing } from '@/constants/theme';
import { mealOptions } from '@/features/recipes/browse';
import {
  draftFromPage,
  emptyDraft,
  hasRecipe,
  linkIn,
  parseIngredient,
  parseRecipeText,
  recipeDraftSchema,
  siteOf,
  toOwnRecipe,
  type RecipeDraft,
} from '@/features/recipes/import';
import { useAddOwnRecipe, useReadLink } from '@/features/recipes/queries';
import { formatAmount } from '@/features/recipes/units';
import { useClose } from '@/hooks/use-close';
import { useDraft } from '@/hooks/use-draft';
import { useForm } from '@/hooks/use-form';
import { AiError } from '@/services/ai';
import { requestErrorMessage } from '@/utils/errors';
import { pluralize } from '@/utils/text';

/** A recipe from a website, a video or a book: paste it, check it, save it. */
export default function ImportRecipeScreen() {
  const close = useClose('/recipes');
  const [draft, setDraft] = useState<{ values: RecipeDraft; note: string | null } | null>(null);
  return (
    <Screen onBack={draft ? () => setDraft(null) : close}>
      {draft ? (
        <CheckRecipe start={draft.values} note={draft.note} />
      ) : (
        <PasteRecipe onRead={(values, note = null) => setDraft({ values, note })} />
      )}
    </Screen>
  );
}

function linkError(error: unknown): string {
  switch (error instanceof AiError ? error.code : null) {
    case 'invalid_link':
      return "That isn't a link to a web page.";
    case 'unreadable':
      return "That page doesn't let us read its recipe. Copy the recipe or the video's caption and paste the words here instead.";
    default:
      return requestErrorMessage('open that page')();
  }
}

function PasteRecipe(props: { onRead: (values: RecipeDraft, note?: string | null) => void }) {
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const read = useReadLink();
  const link = linkIn(text);

  const { forget } = useDraft('import-recipe', text, {
    isEmpty: (value) => value.trim() === '',
    restore: (kept) => {
      if (typeof kept !== 'string') return false;
      setText(kept);
      return true;
    },
  });

  async function next() {
    setError(null);
    if (!link) {
      const values = parseRecipeText(text);
      forget();
      props.onRead(
        values,
        hasRecipe(values)
          ? null
          : "We couldn't tell the ingredients and steps apart. Add them below.",
      );
      return;
    }
    try {
      const page = await read.mutateAsync(link);
      const values = draftFromPage(page);
      if (!hasRecipe(values)) {
        setError(
          `${siteOf(page.url)} only gave us a title. Copy the caption or the recipe and paste the words here instead.`,
        );
        return;
      }
      forget();
      props.onRead(values);
    } catch (cause) {
      setError(linkError(cause));
    }
  }

  return (
    <>
      <AppText variant="title" headingLevel={1} style={styles.title}>
        Add your own recipe
      </AppText>
      <AppText>
        Paste a link, a video&apos;s caption, or the recipe itself. You check it before it is saved.
      </AppText>
      <View style={styles.fields}>
        <TextField
          label="Link or recipe"
          placeholder={'https://...\n\nor the words of the recipe'}
          multiline
          tall
          autoCapitalize="none"
          maxLength={20_000}
          value={text}
          onChangeText={(value) => {
            setText(value);
            setError(null);
          }}
        />
        {error && <ErrorNote>{error}</ErrorNote>}
        <View style={styles.actions}>
          <Button
            label={link ? 'Read this link' : 'Sort it out'}
            disabled={text.trim().length < 8}
            loading={read.isPending}
            loadingLabel="Reading the page"
            onPress={next}
          />
          <Button variant="text" label="Write it myself" onPress={() => props.onRead(emptyDraft)} />
        </View>
      </View>
      <View style={styles.help}>
        <AppText variant="heading" headingLevel={2}>
          What works
        </AppText>
        <Help title="Recipe websites">Paste the link. Most of them can be read right away.</Help>
        <Help title="TikTok">Paste the link when the recipe is in the caption.</Help>
        <Help title="Instagram, YouTube and Facebook">
          They don&apos;t let other apps read their posts. Copy the caption or description and paste
          the words.
        </Help>
        <Help title="A book or a note">Type it, or paste the text from a photo.</Help>
      </View>
    </>
  );
}

const Help = ({ title, children }: { title: string; children: string | string[] }) => (
  <View>
    <AppText variant="strong">{title}</AppText>
    <AppText>{children}</AppText>
  </View>
);

function CheckRecipe({ start, note }: { start: RecipeDraft; note: string | null }) {
  const router = useRouter();
  const toast = useToast();
  const add = useAddOwnRecipe();
  // Once for the whole form, so a second try after a lost reply doesn't add it twice.
  const [ids] = useState<string[]>([]);
  const form = useForm({
    schema: recipeDraftSchema,
    initial: start,
    describeError: requestErrorMessage('save this recipe'),
    onSubmit: async (values) => {
      let index = 0;
      const recipe = toOwnRecipe(values, () => (ids[index++] ??= randomUUID()));
      await add.mutateAsync(recipe);
      toast('Recipe saved');
      router.replace({ pathname: '/recipes/[id]', params: { id: recipe.id } });
    },
  });
  const { values, errors, set } = form;
  const items = values.ingredients
    .split('\n')
    .flatMap((line) => (line.trim() ? (parseIngredient(line) ?? []) : []));

  return (
    <>
      <AppText variant="title" headingLevel={1} style={styles.title}>
        Check the recipe
      </AppText>
      {values.link && (
        <AppText>
          Read from {siteOf(values.link)}. The link stays with it, so you can always go back.
        </AppText>
      )}
      {note && <AppText>{note}</AppText>}
      <View style={styles.fields}>
        <TextField
          label="Name"
          value={values.title}
          maxLength={200}
          onChangeText={(value) => set('title', value)}
          error={errors.title}
        />
        <View style={styles.pair}>
          <Stepper
            label="Servings"
            value={values.servings}
            min={1}
            max={20}
            format={(value) => pluralize(value, 'serving')}
            onChange={(value) => set('servings', value)}
          />
          <View style={styles.minutes}>
            <TextField
              label="Minutes in all"
              inputMode="numeric"
              value={values.minutes}
              onChangeText={(value) => set('minutes', value)}
              error={errors.minutes}
            />
          </View>
        </View>
        <ChoiceChips
          multiple
          label="Good for"
          options={mealOptions}
          value={values.meals}
          onChange={(value) => set('meals', value)}
        />
        <TextField
          label="Ingredients"
          hint="One on each line, with the amount first."
          placeholder={'2 cups rice\n1 onion'}
          multiline
          tall
          value={values.ingredients}
          onChangeText={(value) => set('ingredients', value)}
          error={errors.ingredients}
        />
        {items.length > 0 && (
          <View style={styles.read}>
            <AppText variant="strong">How we read them</AppText>
            {items.map((item, index) => (
              <AppText key={index} variant="fine" color="ink">
                {[formatAmount(item.quantity, item.unit), item.ingredient_name]
                  .filter(Boolean)
                  .join(' ')}
                {!item.is_essential && ', optional'}
              </AppText>
            ))}
          </View>
        )}
        <TextField
          label="Steps"
          hint="One on each line. A time such as 20 minutes gets its own timer."
          multiline
          tall
          value={values.steps}
          onChangeText={(value) => set('steps', value)}
          error={errors.steps}
        />
        {form.formError && <ErrorNote>{form.formError}</ErrorNote>}
        <Button
          label="Save recipe"
          loading={form.submitting}
          loadingLabel="Saving"
          onPress={form.submit}
          style={styles.start}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.sm, marginBottom: spacing.sm },
  fields: { marginTop: spacing.xl, gap: spacing.xl },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.xl, rowGap: spacing.sm },
  help: { marginTop: spacing.xxl, gap: spacing.md },
  pair: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xl },
  minutes: { flexGrow: 1, flexBasis: 140 },
  read: {
    gap: 2,
    padding: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.forestTint,
  },
  start: { alignSelf: 'flex-start' },
});
