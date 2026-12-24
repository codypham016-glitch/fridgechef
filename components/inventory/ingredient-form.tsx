import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { DateField } from '@/components/common/date-field';
import { Notice } from '@/components/common/feedback';
import { TextField } from '@/components/common/text-field';
import { spacing } from '@/constants/theme';
import {
  emptyIngredient,
  formatQuantity,
  ingredientSchema,
  toIngredientFields,
  toIngredientValues,
  type IngredientValues,
} from '@/features/inventory/ingredient-form';
import {
  dateSourceOptions,
  ingredientCategoryOptions,
  storageLocationOptions,
} from '@/features/inventory/options';
import { useSaveIngredient } from '@/features/inventory/queries';
import { useForm } from '@/hooks/use-form';
import type { Ingredient, PhotoChange } from '@/services/inventory';
import type { ProductDetails } from '@/services/open-food-facts';
import { requestErrorMessage } from '@/utils/errors';

import { PhotoField } from './photo-field';

/** Adds an ingredient starting from `initial`, or edits `existing`. */
export function IngredientForm(props: {
  /** Read once, on first render. */
  initial?: IngredientValues;
  existing?: Ingredient;
  packageSize?: ProductDetails['packageSize'];
  onSaved: (values: IngredientValues) => void;
  onCancel: () => void;
}) {
  const { existing = null, packageSize } = props;
  const initial = existing ? toIngredientValues(existing) : (props.initial ?? emptyIngredient);
  const saveIngredient = useSaveIngredient();
  const [photo, setPhoto] = useState<PhotoChange>({ kind: 'keep' });

  const form = useForm({
    schema: ingredientSchema,
    initial,
    describeError: requestErrorMessage(existing ? 'save your changes' : 'add this ingredient'),
    onSubmit: async (values) => {
      await saveIngredient.mutateAsync({ existing, fields: toIngredientFields(values), photo });
      props.onSaved(values);
    },
  });
  const { values, errors, set } = form;

  function changeExpirationDate(date: string) {
    set('expirationDate', date);
    // A date someone picks is no longer the AI's estimate.
    if (values.dateSource === 'ai_estimated') set('dateSource', 'user_entered');
  }

  return (
    <>
      <TextField
        label="Name"
        placeholder="For example, spinach"
        autoFocus={initial.name === ''}
        value={values.name}
        onChangeText={(value) => set('name', value)}
        error={errors.name}
        onSubmitEditing={form.submit}
      />
      {(initial.brand !== '' || initial.barcode !== '') && (
        <TextField
          label="Brand"
          value={values.brand}
          onChangeText={(value) => set('brand', value)}
          error={errors.brand}
        />
      )}
      <ChoiceChips
        label="Where do you keep it?"
        options={storageLocationOptions}
        value={values.location}
        onChange={(value) => set('location', value)}
      />
      <View style={styles.pair}>
        <View style={styles.half}>
          <TextField
            label="Amount"
            inputMode="decimal"
            value={values.quantity}
            onChangeText={(value) => set('quantity', value)}
            error={errors.quantity}
          />
        </View>
        <View style={styles.half}>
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
          variant="quiet"
          label={`Use full package: ${formatQuantity(packageSize)}`}
          onPress={() => {
            set('quantity', String(packageSize.quantity));
            set('unit', packageSize.unit);
          }}
          style={styles.packageSize}
        />
      )}
      <DateField
        label="Use-by date"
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
      <ChoiceChips
        label="Category"
        options={ingredientCategoryOptions}
        value={values.category}
        onChange={(value) => set('category', value)}
      />
      <DateField
        label="Bought on"
        value={values.purchaseDate}
        onChange={(value) => set('purchaseDate', value)}
        error={errors.purchaseDate}
      />
      <TextField
        label="Notes"
        placeholder="For example, opened on Sunday"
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
      {form.formError && <Notice tone="error">{form.formError}</Notice>}
      {Object.values(errors).some(Boolean) && (
        <AppText variant="caption" color="danger">
          Fix the highlighted fields above to continue.
        </AppText>
      )}
      <View style={styles.pair}>
        <Button
          variant="secondary"
          label="Cancel"
          disabled={form.submitting}
          onPress={props.onCancel}
        />
        <Button
          label={existing ? 'Save changes' : 'Add ingredient'}
          loading={form.submitting}
          loadingLabel={existing ? 'Saving' : 'Adding'}
          onPress={form.submit}
          style={styles.submit}
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  pair: { flexDirection: 'row', gap: spacing.md },
  half: { flex: 1, minWidth: 0 },
  submit: { flex: 1 },
  packageSize: { alignSelf: 'flex-start', marginTop: -spacing.md },
});
