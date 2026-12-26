import { brand } from '@/constants/brand';
import { AppText } from '@/components/common/app-text';
import { ChoiceChips } from '@/components/common/choice-chips';
import { TagInput } from '@/components/common/tag-input';
import { TextField } from '@/components/common/text-field';
import {
  alwaysHomeOptions,
  applianceOptions,
  MAX_NOTES,
  soundsLikeAllergy,
} from '@/features/kitchen/setup';

import type { FieldsProps } from './preference-fields';

export function ApplianceFields({ values, set }: FieldsProps) {
  return (
    <ChoiceChips
      multiple
      label="What can you cook with?"
      options={applianceOptions}
      value={values.equipment}
      onChange={(value) => set('equipment', value)}
    />
  );
}

export function AlwaysHomeFields({ values, errors, set }: FieldsProps) {
  const suggested: readonly string[] = alwaysHomeOptions;
  const common = values.alwaysHome.filter((food) => suggested.includes(food));
  const other = values.alwaysHome.filter((food) => !suggested.includes(food));
  return (
    <>
      <ChoiceChips
        multiple
        label="What do you never run out of?"
        options={alwaysHomeOptions.map((food) => ({ value: food as string, label: food }))}
        value={common}
        onChange={(value) => set('alwaysHome', [...value, ...other])}
      />
      <TagInput
        label="Something else"
        placeholder="For example, fish sauce"
        value={other}
        onChange={(value) => set('alwaysHome', [...common, ...value])}
      />
      <AppText variant="fine">
        Recipes count these as at home, so they don&apos;t ask you to buy them.
      </AppText>
      {errors.alwaysHome && (
        <AppText color="rust" role="alert">
          {errors.alwaysHome}
        </AppText>
      )}
    </>
  );
}

const places = [
  { field: 'refrigeratorSpots', label: 'In the refrigerator', example: 'garage fridge' },
  { field: 'freezerSpots', label: 'In the freezer', example: 'chest freezer' },
  { field: 'pantrySpots', label: 'In the pantry', example: 'spice rack' },
] as const;

export function SpotFields({ values, errors, set }: FieldsProps) {
  return places.map(({ field, label, example }) => (
    <TagInput
      key={field}
      label={label}
      placeholder={`For example, ${example}`}
      hint={errors[field]}
      value={values[field]}
      onChange={(value) => set(field, value)}
    />
  ));
}

export function NotesFields({ values, errors, set }: FieldsProps) {
  return (
    <>
      <TextField
        label={`What should ${brand.name} know?`}
        placeholder="We cook for two kids who don't like spice. Our oven runs hot. Sunday is for big batches."
        hint="Used when you ask the AI for recipes, a plan or help while cooking."
        multiline
        maxLength={MAX_NOTES}
        value={values.notes}
        onChangeText={(value) => set('notes', value)}
        error={errors.notes}
      />
      {soundsLikeAllergy(values.notes) && (
        <AppText role="status">
          Add allergies in Preferences too. Every recipe is checked against those, and not against
          this note.
        </AppText>
      )}
    </>
  );
}

/** The short version, for setting up an account. */
export function KitchenFields(props: FieldsProps) {
  return (
    <>
      <ApplianceFields {...props} />
      <AlwaysHomeFields {...props} />
      <NotesFields {...props} />
    </>
  );
}
