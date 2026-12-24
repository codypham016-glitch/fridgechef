/**
 * Who runs FridgeChef, for the legal pages and the stores. The values come from the environment, so
 * nobody ships a made-up address: `npm run check:release` fails while one is missing.
 */
export const company = {
  /** The person or company the stores list as the developer. */
  name: process.env.EXPO_PUBLIC_LEGAL_NAME?.trim() || null,
  supportEmail: process.env.EXPO_PUBLIC_SUPPORT_EMAIL?.trim() || null,
};

/** The day the privacy policy and terms last changed. Change it together with their text. */
export const LEGAL_DATE = 'December 24, 2026';
export const MINIMUM_AGE = 13;
