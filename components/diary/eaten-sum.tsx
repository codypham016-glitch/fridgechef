import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { spacing } from '@/constants/theme';
import { describeCalories, type Eaten } from '@/features/diary/diary';

import { Macros } from './day-total';

/** What an amount comes to. Read aloud when it changes. */
export function EatenSum({ eaten }: { eaten: Eaten }) {
  return (
    <View aria-live="polite" style={styles.sum}>
      <AppText variant="heading">{describeCalories(eaten)}</AppText>
      {eaten.calories !== null && <Macros values={eaten} atLeast={eaten.is_partial} />}
    </View>
  );
}

const styles = StyleSheet.create({ sum: { gap: spacing.xs } });
