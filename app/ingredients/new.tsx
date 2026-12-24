import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { DateField } from '@/components/common/date-field';
import { Notice } from '@/components/common/feedback';
import { PageHeader, Screen } from '@/components/common/screen';
import { TextField } from '@/components/common/text-field';
import { useToast } from '@/components/common/toast';
import { spacing } from '@/constants/theme';
import {
  emptyIngredient,
  ingredientSchema,
  toNewIngredient,
} from '@/features/inventory/ingredient-form';
import {
  ingredientCategoryOptions,
  storageLocationOptions,
  storageLocations,
} from '@/features/inventory/options';
import { useCreateIngredient } from '@/features/inventory/queries';
import { useForm } from '@/hooks/use-form';
import { requestErrorMessage } from '@/utils/errors';

const dateSourceOptions = [
  { value: 'manufacturer_label', label: 'Printed on the package' },
  { value: 'user_entered', label: 'My own estimate' },
] as const;

export default function NewIngredientScreen() {
  const router = useRouter();
  const toast = useToast();
  const createIngredient = useCreateIngredient();

  const close = () => (router.canGoBack() ? router.back() : router.replace('/kitchen'));

  const form = useForm({
    schema: ingredientSchema,
    initial: emptyIngredient,
    describeError: requestErrorMessage('add this ingredient'),
    onSubmit: async (values) => {
      await createIngredient.mutateAsync(toNewIngredient(values));
      toast(
        `${values.name} added to your ${storageLocations[values.location].label.toLowerCase()}`,
      );
      close();
    },
  });
  const { values, errors, set } = form;

  return (
    <Screen narrow>
      <PageHeader
        title="Add ingredient"
        subtitle="Only the name is needed. Add the rest if it helps."
      />
      <TextField
        label="Name"
        placeholder="For example, spinach"
        autoFocus
        value={values.name}
        onChangeText={(value) => set('name', value)}
        error={errors.name}
        onSubmitEditing={form.submit}
      />
      <ChoiceChips
        label="Where do you keep it?"
        options={storageLocationOptions}
        value={values.location}
        onChange={(value) => set('location', value)}
      />
      <View style={styles.amount}>
        <View style={styles.amountField}>
          <TextField
            label="Amount"
            inputMode="decimal"
            value={values.quantity}
            onChangeText={(value) => set('quantity', value)}
            error={errors.quantity}
          />
        </View>
        <View style={styles.amountField}>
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
      <DateField
        label="Use-by date"
        value={values.expirationDate}
        onChange={(value) => set('expirationDate', value)}
        error={errors.expirationDate}
      />
      {values.expirationDate !== '' && (
        <ChoiceChips
          label="Where does this date come from?"
          options={dateSourceOptions}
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
      {form.formError && <Notice tone="error">{form.formError}</Notice>}
      {Object.values(errors).some(Boolean) && (
        <AppText variant="caption" color="danger">
          Fix the highlighted fields above to continue.
        </AppText>
      )}
      <View style={styles.actions}>
        <Button variant="secondary" label="Cancel" disabled={form.submitting} onPress={close} />
        <Button
          label="Add ingredient"
          loading={form.submitting}
          loadingLabel="Adding"
          onPress={form.submit}
          style={styles.submit}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  amount: { flexDirection: 'row', gap: spacing.md },
  amountField: { flex: 1, minWidth: 0 },
  actions: { flexDirection: 'row', gap: spacing.md },
  submit: { flex: 1 },
});
