import { brand } from '@/constants/brand';
import { View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { ChoiceChips } from '@/components/common/choice-chips';
import { Stepper } from '@/components/common/stepper';
import { TagInput } from '@/components/common/tag-input';
import { TextField } from '@/components/common/text-field';
import { spacing } from '@/constants/theme';
import { goalOptions } from '@/features/nutrition/goals';
import {
  allergyOptions,
  cookingTimeOptions,
  cuisineOptions,
  dietOptions,
  experienceOptions,
  foodOptions,
} from '@/features/preferences/options';
import type { PreferencesValues } from '@/features/preferences/preferences-form';
import { pluralize } from '@/utils/text';

export type FieldsProps = {
  values: PreferencesValues;
  errors: Partial<Record<keyof PreferencesValues, string>>;
  set: <K extends keyof PreferencesValues>(field: K, value: PreferencesValues[K]) => void;
};

const asOptions = (labels: readonly string[]) => labels.map((label) => ({ value: label, label }));

/** Splits stored allergies between the suggested chips and the ones typed in. */
function splitAllergies(allergies: readonly string[]) {
  const suggested: readonly string[] = allergyOptions;
  return {
    common: allergies.filter((allergy) => suggested.includes(allergy)),
    other: allergies.filter((allergy) => !suggested.includes(allergy)),
  };
}

export function HouseholdFields({ values, errors, set }: FieldsProps) {
  return (
    <>
      <TextField
        label="Your name"
        hint="Optional. It is only used to greet you."
        autoComplete="name"
        value={values.fullName}
        onChangeText={(value) => set('fullName', value)}
        error={errors.fullName}
      />
      <Stepper
        label="How many people do you usually cook for?"
        value={values.householdSize}
        min={1}
        max={20}
        format={(value) => pluralize(value, 'person', 'people')}
        onChange={(value) => set('householdSize', value)}
      />
      <ChoiceChips
        label="How experienced are you in the kitchen?"
        options={experienceOptions}
        value={values.experience}
        onChange={(value) => set('experience', value)}
      />
    </>
  );
}

export function RestrictionFields({ values, set }: FieldsProps) {
  const { common, other } = splitAllergies(values.allergies);
  return (
    <>
      <ChoiceChips
        multiple
        label="Food allergies"
        options={asOptions(allergyOptions)}
        value={common}
        onChange={(value) => set('allergies', [...value, ...other])}
      />
      <TagInput
        label="Other allergies"
        placeholder="For example, mustard"
        value={other}
        onChange={(value) => set('allergies', [...common, ...value])}
      />
      <ChoiceChips
        multiple
        label="Dietary restrictions"
        options={asOptions(dietOptions)}
        value={values.diets}
        onChange={(value) => set('diets', value)}
      />
      <AppText variant="fine">
        {`${brand.name} can't guarantee that a recipe or product is free of an allergen. Always check labels and ask about cross-contact.`}
      </AppText>
    </>
  );
}

export function TasteFields({ values, errors, set }: FieldsProps) {
  return (
    <>
      <ChoiceChips
        multiple
        label="What do you enjoy?"
        options={asOptions(foodOptions)}
        value={values.foods}
        onChange={(value) => set('foods', value)}
      />
      <View style={{ gap: spacing.sm }}>
        <ChoiceChips
          multiple
          label="Food goals"
          options={goalOptions}
          value={values.goals}
          onChange={(value) => set('goals', value)}
        />
        <AppText variant="fine">
          Optional. We use them to suggest recipes and to say why one fits. They are general
          preferences, not medical advice, and you can clear them at any time.
        </AppText>
      </View>
      <ChoiceChips
        multiple
        label="Favorite cuisines"
        options={asOptions(cuisineOptions)}
        value={values.cuisines}
        onChange={(value) => set('cuisines', value)}
      />
      <TagInput
        label="Ingredients you dislike"
        placeholder="For example, olives"
        value={values.dislikes}
        onChange={(value) => set('dislikes', value)}
      />
      <ChoiceChips
        label="Time you usually have to cook"
        options={cookingTimeOptions}
        value={values.cookingMinutes}
        onChange={(value) => set('cookingMinutes', value)}
      />
      <TextField
        label="Weekly grocery budget"
        hint="Optional. In your own currency."
        inputMode="decimal"
        value={values.weeklyBudget}
        onChangeText={(value) => set('weeklyBudget', value)}
        error={errors.weeklyBudget}
      />
    </>
  );
}
