import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Section } from '@/components/common/list';
import { spacing } from '@/constants/theme';
import type { Unlocker } from '@/features/recipes/browse';
import { pluralize } from '@/utils/text';

/** SuperCook's "Do you have?": the foods that would open the most recipes, one tap to add. */
export function DoYouHave(props: { unlockers: readonly Unlocker[] }) {
  if (props.unlockers.length === 0) return null;
  return (
    <Section title="Do you have?" space="sm">
      <AppText variant="fine">
        {'If one of these is at home, add it, and that many more recipes need no shopping.'}
      </AppText>
      <View style={styles.row}>
        {props.unlockers.map((item) => (
          <Button
            key={item.name}
            variant="secondary"
            label={`${item.name}, ${pluralize(item.unlocks, 'recipe')}`}
            subject="add to the kitchen"
            href={{ pathname: '/ingredients/new', params: { name: item.name } }}
          />
        ))}
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm },
});
