import Plus from 'lucide-react-native/icons/plus';
import ScanBarcode from 'lucide-react-native/icons/scan-barcode';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/button';
import { spacing } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';

/** The ways to put food in the kitchen. */
export function AddActions() {
  const mobile = useBreakpoint() === 'mobile';
  return (
    <View style={styles.row}>
      <Button
        variant="secondary"
        icon={ScanBarcode}
        label={mobile ? 'Scan' : 'Scan barcode'}
        href="/ingredients/scan"
      />
      <Button
        icon={Plus}
        label="Add ingredient"
        href="/ingredients/new"
        style={mobile && styles.grow}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.sm },
  grow: { flex: 1 },
});
