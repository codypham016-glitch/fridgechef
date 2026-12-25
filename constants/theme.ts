import { Appearance, Platform, type TextStyle } from 'react-native';

/**
 * The palettes in docs/DESIGN.md. Text pairs are checked for contrast in __tests__/theme.test.ts.
 * `forest`, `orange` and `clay` are fills. As text or icons on the page they are `leaf`, `ink` and `rust`.
 */
export const lightColors = {
  /** The page. */
  paper: '#FFF8E6',
  /** Cards, tiles and inputs. */
  raised: '#FFFFFF',
  /** Quiet fills on white: a pressed row, a tile without a photo. */
  neutral: '#F7EFD9',
  ink: '#17352A',
  inkSoft: '#50635A',
  /** Hairlines. Too faint to be the only edge of an input. */
  rule: '#F0E7CF',
  /** Edges of inputs and chips. */
  edge: '#7F8A78',

  forest: '#1E5A3A',
  /** Links, chosen things and icons on the page or a card. */
  leaf: '#1E5A3A',
  forestTint: '#D9F0C9',
  /** Small print on forest. */
  forestSoft: '#DDEFE0',
  /** Controls on forest. */
  forestLift: '#2F6B49',
  /** Text on forest, clay and the camera, in both schemes. */
  white: '#FFFFFF',

  /** The header of the main sections, and what lies on it. Sunny by day, forest in the dark. */
  header: '#FFD45E',
  onHeader: '#17352A',
  headerSoft: '#4F4313',
  headerLift: '#FFFFFF',
  onHeaderLift: '#17352A',

  /** Warm orange, for adding things and for food to use soon. */
  orange: '#F5962F',
  /** Text on orange, and the page behind the camera, in both schemes. */
  night: '#17352A',
  orangeTint: '#FFDDAE',
  clay: '#A8392A',
  /** Errors, as text on the page or a card. */
  rust: '#A8392A',
  clayTint: '#F9DDD7',

  /** Night at 72%, behind controls that lie over the camera. */
  scrim: 'rgba(23, 53, 42, 0.78)',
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
  leaf: '#C2EACB',
  forestTint: '#263D2B',
  orangeTint: '#5A3A14',
  rust: '#F2A093',
  clayTint: '#4A211B',
  header: '#1E4A2F',
  onHeader: '#FFFFFF',
  headerSoft: '#C9DDC8',
  headerLift: '#2F6041',
  onHeaderLift: '#FFFFFF',
};

/**
 * Behind pictures of food: a tile, and a line for its stand-in icon, one pair per kind. They carry no
 * other meaning. The drawings bring their own colors, so the dark tiles stay light enough for them.
 */
export const lightFoodColors = {
  green: { tile: '#D9F0C9', line: '#2F6B2B' },
  peach: { tile: '#FFDFC6', line: '#A84510' },
  rose: { tile: '#FFDAD2', line: '#A33A35' },
  butter: { tile: '#FFE9B0', line: '#7D5600' },
  blue: { tile: '#CDE8F8', line: '#285E7E' },
  gray: { tile: '#E9ECE4', line: '#50635A' },
};

export const darkFoodColors: typeof lightFoodColors = {
  green: { tile: '#44633F', line: '#CDEBC2' },
  peach: { tile: '#74503A', line: '#FFD9BF' },
  rose: { tile: '#744843', line: '#FFD2CB' },
  butter: { tile: '#6A5A2C', line: '#FBE7AE' },
  blue: { tile: '#3F5E71', line: '#CBE6F7' },
  gray: { tile: '#525C54', line: '#E3E8E0' },
};

/** The chef in components/common/chef.tsx. The same in both schemes. */
export const chefColors = {
  ink: '#17352A',
  door: '#3FA564',
  drawer: '#2F8A50',
  hat: '#FFFFFF',
  cream: '#FFF6DF',
  scarf: '#F5962F',
  mouth: '#FF7A5C',
  cheek: '#FF9F8A',
};

/**
 * Follows the device. Read once, when the app opens: styles are made then, and a change halfway
 * would leave half of them behind. A change shows the next time the app opens.
 */
export const isDark = Appearance.getColorScheme() === 'dark';
export const colors = isDark ? darkColors : lightColors;
export const foodColors = isDark ? darkFoodColors : lightFoodColors;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

export const radius = { control: 16, card: 24, sheet: 32, pill: 999 } as const;

export const breakpoints = { tablet: 768, desktop: 1100 } as const;

export const layout = { form: 560, page: 1200, sidebar: 224, rail: 96 } as const;

export const MIN_TOUCH_TARGET = 44;

export const fonts = {
  regular: 'Figtree_400Regular',
  semibold: 'Figtree_600SemiBold',
  bold: 'Figtree_700Bold',
  /** Titles, headings and buttons. */
  display: 'Gabarito_800ExtraBold',
} as const;

export const typography = {
  title: { fontFamily: fonts.display, fontSize: 32, lineHeight: 36, letterSpacing: -0.4 },
  heading: { fontFamily: fonts.display, fontSize: 22, lineHeight: 27, letterSpacing: -0.1 },
  /** Words on a button. */
  button: { fontFamily: fonts.display, fontSize: 17, lineHeight: 24 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  strong: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 24 },
  /** Amounts, dates and counts. */
  label: { fontFamily: fonts.semibold, fontSize: 13, lineHeight: 18 },
  fine: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  tab: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16 },
} as const satisfies Record<string, TextStyle>;

/** For things that float over the page: the add button and messages. */
export const floatShadow = { boxShadow: '0px 4px 16px rgba(23, 53, 42, 0.2)' } as const;

export const isWeb = Platform.OS === 'web';
