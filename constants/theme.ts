import { Platform, type TextStyle } from 'react-native';

/** Every colour in the app. Text pairs are checked for contrast in __tests__/theme.test.ts. */
export const colors = {
  background: '#FAF7F0',
  surface: '#FFFFFF',
  sage: '#EAF0E6',
  sageStrong: '#D5E0D1',

  forest: '#1F4A3A',
  forestHover: '#2A5D4A',
  forestDeep: '#16352A',
  onForest: '#FFFFFF',
  onForestMuted: '#C3D3C6',

  ink: '#1D2B24',
  inkMuted: '#536058',

  /** Fills only. Too light for text; use amberInk. */
  amber: '#E9A23B',
  amberSoft: '#FBEBCF',
  amberInk: '#854A05',

  danger: '#A5352A',
  dangerHover: '#8A2A21',
  dangerSoft: '#FBE9E5',

  /** Decorative dividers. */
  border: '#E5DFD1',
  /** Edges a person must see to use a control (3:1 on white and background). */
  controlBorder: '#84877A',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

/** Small for tags, control for anything you tap or type in, panel for containers. */
export const radius = { small: 6, control: 12, panel: 20, full: 999 } as const;

export const breakpoints = { tablet: 768, desktop: 1100 } as const;

export const layout = { contentMaxWidth: 1120, formMaxWidth: 560, sidebar: 240, rail: 96 } as const;

export const MIN_TOUCH_TARGET = 44;

export const fonts = {
  display: 'BricolageGrotesque_600SemiBold',
  displayBold: 'BricolageGrotesque_700Bold',
  body: 'Figtree_400Regular',
  bodySemibold: 'Figtree_600SemiBold',
} as const;

export const typography = {
  display: { fontFamily: fonts.display, fontSize: 36, lineHeight: 42, letterSpacing: -0.8 },
  displayCompact: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36, letterSpacing: -0.6 },
  title: { fontFamily: fonts.display, fontSize: 22, lineHeight: 28, letterSpacing: -0.3 },
  heading: { fontFamily: fonts.display, fontSize: 18, lineHeight: 24, letterSpacing: -0.1 },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24 },
  bodyStrong: { fontFamily: fonts.bodySemibold, fontSize: 16, lineHeight: 24 },
  label: { fontFamily: fonts.bodySemibold, fontSize: 15, lineHeight: 20 },
  caption: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  captionStrong: { fontFamily: fonts.bodySemibold, fontSize: 14, lineHeight: 20 },
  tab: { fontFamily: fonts.bodySemibold, fontSize: 12, lineHeight: 16 },
} as const satisfies Record<string, TextStyle>;

export const shadows = {
  panel: { boxShadow: '0px 1px 2px rgba(22, 53, 42, 0.06), 0px 6px 20px rgba(22, 53, 42, 0.05)' },
  toast: { boxShadow: '0px 8px 28px rgba(22, 53, 42, 0.28)' },
} as const;

export const isWeb = Platform.OS === 'web';
