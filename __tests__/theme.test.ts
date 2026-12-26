import { colors, foodColors, rooms } from '@/constants/theme';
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

describe('colors', () => {
  it.each<[Color, Color]>([
    ['ink', 'paper'],
    ['ink', 'raised'],
    ['ink', 'neutral'],
    ['ink', 'forestTint'],
    ['ink', 'orangeTint'],
    ['ink', 'clayTint'],
    ['inkSoft', 'paper'],
    ['inkSoft', 'raised'],
    ['leaf', 'paper'],
    ['leaf', 'raised'],
    ['leaf', 'forestTint'],
    ['rust', 'paper'],
    ['rust', 'raised'],
    ['white', 'forest'],
    ['white', 'forestLift'],
    ['white', 'clay'],
    ['white', 'night'],
    ['forestSoft', 'forest'],
    ['night', 'orange'],
    ['onHeader', 'header'],
    ['headerSoft', 'header'],
    ['leaf', 'header'],
    ['onHeaderLift', 'headerLift'],
  ])('text in %s on %s meets WCAG AA (4.5:1)', (text, background) => {
    expect(contrast(colors[text], colors[background])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(Object.entries(rooms))('words can be read everywhere in the %s room', (_name, room) => {
    for (const ground of [room.wall, room.stripe, room.floor]) {
      expect(contrast(colors.ink, ground)).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(colors.headerSoft, room.wall)).toBeGreaterThanOrEqual(4.5);
    for (const soft of [colors.inkSoft, colors.leaf, colors.rust]) {
      expect(contrast(soft, room.floor)).toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(colors.edge, room.floor)).toBeGreaterThanOrEqual(3);
  });

  it('input and chip edges are visible (3:1)', () => {
    expect(contrast(colors.edge, colors.paper)).toBeGreaterThanOrEqual(3);
    expect(contrast(colors.edge, colors.raised)).toBeGreaterThanOrEqual(3);
  });

  it.each(Object.entries(foodColors))('icons and words show up on the %s tile', (_name, color) => {
    expect(contrast(color.line, color.tile)).toBeGreaterThanOrEqual(3);
    expect(contrast(colors.ink, color.tile)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(colors.leaf, color.tile)).toBeGreaterThanOrEqual(4.5);
  });
});

it('switches layout exactly at the breakpoints', () => {
  expect([767, 768, 1099, 1100].map(breakpointFor)).toEqual([
    'mobile',
    'tablet',
    'tablet',
    'desktop',
  ]);
});
