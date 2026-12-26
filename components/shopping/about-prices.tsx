import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { AVERAGES_MONTH, AVERAGES_SOURCE } from '@/constants/price-averages';
import { spacing } from '@/constants/theme';

import { WebLink } from './web-link';

const kinds = [
  [
    'Your price',
    'What you wrote down at that store, with the date. Counted in whole packages. The store may have changed it since.',
  ],
  [
    'US average',
    `An estimate, the same for every store: the average in US cities in ${AVERAGES_MONTH}, for just the amount you need. A whole package can cost more.`,
  ],
  [
    'Store deals',
    'Only on the store’s own page. No store lets us show its current deals beside others, so we link to its weekly ad and never copy a price from it.',
  ],
] as const;

/** Where each kind of price comes from, and what it can't tell. */
export function AboutPrices() {
  return (
    <View style={styles.list}>
      {kinds.map(([name, text]) => (
        <View key={name}>
          <AppText variant="strong">{name}</AppText>
          <AppText variant="label">{text}</AppText>
        </View>
      ))}
      <View style={styles.source}>
        <WebLink
          label="See the averages"
          subject={AVERAGES_SOURCE.name}
          url={AVERAGES_SOURCE.url}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.md },
  source: { alignItems: 'flex-start' },
});
