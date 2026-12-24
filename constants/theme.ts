import { Appearance, Platform, type TextStyle } from 'react-native';

/**
 * The palettes in docs/DESIGN.md. Text pairs are checked for contrast in __tests__/theme.test.ts.
 * `forest`, `orange` and `clay` are fills. As text or icons on the page they are `leaf`, `ink` and `rust`.
 */
export const lightColors = {
  /** The page. */
  paper: '#F5F5F1',
  /** Cards, tiles and inputs. */
  raised: '#FFFFFF',
  /** Quiet fills on white: a pressed row, a tile without a photo. */
  neutral: '#ECEDE8',
  ink: '#20251F',
  inkSoft: '#5F665E',
  /** Hairlines. Too faint to be the only edge of an input. */
  rule: '#E3E4DD',
  /** Edges of inputs and chips. */
  edge: '#848B83',

  forest: '#1E4A2F',
  /** Links, chosen things and icons on the page or a card. */
  leaf: '#1E4A2F',
  forestTint: '#DFEBDA',
  /** Small print on the forest header. */
  forestSoft: '#C9DDC8',
  /** Controls on the forest header. */
  forestLift: '#2F6041',
  /** Text on forest, clay and the camera, in both schemes. */
  white: '#FFFFFF',

  /** Warm orange, for adding things and for food to use soon. */
  orange: '#F5962F',
  /** Text on orange, and the page behind the camera, in both schemes. */
  night: '#20251F',
  orangeTint: '#FBD5AB',
  clay: '#A8392A',
  /** Errors, as text on the page or a card. */
  rust: '#A8392A',
  clayTint: '#F9DDD7',

  /** Night at 72%, behind controls that lie over the camera. */
  scrim: 'rgba(32, 37, 31, 0.72)',
};

export const darkColors: typeof lightColors = {
  ...lightColors,
  paper: '#141813',
  raised: '#1F251E',
  neutral: '#2B322A',
  ink: '#ECEFE8',
  inkSoft: '#A9B2A6',
  rule: '#333B31',
  edge: '#7C857A',
  leaf: '#9FD3AC',
  forestTint: '#263D2B',
  orangeTint: '#5A3A14',
  rust: '#F2A093',
  clayTint: '#4A211B',
};

/** Pictures of food: a tile and a line drawn on it, one pair per kind. They carry no other meaning. */
export const lightFoodColors = {
  green: { tile: '#DCEBCF', line: '#2F6B2B' },
  peach: { tile: '#FFE0C7', line: '#B04A12' },
  rose: { tile: '#F9D8D1', line: '#A33A35' },
  butter: { tile: '#FBE7B2', line: '#855C00' },
  blue: { tile: '#D7E8F1', line: '#285E7E' },
  gray: { tile: '#E7E8E2', line: '#5F665E' },
};

export const darkFoodColors: typeof lightFoodColors = {
  green: { tile: '#2A3F26', line: '#A9D79B' },
  peach: { tile: '#4B2F1C', line: '#F6B486' },
  rose: { tile: '#4A2725', line: '#F1AAA2' },
  butter: { tile: '#453716', line: '#EBCB73' },
  blue: { tile: '#20394A', line: '#9CCAE6' },
  gray: { tile: '#31382F', line: '#B4BCB1' },
};

/**
 * Follows the device. Read once, when the app opens: styles are made then, and a change halfway
 * would leave half of them behind. A change shows the next time the app opens.
 */
export const isDark = Appearance.getColorScheme() === 'dark';
export const colors = isDark ? darkColors : lightColors;
export const foodColors = isDark ? darkFoodColors : lightFoodColors;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

export const radius = { control: 12, card: 16, sheet: 24, pill: 999 } as const;

export const breakpoints = { tablet: 768, desktop: 1100 } as const;

export const layout = { form: 560, page: 1040, sidebar: 224, rail: 96 } as const;

export const MIN_TOUCH_TARGET = 44;

export const fonts = {
  regular: 'Figtree_400Regular',
  semibold: 'Figtree_600SemiBold',
  bold: 'Figtree_700Bold',
} as const;

export const typography = {
  title: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 34, letterSpacing: -0.6 },
  heading: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 26, letterSpacing: -0.2 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  strong: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 24 },
  /** Amounts, dates and counts. */
  label: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18 },
  fine: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  tab: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16 },
} as const satisfies Record<string, TextStyle>;

/** For things that float over the page: the add button and messages. */
export const floatShadow = { boxShadow: '0px 4px 16px rgba(32, 37, 31, 0.18)' } as const;

export const isWeb = Platform.OS === 'web';
