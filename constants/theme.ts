import { Platform, type TextStyle } from 'react-native';

/** The palette in docs/DESIGN.md. Text pairs are checked for contrast in __tests__/theme.test.ts. */
export const colors = {
  paper: '#F7F2E8',
  raised: '#FFFDF9',
  ink: '#1F1B16',
  /** Reads on paper and raised, but not on forestTint: use ink there. */
  inkSoft: '#6E6559',
  /** Hairlines. Too faint to be the only edge of an input. */
  rule: '#DFD6C5',

  forest: '#1B3A2F',
  forestTint: '#D8E3D6',
  /** Hairlines on forestTint: forest at 20%. */
  tintRule: 'rgba(27, 58, 47, 0.2)',

  /** Ink at 72%, behind controls that lie over the camera. */
  scrim: 'rgba(31, 27, 22, 0.72)',

  /** Status marks. Honey and sage are too light for text, so ink always carries the words. */
  honey: '#C2860F',
  clay: '#A6442E',
  sage: '#7D9471',
} as const;

/** Uneven on purpose. The two largest go between sections. */
export const spacing = { xs: 4, sm: 8, md: 12, lg: 20, xl: 32, xxl: 52, xxxl: 80 } as const;

/** Nothing else is rounded. */
export const radius = { control: 3, raised: 10, pill: 999 } as const;

export const breakpoints = { tablet: 768, desktop: 1100 } as const;

export const layout = { page: 560, spread: 1040, sidebar: 208, rail: 96 } as const;

export const MIN_TOUCH_TARGET = 44;

export const fonts = {
  display: 'Fraunces_Display',
  body: 'Figtree_400Regular',
  bodyStrong: 'Figtree_600SemiBold',
  label: 'DMMono_400Regular',
} as const;

export const typography = {
  /** Fraunces: at most a title and one numeral on a screen. */
  title: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36, letterSpacing: -0.4 },
  numeral: { fontFamily: fonts.display, fontSize: 128, lineHeight: 132, letterSpacing: -4 },
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 23.25 },
  strong: { fontFamily: fonts.bodyStrong, fontSize: 15, lineHeight: 23.25 },
  fine: { fontFamily: fonts.body, fontSize: 12, lineHeight: 18 },
  tab: { fontFamily: fonts.bodyStrong, fontSize: 12, lineHeight: 16 },
  /** Quantities, dates and section headers. */
  mono: {
    fontFamily: fonts.label,
    fontSize: 11,
    lineHeight: 17,
    letterSpacing: 0.88,
    textTransform: 'uppercase',
  },
} as const satisfies Record<string, TextStyle>;

/** The only shadow in the app. */
export const toastShadow = { boxShadow: '0px 2px 12px rgba(31, 27, 22, 0.10)' } as const;

export const isWeb = Platform.OS === 'web';
