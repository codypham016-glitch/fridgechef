import { StyleSheet } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { BlankLines, LedgerList, LedgerRow } from '@/components/common/ledger';
import { Screen } from '@/components/common/screen';
import { spacing } from '@/constants/theme';

/** Shopping lists will be written on these lines. See docs/ROADMAP.md. */
export default function ShoppingScreen() {
  return (
    <Screen>
      <AppText variant="mono" headingLevel={1} style={styles.heading}>
        Shopping list
      </AppText>
      <LedgerList>
        <LedgerRow title="Shopping lists aren't ready yet." />
      </LedgerList>
      <BlankLines count={7} />
      <Button label="See what you have" href="/" style={styles.action} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { marginBottom: spacing.md },
  action: { alignSelf: 'flex-start', marginTop: spacing.xl },
});
