import { randomUUID } from 'expo-crypto';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { DateField } from '@/components/common/date-field';
import { Disclosure } from '@/components/common/disclosure';
import { ErrorNote } from '@/components/common/feedback';
import { Section } from '@/components/common/list';
import { TextField } from '@/components/common/text-field';
import { spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { brandsFor } from '@/features/groceries/catalog';
import {
  draftSchema,
  emptyIngredient,
  ingredientSchema,
  toIngredientFields,
  toIngredientValues,
  type IngredientValues,
} from '@/features/inventory/ingredient-form';
import {
  dateSourceOptions,
  ingredientCategories,
  ingredientCategoryOptions,
  storageLocationOptions,
} from '@/features/inventory/options';
import { formatQuantity } from '@/features/inventory/quantity';
import { useSaveIngredient } from '@/features/inventory/queries';
import { spotsIn } from '@/features/kitchen/setup';
import { useDraft } from '@/hooks/use-draft';
import { useForm } from '@/hooks/use-form';
import type { Ingredient, PhotoChange } from '@/services/inventory';
import type { ProductDetails } from '@/services/open-food-facts';
import { requestErrorMessage } from '@/utils/errors';
import { uniqueTags } from '@/utils/text';

import { PhotoField } from './photo-field';

/** Adds an ingredient starting from `initial`, or edits `existing`. */
export function IngredientForm(props: {
  /** Read once, on first render. */
  initial?: IngredientValues;
  existing?: Ingredient;
  packageSize?: ProductDetails['packageSize'];
  /** Keeps what was written when the app closes halfway. */
  keepDraft?: boolean;
  /** Fine print under the name, e.g. where scanned details came from. */
  nameHint?: string;
  onSaved: (values: IngredientValues) => void;
  onCancel: () => void;
}) {
  const { existing = null, packageSize } = props;
  const initial = existing ? toIngredientValues(existing) : (props.initial ?? emptyIngredient);
  const { preferences } = useAccount();
  const saveIngredient = useSaveIngredient();
  const [id] = useState(() => existing?.id ?? randomUUID());
  const [photo, setPhoto] = useState<PhotoChange>({ kind: 'keep' });
  const [open, setOpen] = useState<'category' | 'more' | null>(null);
  const toggle = (part: 'category' | 'more') => setOpen(open === part ? null : part);

  const form = useForm({
    schema: ingredientSchema,
    initial,
    describeError: requestErrorMessage(existing ? 'save your changes' : 'add this ingredient'),
    onSubmit: async (values) => {
      await saveIngredient.mutateAsync({ id, existing, fields: toIngredientFields(values), photo });
      draft.forget();
      props.onSaved(values);
    },
  });
  const { values, errors, set } = form;
  const draft = useDraft(props.keepDraft ? 'ingredient' : null, values, {
    isEmpty: (now) => JSON.stringify(now) === JSON.stringify(initial),
    restore: (kept) => {
      const known = draftSchema.safeParse(kept);
      if (known.success) form.restore({ ...emptyIngredient, ...known.data });
      return known.success;
    },
  });
  // A place they renamed or removed stays with the food that is in it.
  const spots = uniqueTags([...spotsIn(values.location, preferences), values.spot]);
  const brands = brandsFor(values.name, 6);
  const hasErrors = Object.values(errors).some(Boolean);

  function changeExpirationDate(date: string) {
    set('expirationDate', date);
    // A date someone picks is no longer the AI's estimate.
    if (values.dateSource === 'ai_estimated') set('dateSource', 'user_entered');
  }

  return (
    <>
      {draft.restored && (
        <AppText role="status" variant="fine" style={styles.restored}>
          Here is what you were writing last time.
        </AppText>
      )}
      <Section title="What it is" space="lg">
        <View style={styles.fields}>
          <TextField
            label="Name"
            hint={props.nameHint}
            autoFocus={initial.name === ''}
            value={values.name}
            onChangeText={(value) => set('name', value)}
            error={errors.name}
            onSubmitEditing={form.submit}
          />
          <TextField
            label="Brand"
            value={values.brand}
            onChangeText={(value) => set('brand', value)}
            error={errors.brand}
          />
          {values.brand === '' && brands.length > 0 && (
            <ChoiceChips
              hideLabel
              label="Common brands"
              options={brands.map((brand) => ({ value: brand, label: brand }))}
              value={null}
              onChange={(brand) => set('brand', brand)}
            />
          )}
        </View>
      </Section>

      <Section title="Where it lives" space="xxl">
        <ChoiceChips
          hideLabel
          label="Where it lives"
          options={storageLocationOptions}
          value={values.location}
          onChange={(value) => {
            if (value !== values.location) set('spot', '');
            set('location', value);
          }}
        />
        {spots.length > 0 && (
          <View style={styles.spots}>
            <ChoiceChips
              label="Which part?"
              options={[
                { value: '', label: 'No special place' },
                ...spots.map((spot) => ({ value: spot, label: spot })),
              ]}
              value={values.spot}
              onChange={(value) => set('spot', value)}
            />
          </View>
        )}
      </Section>

      <Section title="How much, how long" space="xxl">
        <View style={styles.fields}>
          <View>
            <View style={styles.pair}>
              <View style={styles.amount}>
                <TextField
                  label="Amount"
                  inputMode="decimal"
                  value={values.quantity}
                  onChangeText={(value) => set('quantity', value)}
                  error={errors.quantity}
                />
              </View>
              <View style={styles.unit}>
                <TextField
                  label="Unit"
                  placeholder="g, cups, bag"
                  autoCapitalize="none"
                  value={values.unit}
                  onChangeText={(value) => set('unit', value)}
                  error={errors.unit}
                />
              </View>
            </View>
            {packageSize && (
              <Button
                variant="text"
                label={`Use full package, ${formatQuantity(packageSize)}`}
                onPress={() => {
                  set('quantity', String(packageSize.quantity));
                  set('unit', packageSize.unit);
                }}
              />
            )}
          </View>
          <DateField
            label="Use by"
            value={values.expirationDate}
            onChange={changeExpirationDate}
            error={errors.expirationDate}
          />
          {values.expirationDate !== '' && (
            <ChoiceChips
              label="Where does this date come from?"
              options={dateSourceOptions(values.dateSource)}
              value={values.dateSource}
              onChange={(value) => set('dateSource', value)}
            />
          )}
        </View>
        <View style={styles.folded}>
          <Disclosure
            label="Category"
            value={ingredientCategories[values.category].label}
            open={open === 'category'}
            onToggle={() => toggle('category')}
          >
            <ChoiceChips
              hideLabel
              label="Category"
              options={ingredientCategoryOptions}
              value={values.category}
              onChange={(value) => set('category', value)}
            />
          </Disclosure>
          <Disclosure
            label="Notes, photo, day bought"
            open={open === 'more'}
            onToggle={() => toggle('more')}
          >
            <TextField
              label="Notes"
              multiline
              value={values.notes}
              onChangeText={(value) => set('notes', value)}
              error={errors.notes}
            />
            <PhotoField
              subject={values.name.trim()}
              savedPath={existing?.image_url ?? null}
              change={photo}
              onChange={setPhoto}
            />
            <DateField
              label="Bought"
              value={values.purchaseDate}
              onChange={(value) => set('purchaseDate', value)}
              error={errors.purchaseDate}
            />
          </Disclosure>
        </View>
      </Section>

      <View style={styles.finish}>
        {form.formError && <ErrorNote>{form.formError}</ErrorNote>}
        {hasErrors && <ErrorNote>Fix the fields marked above.</ErrorNote>}
        <View style={styles.actions}>
          <Button
            label={existing ? 'Save changes' : 'Add ingredient'}
            loading={form.submitting}
            loadingLabel={existing ? 'Saving' : 'Adding'}
            onPress={form.submit}
          />
          <Button
            variant="text"
            label="Cancel"
            disabled={form.submitting}
            onPress={() => {
              draft.forget();
              props.onCancel();
            }}
          />
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  restored: { marginTop: spacing.md },
  fields: { gap: spacing.lg },
  pair: { flexDirection: 'row', gap: spacing.md },
  amount: { flex: 3, minWidth: 0 },
  unit: { flex: 2, minWidth: 0 },
  spots: { marginTop: spacing.lg },
  folded: { marginTop: spacing.xl },
  finish: { marginTop: spacing.xl, gap: spacing.lg },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg },
});
