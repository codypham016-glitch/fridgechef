import { CameraView, useCameraPermissions } from 'expo-camera';
import Camera from 'lucide-react-native/icons/camera';
import { useEffect, useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/button';
import { EmptyState, Notice, Skeleton } from '@/components/common/feedback';
import { Panel } from '@/components/common/panel';
import { colors, isWeb, radius } from '@/constants/theme';
import { normalizeBarcode, PRODUCT_BARCODE_TYPES } from '@/features/inventory/barcode';
import { prepareBarcodeDecoder } from '@/services/barcode-decoder';

const HEIGHT = 300;
/** Fast enough to feel instant, without keeping a phone's processor busy. */
const WEB_SCAN_INTERVAL_MS = 150;

/** Live camera that reports the first product barcode it reads. */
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

  if (failed) {
    return (
      <Notice tone="warning">The camera isn&apos;t available. Type the number instead.</Notice>
    );
  }
  if (!permission || (permission.granted && !decoderReady)) return <Skeleton height={HEIGHT} />;
  if (!permission.granted) {
    const blocked = permission.status === 'denied';
    return (
      <Panel>
        <EmptyState
          icon={Camera}
          title={blocked ? "We can't use the camera" : 'Scan with your camera'}
          message={
            blocked
              ? `Allow camera access in your ${isWeb ? 'browser' : 'phone'} settings, or type the number below.`
              : "It's only used to read the barcode. No picture is saved or sent."
          }
        >
          {blocked && !isWeb && !permission.canAskAgain ? (
            <Button
              variant="secondary"
              label="Open settings"
              onPress={() => Linking.openSettings()}
            />
          ) : (
            <Button label={blocked ? 'Try again' : 'Turn on camera'} onPress={turnOn} />
          )}
        </EmptyState>
      </Panel>
    );
  }
  return (
    <View role="img" aria-label="Camera view. Hold a barcode inside the frame." style={styles.box}>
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

const styles = StyleSheet.create({
  box: {
    height: HEIGHT,
    borderRadius: radius.panel,
    overflow: 'hidden',
    backgroundColor: colors.forestDeep,
    alignItems: 'center',
    justifyContent: 'center',
  },
  frame: {
    width: '76%',
    height: 140,
    borderRadius: radius.control,
    borderWidth: 3,
    borderColor: colors.amber,
  },
});
