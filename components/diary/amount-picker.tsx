import { useState } from 'react';

import { ChoiceChips } from '@/components/common/choice-chips';
import { Stepper } from '@/components/common/stepper';
import { TextField } from '@/components/common/text-field';
import { describeAmount, portionsOf, type Dish, type Portion } from '@/features/diary/dishes';
import { toNumber } from '@/features/diary/diary';
import type { Amount } from '@/features/diary/meal-words';

const MAX_WEIGHT = 5000;
/** Named amounts next to the weights. More would hide the usual ones. */
const NAMED = 5;
const isWeight = ({ label }: Portion) => label === 'grams' || label === 'ounces';

/** How much of a food: slices and cups counted in halves, or a weight typed in. */
export function AmountPicker(props: {
  dish: Dish;
  amount: Amount;
  onChange: (amount: Amount) => void;
}) {
  const { dish, amount, onChange } = props;
  // The first one stays among the choices, also when it came from a photo and the table has no name for it.
  const [first] = useState(amount.portion);
  const [typed, setTyped] = useState(String(amount.count));
  const all = portionsOf(dish);
  const named = all.filter((portion) => !isWeight(portion));
  const portions = [
    ...(isWeight(first) || named.slice(0, NAMED).some(({ label }) => label === first.label)
      ? []
      : [first]),
    ...named.slice(0, NAMED),
    ...all.filter(isWeight),
  ];

  function choose(label: string) {
    const portion = portions.find((one) => one.label === label);
    if (!portion || label === amount.portion.label) return;
    // A weight starts at what was chosen before, so switching to grams changes nothing yet.
    const grams = amount.portion.grams * amount.count;
    const count = isWeight(portion) ? Math.round(grams / portion.grams) || 1 : 1;
    setTyped(String(count));
    onChange({ portion, count });
  }

  return (
    <>
      <ChoiceChips
        label="Measured in"
        options={portions.map(({ label }) => ({ value: label, label: label.replace(/^1 /, '') }))}
        value={amount.portion.label}
        onChange={choose}
      />
      {isWeight(amount.portion) ? (
        <TextField
          label={`How many ${amount.portion.label}?`}
          inputMode="decimal"
          value={typed}
          onChangeText={(text) => {
            setTyped(text);
            const count = toNumber(text);
            if (count && count > 0 && count * amount.portion.grams <= MAX_WEIGHT)
              onChange({ ...amount, count });
          }}
          error={validWeight(typed, amount.portion) ? undefined : 'Enter a number, such as 150.'}
        />
      ) : (
        <Stepper
          label="How much?"
          value={Math.max(Math.round(amount.count * 2), 1)}
          min={1}
          max={40}
          format={() => describeAmount(amount.count, amount.portion)}
          onChange={(halves) => onChange({ ...amount, count: halves / 2 })}
        />
      )}
    </>
  );
}

function validWeight(text: string, { grams }: Portion) {
  const count = toNumber(text);
  return count !== null && count > 0 && count * grams <= MAX_WEIGHT;
}
