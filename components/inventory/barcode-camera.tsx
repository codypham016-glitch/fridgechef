import { CameraView, useCameraPermissions } from 'expo-camera';
import { useEffect, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { colors, isWeb, radius, spacing } from '@/constants/theme';
import { normalizeBarcode, PRODUCT_BARCODE_TYPES } from '@/features/inventory/barcode';
import { prepareBarcodeDecoder } from '@/services/barcode-decoder';

/** Fast enough to feel instant, without keeping a phone's processor busy. */
const WEB_SCAN_INTERVAL_MS = 150;

/** Fills its parent with the live camera and reports the first product barcode it reads. */
export function BarcodeCamera({ onScan }: { onScan: (barcode: string) => void }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [decoderReady, setDecoderReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    prepareBarcodeDecoder().then(
      () => setDecoderReady(true),
      () => setFailed(true),
    );
  }, []);

  async function turnOn() {
    try {
      await requestPermission();
    } catch {
      setFailed(true);
    }
  }

  function handleScan(data: string) {
    const barcode = normalizeBarcode(data);
    if (!barcode || done) return;
    setDone(true);
    onScan(barcode);
  }

  if (failed) return <Message>We can&apos;t reach a camera here.</Message>;
  if (!permission || (permission.granted && !decoderReady)) {
    return <View role="status" aria-label="Starting the camera" />;
  }
  if (!permission.granted) {
    const blocked = permission.status === 'denied';
    const needsSettings = blocked && !isWeb && !permission.canAskAgain;
    return (
      <Message
        action={
          needsSettings ? (
            <Button onDark label="Open settings" onPress={() => Linking.openSettings()} />
          ) : (
            <Button onDark label={blocked ? 'Try again' : 'Turn on camera'} onPress={turnOn} />
          )
        }
      >
        {blocked
          ? `The camera is blocked. Allow it in your ${isWeb ? 'browser' : 'phone'} settings.`
          : 'The camera only reads the barcode. No picture is saved or sent.'}
      </Message>
    );
  }
  return (
    <View
      role="img"
      aria-label="Camera view. Hold a barcode inside the frame."
      style={[StyleSheet.absoluteFill, styles.center]}
    >
      <CameraView
        facing="back"
        mute
        style={StyleSheet.absoluteFill}
        barcodeScannerSettings={{
          barcodeTypes: [...PRODUCT_BARCODE_TYPES],
          ...(isWeb && { interval: WEB_SCAN_INTERVAL_MS }),
        }}
        onBarcodeScanned={done ? undefined : ({ data }) => handleScan(data)}
        onMountError={() => setFailed(true)}
      />
      <View pointerEvents="none" style={styles.frame} />
    </View>
  );
}

function Message(props: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <View style={[StyleSheet.absoluteFill, styles.center, styles.message]}>
      <AppText color="raised" role="status" style={styles.text}>
        {props.children}
      </AppText>
      {props.action}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  message: { gap: spacing.lg, paddingHorizontal: spacing.xl },
  text: { maxWidth: 300, textAlign: 'center' },
  frame: {
    width: '76%',
    maxWidth: 420,
    height: 160,
    borderWidth: 3,
    borderRadius: radius.card,
    borderColor: colors.raised,
  },
});
