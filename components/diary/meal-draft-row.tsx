import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronUp from 'lucide-react-native/icons/chevron-up';
import Search from 'lucide-react-native/icons/search';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { CheckMark } from '@/components/common/check-mark';
import { IconButton } from '@/components/common/icon-button';
import { ListCard, ListRow } from '@/components/common/list';
import { TextField } from '@/components/common/text-field';
import { Touchable } from '@/components/common/touchable';
import { colors, radius, spacing } from '@/constants/theme';
import { formatCalories } from '@/features/diary/diary';
import {
  describeAmount,
  searchDishes,
  usualPortion,
  type DishTable,
} from '@/features/diary/dishes';
import { eatenOfDraft, type MealDraft } from '@/features/diary/reading';

import { AmountPicker } from './amount-picker';

/** One food of a meal that was read from a photo or words. Tick it to add it, or open it to correct it. */
export function MealDraftRow(props: {
  draft: MealDraft;
  table: DishTable;
  open: boolean;
  onToggleOpen: () => void;
  onChange: (changes: Partial<MealDraft>) => void;
}) {
  const { draft, table, open, onChange } = props;
  const { name, dish, amount, keep } = draft;
  const { calories } = eatenOfDraft(draft);
  const portion = amount && describeAmount(amount.count, amount.portion);
  const sum = calories === null ? 'Calories not known' : `${formatCalories(calories)} calories`;
  return (
    <View role="listitem" style={styles.item}>
      <View style={styles.line}>
        <Touchable
          role="checkbox"
          aria-checked={keep}
          accessibilityLabel={[name, portion, sum].filter(Boolean).join(', ')}
          onPress={() => onChange({ keep: !keep })}
          baseStyle={styles.choice}
          hoverStyle={styles.active}
          pressedStyle={styles.active}
        >
          <CheckMark checked={keep} />
          <View style={styles.text}>
            <AppText variant="strong">{name}</AppText>
            <AppText variant="label">{[portion, sum].filter(Boolean).join(', ')}</AppText>
          </View>
        </Touchable>
        <IconButton
          quiet
          icon={open ? ChevronUp : ChevronDown}
          expanded={open}
          label={`Correct ${name}`}
          onPress={props.onToggleOpen}
        />
      </View>
      {open && (
        <View style={styles.details}>
          <CountedAs
            name={name}
            counted={dish?.name ?? null}
            table={table}
            onChoose={(next) =>
              onChange({
                dish: next,
                // The amount stays when it was a weight of this food, whatever it is called.
                amount: amount ?? usualPortion(next),
                keep: true,
              })
            }
          />
          {dish && amount && (
            <AmountPicker
              key={dish.id}
              dish={dish}
              amount={amount}
              onChange={(next) => onChange({ amount: next, estimate: false, keep: true })}
            />
          )}
        </View>
      )}
    </View>
  );
}

const CHOICES = 6;

/** Which food the numbers are for, and a search for a better one. */
function CountedAs(props: {
  name: string;
  counted: string | null;
  table: DishTable;
  onChoose: (dish: NonNullable<MealDraft['dish']>) => void;
}) {
  const [text, setText] = useState('');
  const found = searchDishes(props.table, text, CHOICES);
  return (
    <View style={styles.search}>
      <AppText>
        {props.counted
          ? `Counted as: ${props.counted}`
          : 'We have no numbers for this. Search for something close, or add it without calories.'}
      </AppText>
      <TextField
        label="Count it as something else"
        placeholder="Search foods"
        icon={Search}
        inputMode="search"
        value={text}
        onChangeText={setText}
      />
      {found.length > 0 && (
        <ListCard label={`Foods to count ${props.name} as`}>
          {found.map((dish) => (
            <ListRow
              key={dish.id}
              title={dish.name}
              onPress={() => {
                setText('');
                props.onChoose(dish);
              }}
            />
          ))}
        </ListCard>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { borderBottomWidth: 1, borderBottomColor: colors.rule },
  line: { flexDirection: 'row', alignItems: 'center' },
  choice: {
    flex: 1,
    minWidth: 0,
    minHeight: 60,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderRadius: radius.control,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  active: { backgroundColor: colors.neutral },
  text: { flex: 1, minWidth: 0 },
  details: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.sm,
    gap: spacing.lg,
  },
  search: { gap: spacing.sm },
});
