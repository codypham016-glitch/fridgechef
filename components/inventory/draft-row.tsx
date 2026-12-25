import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronUp from 'lucide-react-native/icons/chevron-up';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChoiceChips } from '@/components/common/choice-chips';
import { CheckMark } from '@/components/common/check-mark';
import { DateField } from '@/components/common/date-field';
import { IconButton } from '@/components/common/icon-button';
import { TextField } from '@/components/common/text-field';
import { Touchable } from '@/components/common/touchable';
import { colors, MIN_TOUCH_TARGET, spacing } from '@/constants/theme';
import type { IngredientValues } from '@/features/inventory/ingredient-form';
import { describeKeeping, suggestUseBy } from '@/features/inventory/keeping';
import {
  ingredientCategoryOptions,
  storageLocationOptions,
  storageLocations,
} from '@/features/inventory/options';
import { formatQuantity } from '@/features/inventory/quantity';
import type { Draft, DraftErrors } from '@/features/inventory/suggestions';
import { useNow } from '@/hooks/use-now';
import { formatDay } from '@/utils/dates';

import { FoodPicture } from './food-picture';

/** A suggested ingredient. Tick it to add it, or open it to correct it. */
export function DraftRow(props: {
  draft: Draft;
  errors: DraftErrors;
  open: boolean;
  onToggleOpen: () => void;
  onKeep: (keep: boolean) => void;
  onChange: (changes: Partial<IngredientValues>) => void;
}) {
  const { draft, errors, open, onChange } = props;
  const { values, keep } = draft;
  const { today } = useNow();
  const suggestion = open && values.expirationDate === '' ? suggestUseBy(values, today) : null;
  const name = values.name.trim() || 'No name yet';
  const place = storageLocations[values.location].label;
  const quantity = formatQuantity({
    quantity: Number(values.quantity) || null,
    unit: values.unit.trim() || null,
  });

  return (
    <View role="listitem" style={styles.item}>
      <View style={styles.line}>
        <Touchable
          role="checkbox"
          aria-checked={keep}
          accessibilityLabel={[name, quantity, place].filter(Boolean).join(', ')}
          onPress={() => props.onKeep(!keep)}
          baseStyle={styles.choice}
          hoverStyle={styles.active}
          pressedStyle={styles.active}
        >
          <CheckMark checked={keep} />
          <FoodPicture name={name} category={values.category} size={44} />
          <View style={styles.text}>
            <AppText variant="strong">{name}</AppText>
            <AppText variant="fine">{place}</AppText>
          </View>
          {quantity && (
            <AppText variant="label" style={styles.quantity}>
              {quantity}
            </AppText>
          )}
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
          <TextField
            label="Name"
            value={values.name}
            onChangeText={(value) => onChange({ name: value })}
            error={errors.name}
          />
          <View style={styles.amount}>
            <View style={styles.quantityField}>
              <TextField
                label="Amount"
                inputMode="decimal"
                value={values.quantity}
                onChangeText={(value) => onChange({ quantity: value })}
                error={errors.quantity}
              />
            </View>
            <View style={styles.unitField}>
              <TextField
                label="Unit"
                autoCapitalize="none"
                value={values.unit}
                onChangeText={(value) => onChange({ unit: value })}
                error={errors.unit}
              />
            </View>
          </View>
          <ChoiceChips
            label="Where"
            options={storageLocationOptions}
            value={values.location}
            onChange={(value) => onChange({ location: value })}
          />
          <DateField
            label="Use by"
            value={values.expirationDate}
            onChange={(value) =>
              onChange({ expirationDate: value, dateSource: 'manufacturer_label' })
            }
          />
          {suggestion && (
            <View>
              <Button
                variant="text"
                label={`Use a typical date, ${formatDay(suggestion.date, today)}`}
                subject={name}
                onPress={() =>
                  onChange({ expirationDate: suggestion.date, dateSource: 'user_entered' })
                }
              />
              <AppText variant="fine">
                Usually keeps {describeKeeping(suggestion.days)} in the {place.toLowerCase()}.
              </AppText>
            </View>
          )}
          <ChoiceChips
            label="Category"
            options={ingredientCategoryOptions}
            value={values.category}
            onChange={(value) => onChange({ category: value })}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  item: { borderBottomWidth: 1, borderBottomColor: colors.rule },
  line: { flexDirection: 'row', alignItems: 'center', paddingRight: spacing.sm },
  choice: {
    flex: 1,
    minWidth: 0,
    minHeight: MIN_TOUCH_TARGET + 8,
    paddingLeft: spacing.lg,
    paddingRight: spacing.sm,
    paddingVertical: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  active: { backgroundColor: colors.neutral },
  text: { flex: 1, minWidth: 0 },
  quantity: { flexShrink: 1, maxWidth: '45%', textAlign: 'right' },
  details: {
    paddingTop: spacing.sm,
    paddingBottom: spacing.xl,
    paddingHorizontal: spacing.lg,
    gap: spacing.lg,
  },
  amount: { flexDirection: 'row', gap: spacing.md },
  quantityField: { flex: 3, minWidth: 0 },
  unitField: { flex: 2, minWidth: 0 },
});
