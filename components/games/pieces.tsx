import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { ChefBody, ChefEyes, type ChefMood } from '@/components/common/chef';
import { FoodDrawing } from '@/components/inventory/food-drawing';
import { gameColors as art, type OutfitId } from '@/constants/game-art';
import { chefColors } from '@/constants/theme';
import type { Drop } from '@/features/games/fridge-catch';

const INK = chefColors.ink;
const line = {
  stroke: INK,
  strokeWidth: 2,
  strokeLinejoin: 'round',
  strokeLinecap: 'round',
} as const;

/** One thing that falls. Decorative: the score says in words what a catch meant. */
export function GamePiece({ piece, size }: { piece: Pick<Drop, 'kind' | 'food'>; size: number }) {
  if (piece.kind === 'fresh') {
    return (
      <FoodDrawing
        drawing={(piece as Extract<Drop, { kind: 'fresh' }>).food}
        size={size}
        mood="happy"
      />
    );
  }
  return (
    <View aria-hidden style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 48 48">
        {drawings[piece.food as keyof typeof drawings]}
      </Svg>
    </View>
  );
}

/** A grumpy face and stink lines, so mold is told by more than its color. */
const grump = (x: number, y: number) => (
  <G transform={`translate(${x} ${y})`} fill="none" {...line} strokeWidth={1.8}>
    <Path d="M-7-4l4 2M7-4l-4 2M-3.5 5q3.5-3.5 7 0" />
    <Circle cx={-4} cy={0.5} r={1.3} fill={INK} stroke="none" />
    <Circle cx={4} cy={0.5} r={1.3} fill={INK} stroke="none" />
  </G>
);
const stink = (
  <Path
    d="M14 10q-3-3 0-5t0-4M24 8q-3-3 0-4t0-4M34 10q-3-3 0-5t0-4"
    fill="none"
    {...line}
    stroke={art.moldDark}
    strokeWidth={2.4}
  />
);

