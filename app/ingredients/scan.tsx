import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { TextField } from '@/components/common/text-field';
import { BarcodeCamera } from '@/components/inventory/barcode-camera';
import { colors, layout, spacing } from '@/constants/theme';
import { normalizeBarcode } from '@/features/inventory/barcode';
import { useClose } from '@/hooks/use-close';

/** Scans for the kitchen or, with `for=diary`, for what someone ate. */
export default function ScanScreen() {
  const params = useLocalSearchParams<{ for?: string; date?: string; meal?: string }>();
  const forDiary = params.for === 'diary';
  const router = useRouter();
  const close = useClose(forDiary ? '/diary' : '/kitchen');
  const insets = useSafeAreaInsets();
  const [typing, setTyping] = useState(false);
  const [typed, setTyped] = useState('');
  const [error, setError] = useState<string>();

  const lookUp = (barcode: string) =>
    router.replace(
      forDiary
        ? {
            pathname: '/diary/add',
            params: {
              barcode,
              ...(params.date && { date: params.date }),
              ...(params.meal && { meal: params.meal }),
            },
          }
        : { pathname: '/ingredients/new', params: { barcode } },
    );

  function submitTyped() {
    const barcode = normalizeBarcode(typed);
    if (barcode) lookUp(barcode);
    else setError("That isn't a product barcode. Check every digit, even the small ones.");
  }

  return (
    <KeyboardAvoidingView
      role="main"
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="light" />
      <View style={[styles.bar, styles.top, { paddingTop: insets.top + spacing.xs }]}>
        <AppText variant="strong" color="white" headingLevel={1} style={styles.title}>
          Scan barcode
        </AppText>
        <Button variant="text" onDark label="Cancel" onPress={close} />
      </View>
      {/* Stops for typing, so a barcode in view can't interrupt it. */}
      <View style={styles.viewfinder}>{!typing && <BarcodeCamera onScan={lookUp} />}</View>
      <View style={[styles.bar, { paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={styles.controls}>
          {typing ? (
            <View style={styles.entry}>
              <TextField
                onDark
                label="Number under the barcode"
                inputMode="numeric"
                autoComplete="off"
                autoFocus
                value={typed}
                onChangeText={(value) => {
                  setTyped(value);
                  setError(undefined);
                }}
                error={error}
                onSubmitEditing={submitTyped}
              />
              <View style={styles.actions}>
                <Button onDark label="Look up" onPress={submitTyped} />
                <Button
                  variant="text"
                  onDark
                  label="Use the camera"
                  onPress={() => setTyping(false)}
                />
              </View>
            </View>
          ) : (
            <Button
              variant="text"
              onDark
              label="Type the number instead"
              onPress={() => setTyping(true)}
            />
          )}
          <AppText variant="fine" color="white">
            The number is sent to Open Food Facts, a public product database.
          </AppText>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.night },
  viewfinder: { position: 'absolute', inset: 0 },
  /** Dark enough to read over any picture. */
  bar: { zIndex: 1, paddingHorizontal: spacing.lg, backgroundColor: colors.scrim },
  top: { flexDirection: 'row', alignItems: 'center', marginBottom: 'auto' },
  title: { flex: 1 },
  controls: {
    width: '100%',
    maxWidth: layout.form,
    marginHorizontal: 'auto',
    paddingTop: spacing.md,
  },
  entry: { gap: spacing.md, marginBottom: spacing.md },
  actions: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg },
});
