import { Platform, type TextStyle } from 'react-native';

/**
 * The palette in docs/DESIGN.md: light, whatever the device is set to. Text pairs are checked for contrast in __tests__/theme.test.ts.
 * `forest`, `orange` and `clay` are fills. As text or icons on the page they are `leaf`, `ink` and `rust`.
 */
export const colors = {
  /** The page. */
  paper: '#FFF8E6',
  /** Cards, tiles and inputs. */
  raised: '#FFFFFF',
  /** Quiet fills on white: a pressed row, a tile without a photo. */
  neutral: '#F7EFD9',
  /** Under a drawing on a photo. */
  sticker: '#FFF1C9',
  ink: '#17352A',
  inkSoft: '#50635A',
  /** Hairlines. Too faint to be the only edge of an input. */
  rule: '#E8DCBC',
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
  /** Text on forest, clay and the camera. */
  white: '#FFFFFF',

  /** The header of the main sections, and what lies on it. */
  header: '#FFD45E',
  onHeader: '#17352A',
  headerSoft: '#33422F',
  headerLift: '#FFFFFF',
  onHeaderLift: '#17352A',

  /** Warm orange, for adding things and for food to use soon. */
  orange: '#F5962F',
  /** Text on orange, and the page behind the camera. */
  night: '#17352A',
  orangeTint: '#FFDDAE',
  clay: '#A8392A',
  /** Errors, as text on the page or a card. */
  rust: '#A8392A',
  clayTint: '#F9DDD7',

  /** Night at 72%, behind controls that lie over the camera. */
  scrim: 'rgba(23, 53, 42, 0.78)',
};

/**
 * Every main section is a room of its own color: `wall` behind the title, `stripe` in the awning under it,
 * and `floor`, a pale tint of the same color that the content lies on. Text on all three is ink.
 */
export const rooms = {
  today: { wall: '#FFD45E', stripe: '#F9C136', floor: '#FFF6DC' },
  kitchen: { wall: '#A9DDD0', stripe: '#86C9B9', floor: '#EAF6F2' },
  recipes: { wall: '#FFB36B', stripe: '#F79B45', floor: '#FFF2E3' },
  shopping: { wall: '#FFB5A3', stripe: '#F59A85', floor: '#FFF0EB' },
  me: { wall: '#BBD9F3', stripe: '#9AC4E8', floor: '#EDF5FC' },
} as const;
export type Room = keyof typeof rooms;

/**
 * Behind pictures of food: a tile, and a line for its stand-in icon, one pair per kind. They carry no
 * other meaning.
 */
export const foodColors = {
  green: { tile: '#D9F0C9', line: '#2F6B2B' },
  peach: { tile: '#FFDFC6', line: '#A84510' },
  rose: { tile: '#FFDAD2', line: '#A33A35' },
  butter: { tile: '#FFE9B0', line: '#7D5600' },
  blue: { tile: '#CDE8F8', line: '#285E7E' },
  gray: { tile: '#E9ECE4', line: '#50635A' },
};

/** Where food stands in the kitchen: the back wall of each place, and the edge of its shelves. */
export const shelfColors = {
  refrigerator: { back: '#E3F1F4', edge: '#B4D3DB' },
  freezer: { back: '#DCE8F6', edge: '#ABC4E0' },
  pantry: { back: '#FBE8C6', edge: '#D8A868' },
};

/** The chef in components/common/chef.tsx. */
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

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

export const radius = { control: 16, card: 24, sheet: 32, pill: 999 } as const;

export const breakpoints = { tablet: 768, desktop: 1100 } as const;

export const layout = { form: 560, page: 1200, sidebar: 232, rail: 96 } as const;

export const MIN_TOUCH_TARGET = 44;

export const fonts = {
  regular: 'Figtree_400Regular',
  semibold: 'Figtree_600SemiBold',
  bold: 'Figtree_700Bold',
  /** Titles, headings and buttons. */
  display: 'Gabarito_800ExtraBold',
} as const;

export const typography = {
  /** The title of a main section on a computer, and of the front page. */
  hero: { fontFamily: fonts.display, fontSize: 60, lineHeight: 60, letterSpacing: -1.4 },
  /** The same on a phone. */
  display: { fontFamily: fonts.display, fontSize: 40, lineHeight: 42, letterSpacing: -0.8 },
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
