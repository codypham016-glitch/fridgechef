import { StyleSheet, View } from 'react-native';

import { ChoiceChips } from '@/components/common/choice-chips';
import { TextField } from '@/components/common/text-field';
import { colors, radius, spacing } from '@/constants/theme';
import { lowerFirst } from '@/features/groceries/catalog';

const ANY = '';

/** Which brand of what was just picked. Never needed: nothing chosen means any brand will do. */
export function BrandPicker(props: {
  name: string;
  brands: readonly string[];
  value: string | null;
  onChange: (brand: string | null) => void;
}) {
  const { name, brands, value } = props;
  const listed = value === null || brands.includes(value);
  return (
    <View style={styles.card}>
      <ChoiceChips
        label={`Which brand of ${lowerFirst(name)}?`}
        options={[
          { value: ANY, label: 'Any brand' },
          ...brands.map((brand) => ({ value: brand, label: brand })),
        ]}
        value={listed ? (value ?? ANY) : null}
        onChange={(brand) => props.onChange(brand || null)}
      />
      <View style={styles.other}>
        <TextField
          label="Another brand"
          maxLength={60}
          autoCorrect={false}
          value={listed ? '' : value}
          onChangeText={(text) => props.onChange(text || null)}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    gap: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
  },
  other: { width: '100%', maxWidth: 320 },
});