const drawings = {
  gingerbread: (
    <>
      <Path
        d="M24 3c6 0 10 4.5 10 9.5 0 3-1.5 5.5-3.5 7 3 .5 6-.5 8.5 0 5 1 5 8 0 8.5-3 .3-5.5 0-7 .5 0 4 5.5 7 6 11 .5 5-7 7-9.5 2.500C27 39 26 36 24 36s-3 3-4.5 6C17 46.5 9.5 44.5 10 39.500c.5-4 6-7 6-11-1.5-.5-4-.2-7-.5-5-.5-5-7.5 0-8.5 2.5-.5 5.5.5 8.5 0-2-1.5-3.5-4-3.5-7C14 7.5 18 3 24 3z"
        fill={art.gingerbread}
        {...line}
      />
      <Circle cx={20.5} cy={11.5} r={1.6} fill={INK} />
      <Circle cx={27.5} cy={11.5} r={1.6} fill={INK} />
      <Path d="M20.5 15q3.5 3 7 0" fill="none" {...line} strokeWidth={1.6} />
      <Circle cx={24} cy={24} r={1.9} fill={art.berry} />
      <Circle cx={24} cy={30.5} r={1.9} fill={art.pine} />
      <Path
        d="M8 21.500l2 2.5-2 2.500M40 21.500l-2 2.5 2 2.500M13.5 37.500l3 0 1.5 2.500M34.5 37.500l-3 0-1.5 2.5"
        fill="none"
        stroke={art.icing}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  cocoa: (
    <>
      <Path d="M36 21h3a7 7 0 0 1 0 14h-4" fill="none" {...line} strokeWidth={7} />
      <Path d="M36 21h3a7 7 0 0 1 0 14h-4" fill="none" stroke={art.berry} strokeWidth={3} />
      <Path d="M7 15h30v20a9 9 0 0 1-9 9H16a9 9 0 0 1-9-9z" fill={art.berry} {...line} />
      <Ellipse cx={22} cy={15} rx={15} ry={4.5} fill={art.cocoa} {...line} />
      <Rect x={12} y={7} width={9} height={8} rx={2.5} fill={art.icing} {...line} />
      <Rect
        x={22}
        y={6}
        width={9}
        height={8}
        rx={2.5}
        fill={art.icing}
        {...line}
        transform="rotate(12 26 10)"
      />
      <Circle cx={17.5} cy={27} r={1.6} fill={INK} />
      <Circle cx={26.5} cy={27} r={1.6} fill={INK} />
      <Path d="M19 31q3 3 6 0" fill="none" {...line} strokeWidth={1.6} />
    </>
  ),
  'moldy bread': (
    <>
      {stink}
      <Path
        d="M9 27c-6-3-4-13 5-13h20c9 0 11 10 5 13v13a4 4 0 0 1-4 4H13a4 4 0 0 1-4-4z"
        fill={art.crumb}
        {...line}
        stroke={INK}
      />
      <Path
        d="M7 24c-3-6 2-10 7-10 2 0 3-2 6-1s4 4 2 7-4 2-6 5-7 3-9-1zM40 44c-4 1-9 0-10-3s1-5 4-5 2-4 5-4v8a4 4 0 0 1 1 4zM36 15c3 0 5 3 4 5s-5 1-6-1 0-4 2-4z"
        fill={art.mold}
        stroke={art.moldDark}
        strokeWidth={1.5}
      />
      <Circle cx={12} cy={19} r={1.3} fill={art.moldDark} />
      <Circle cx={17} cy={17} r={1.3} fill={art.moldDark} />
      <Circle cx={36} cy={40} r={1.3} fill={art.moldDark} />
      {grump(24, 32)}
    </>
  ),
  'moldy cheese': (
    <>
      {stink}
      <Path
        d="M4 27L30 13q13 2 14 14v13a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z"
        fill={art.crumb}
        {...line}
      />
      <Path d="M4 27h40" fill="none" {...line} />
      <Path
        d="M5 36c4-3 8 0 7 3s-3 4-6 4-4-5-1-7zM27 16c4-3 10-2 11 2s-2 5-5 5-3 3-6 2-4-6 0-9zM44 31c-4-1-7 1-6 4s4 4 6 3z"
        fill={art.mold}
        stroke={art.moldDark}
        strokeWidth={1.5}
      />
      <Circle cx={31} cy={19} r={1.3} fill={art.moldDark} />
      <Circle cx={8} cy={39} r={1.2} fill={art.moldDark} />
      {grump(24, 34)}
    </>
  ),
} as const;

/** The chef holding a basket over its head. The rim is at the top of the picture. */
export const CATCHER = { width: 200, height: 292 } as const;

export function ChefWithBasket(props: { size: number; mood: ChefMood; outfit: OutfitId }) {
  const { size, mood, outfit } = props;
  return (
    <View aria-hidden style={{ width: size, height: (size * CATCHER.height) / CATCHER.width }}>
      <Svg width="100%" height="100%" viewBox={`0 -52 ${CATCHER.width} ${CATCHER.height}`}>
        <G stroke={INK} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" fill="none">
          <Path d="M50 140C22 132 14 80 22 6M150 140c28-8 36-60 28-134" strokeWidth={10} />
          <Path d="M76 212v18M124 212v18" strokeWidth={12} />
          <ChefBody mood={mood} outfit={outfit} />
          <ChefEyes mood={mood} />
          <Path d="M14-36h172l-18 40a12 12 0 0 1-11 7H43a12 12 0 0 1-11-7z" fill={art.basket} />
          <Path
            d="M27-16h146M60-34l8 42M100-34v42M140-34l-8 42"
            stroke={art.basketLine}
            strokeWidth={4}
          />
          <Rect x={6} y={-48} width={188} height={18} rx={9} fill={art.basket} />
        </G>
      </Svg>
    </View>
  );
}
