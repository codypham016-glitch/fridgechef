import { ChoiceChips } from '@/components/common/choice-chips';
import { Stepper } from '@/components/common/stepper';
import { dayLabel, mealTypes, weekFrom } from '@/features/planner/week';
import type { MealType } from '@/services/planner';
import type { DateKey } from '@/utils/dates';
import { pluralize } from '@/utils/text';

export type Place = { date: DateKey; meal: MealType; servings: number };

/** When a meal is eaten and by how many. Also how meals move without a mouse. */
export function PlaceFields(props: {
  value: Place;
  /** The first of the seven days to choose from. */
  from: DateKey;
  today: DateKey;
  onChange: (value: Place) => void;
}) {
  const { value, from, today, onChange } = props;
  const days = [...new Set([...weekFrom(from), value.date])].sort();
  return (
    <>
      <ChoiceChips
        label="Day"
        options={days.map((date) => ({ value: date, label: dayLabel(date, today) }))}
        value={value.date}
        onChange={(date) => onChange({ ...value, date })}
      />
      <ChoiceChips
        label="Meal"
        options={mealTypes}
        value={value.meal}
        onChange={(meal) => onChange({ ...value, meal })}
      />
      <Stepper
        label="Servings"
        value={value.servings}
        min={1}
        max={20}
        format={(count) => pluralize(count, 'serving')}
        onChange={(servings) => onChange({ ...value, servings })}
      />
    </>
  );
}
