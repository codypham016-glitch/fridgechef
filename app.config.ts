import type { ConfigContext, ExpoConfig } from 'expo/config';

import { description, name } from './constants/brand.json';

// Apple wants these to say what the app does with the pictures.
const CAMERA_PERMISSION =
  `${name} uses the camera to scan barcodes and to take photos of your food, so you can add it to your kitchen.`;
const PHOTOS_PERMISSION =
  `${name} uses the photos you choose as pictures of your food, or to read which food is in them.`;

// Set by `eas init`; needed for EAS Update. Builds and local development work without it.
const easProjectId = process.env.EAS_PROJECT_ID;

/**
 * Development and preview builds install next to the store version, with their own name and data.
 * EAS sets APP_VARIANT for each build profile in eas.json. Without it this is the store version.
 */
const variants = {
  development: { name: `${name} Dev`, suffix: '.dev' },
  preview: { name: `${name} Preview`, suffix: '.preview' },
  production: { name, suffix: '' },
} as const;
const variantName = process.env.APP_VARIANT || 'production';
if (!(variantName in variants)) throw new Error(`Unknown APP_VARIANT "${variantName}"`);
const variant = variants[variantName as keyof typeof variants];

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: variant.name,
  // Technical names. They stay the same when the product's name changes.
  slug: 'fridgechef',
  scheme: 'fridgechef',
  version: '1.0.0',
  description,
  orientation: 'default',
  userInterfaceStyle: 'light',
  icon: './assets/images/icon.png',
  backgroundColor: '#FFF8E6',
  ios: {
    // Permanent once the app is on the App Store. Change before the first release if needed.
    bundleIdentifier: `com.fridgechef.app${variant.suffix}`,
    supportsTablet: true,
    config: { usesNonExemptEncryption: false },
  },
  android: {
    // Permanent once the app is on Google Play. Change before the first release if needed.
    package: `com.fridgechef.app${variant.suffix}`,
    // Lets cooking timers ring on time. People can take it away in the phone's settings.
    permissions: ['android.permission.SCHEDULE_EXACT_ALARM'],
    blockedPermissions: [
      // Expo's template asks to draw over other apps. Only development builds need that.
      'android.permission.SYSTEM_ALERT_WINDOW',
      'android.permission.READ_EXTERNAL_STORAGE',
      'android.permission.WRITE_EXTERNAL_STORAGE',
    ],
    adaptiveIcon: {
      backgroundColor: '#FFD45E',
      foregroundImage: './assets/images/android-icon-foreground.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
  },
  web: {
    bundler: 'metro',
    output: 'single',
    favicon: './assets/images/favicon.png',
  },
  plugins: [
    'expo-router',
    'expo-font',
    // Sessions are stored without a biometric prompt, so no Face ID permission is needed.
    ['expo-secure-store', { faceIDPermission: false }],
    'expo-status-bar',
    'expo-image',
    [
      'expo-camera',
      {
        cameraPermission: CAMERA_PERMISSION,
        microphonePermission: false,
        recordAudioAndroid: false,
      },
    ],
    [
      'expo-image-picker',
      {
        photosPermission: PHOTOS_PERMISSION,
        cameraPermission: CAMERA_PERMISSION,
        microphonePermission: false,
      },
    ],
    // Plays the kitchen timer and nothing else.
    [
      'expo-audio',
      { microphonePermission: false, recordAudioAndroid: false, enableBackgroundPlayback: false },
    ],
    // Reminders and timers are planned on the phone itself. Nothing is pushed from a server.
    [
      'expo-notifications',
      {
        enableRemoteNotifications: false,
        color: '#1E5A3A',
        icon: './assets/images/android-icon-monochrome.png',
        sounds: ['./assets/sounds/timer.wav'],
      },
    ],
    '@react-native-community/datetimepicker',
    [
      'expo-splash-screen',
      { backgroundColor: '#FFF8E6', image: './assets/images/splash-icon.png', imageWidth: 140 },
    ],
  ],
  experiments: { typedRoutes: true, reactCompiler: true },
  ...(easProjectId && {
    extra: { eas: { projectId: easProjectId } },
    updates: { url: `https://u.expo.dev/${easProjectId}` },
    // A build only receives updates made for the same native code.
    runtimeVersion: { policy: 'fingerprint' },
  }),
});
