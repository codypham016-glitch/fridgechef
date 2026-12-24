import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { PageHeader, Screen } from '@/components/common/screen';
import { TextField } from '@/components/common/text-field';
import { BarcodeCamera } from '@/components/inventory/barcode-camera';
import { spacing } from '@/constants/theme';
import { normalizeBarcode } from '@/features/inventory/barcode';
import { useClose } from '@/hooks/use-close';

export default function ScanScreen() {
  const router = useRouter();
  const close = useClose('/kitchen');
  const [typed, setTyped] = useState('');
  const [error, setError] = useState<string>();

  const lookUp = (barcode: string) =>
    router.replace({ pathname: '/ingredients/new', params: { barcode } });

  function submitTyped() {
    const barcode = normalizeBarcode(typed);
    if (barcode) lookUp(barcode);
    else setError("That isn't a product barcode. Check all the digits, including the small ones.");
  }

  return (
    <Screen narrow>
      <PageHeader title="Scan barcode" subtitle="Point your camera at it, or type the number." />
      <BarcodeCamera onScan={lookUp} />
      <TextField
        label="Or type the number under the barcode"
        inputMode="numeric"
        autoComplete="off"
        value={typed}
        onChangeText={(value) => {
          setTyped(value);
          setError(undefined);
        }}
        error={error}
        onSubmitEditing={submitTyped}
      />
      <View style={styles.actions}>
        <Button variant="secondary" label="Cancel" onPress={close} />
        <Button label="Look up" onPress={submitTyped} style={styles.submit} />
      </View>
      <AppText variant="caption" color="inkMuted">
        The barcode number is sent to Open Food Facts, a public product database.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: spacing.md },
  submit: { flex: 1 },
});
