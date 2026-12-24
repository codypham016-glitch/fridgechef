import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronUp from 'lucide-react-native/icons/chevron-up';
import Square from 'lucide-react-native/icons/square';
import SquareCheck from 'lucide-react-native/icons/square-check';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { ChoiceChips } from '@/components/common/choice-chips';
import { DateField } from '@/components/common/date-field';
import { IconButton } from '@/components/common/icon-button';
import { TextField } from '@/components/common/text-field';
import { Touchable } from '@/components/common/touchable';
import { colors, MIN_TOUCH_TARGET, spacing } from '@/constants/theme';
import type { IngredientValues } from '@/features/inventory/ingredient-form';
import {
  ingredientCategoryOptions,
  storageLocationOptions,
  storageLocations,
} from '@/features/inventory/options';
import { formatQuantity } from '@/features/inventory/quantity';
import type { Draft, DraftErrors } from '@/features/inventory/suggestions';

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
  const name = values.name.trim() || 'No name yet';
  const place = storageLocations[values.location].label;
  const quantity = formatQuantity({
    quantity: Number(values.quantity) || null,
    unit: values.unit.trim() || null,
  });
  const Box = keep ? SquareCheck : Square;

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
          <Box size={22} color={keep ? colors.forest : colors.ink} aria-hidden />
          <View style={styles.text}>
            <AppText>{name}</AppText>
            <AppText variant="fine">{place}</AppText>
          </View>
          {quantity && (
            <AppText variant="mono" style={styles.quantity}>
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
            label="Use by, from the package"
            value={values.expirationDate}
            onChange={(value) => onChange({ expirationDate: value })}
          />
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
  active: { backgroundColor: colors.raised },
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
