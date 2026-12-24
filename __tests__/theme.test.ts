import { colors } from '@/constants/theme';
import { breakpointFor } from '@/hooks/use-breakpoint';

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (light + 0.05) / (dark + 0.05);
}

type Color = keyof typeof colors;

describe('text contrast meets WCAG AA (4.5:1)', () => {
  it.each<[Color, Color]>([
    ['ink', 'background'],
    ['ink', 'surface'],
    ['ink', 'sageStrong'],
    ['ink', 'amber'],
    ['inkMuted', 'background'],
    ['inkMuted', 'surface'],
    ['inkMuted', 'sageStrong'],
    ['forest', 'background'],
    ['forest', 'sageStrong'],
    ['onForest', 'forest'],
    ['onForest', 'forestHover'],
    ['onForest', 'danger'],
    ['onForestMuted', 'forest'],
    ['onForestMuted', 'forestHover'],
    ['forestDeep', 'sage'],
    ['amberInk', 'background'],
    ['amberInk', 'amberSoft'],
    ['danger', 'surface'],
    ['danger', 'background'],
    ['danger', 'dangerSoft'],
  ])('%s on %s', (text, background) => {
    expect(contrast(colors[text], colors[background])).toBeGreaterThanOrEqual(4.5);
  });
});

it.each<Color>(['background', 'surface'])('control edges are visible on %s (3:1)', (background) => {
  expect(contrast(colors.controlBorder, colors[background])).toBeGreaterThanOrEqual(3);
});

it('switches layout exactly at the breakpoints', () => {
  expect([767, 768, 1099, 1100].map(breakpointFor)).toEqual([
    'mobile',
    'tablet',
    'tablet',
    'desktop',
  ]);
});
