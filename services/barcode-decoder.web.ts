import { Asset } from 'expo-asset';

/**
 * Some browsers, Safari and Firefox among them, cannot decode barcodes themselves, so expo-camera
 * loads a decoder. By default its WebAssembly comes from a public CDN; this serves our own copy.
 * Call it before showing the camera.
 */
export async function prepareBarcodeDecoder(): Promise<void> {
  if ('BarcodeDetector' in globalThis) return;
  const { setZXingModuleOverrides } = await import('barcode-detector');
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- Metro turns this into a file URL.
  const { uri } = Asset.fromModule(require('zxing-wasm/reader/zxing_reader.wasm'));
  setZXingModuleOverrides({ locateFile: () => uri });
}
