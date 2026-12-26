import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { ChefBody, ChefEyes, ChefFeet, ChefLimb, type ChefMood } from '@/components/common/chef';
import { FoodDrawing } from '@/components/inventory/food-drawing';
import { gameColors as art, type OutfitId } from '@/constants/game-art';
import { chefColors } from '@/constants/theme';
import type { Drop, PowerId } from '@/features/games/fridge-catch';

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
  if (piece.kind === 'power') return <PowerPiece power={piece.food as PowerId} size={size} />;
  return (
    <View aria-hidden style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 48 48">
        {drawings[piece.food as keyof typeof drawings]}
      </Svg>
    </View>
  );
}

/** Help comes in a bubble, so it can't be taken for food. */
export function PowerPiece({ power, size }: { power: PowerId; size: number }) {
  const inside = size * 0.7;
  return (
    <View
      aria-hidden
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}
    >
      <View style={StyleSheet.absoluteFill}>
        <Svg width={size} height={size} viewBox="0 0 48 48">
          <Circle cx={24} cy={24} r={22} fill={art.icing} fillOpacity={0.85} {...line} />
          <Path
            d="M8 20q2-9 10-12"
            fill="none"
            stroke={art.frost}
            strokeWidth={4}
            strokeLinecap="round"
          />
        </Svg>
      </View>
      {/* In a view of its own, or the bubble would lie over it. */}
      <View style={{ zIndex: 1 }}>
        {power === 'honey' ? (
          <FoodDrawing drawing="honey" size={inside} />
        ) : (
          <Svg width={inside} height={inside} viewBox="0 0 48 48">
            {powerArt[power]}
          </Svg>
        )}
      </View>
    </View>
  );
}

const powerArt = {
  ice: (
    <>
      <Path d="M6 16L24 6l18 10v18L24 44 6 34z" fill={art.frost} {...line} strokeWidth={3} />
      <Path d="M6 16l18 10 18-10M24 26v18" fill="none" {...line} strokeWidth={3} />
      <Path d="M12 25v7" stroke={art.snow} strokeWidth={4} strokeLinecap="round" />
    </>
  ),
  mitt: (
    <>
      <Path
        d="M14 32V16q0-12 11-12t11 12v16M15 26C6 26 2 14 9 14q4 0 6 6"
        fill={art.berry}
        {...line}
        strokeWidth={3}
      />
      <Rect
        x={12}
        y={31}
        width={26}
        height={12}
        rx={4}
        fill={art.icing}
        {...line}
        strokeWidth={3}
      />
    </>
  ),
};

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

/** Where food sits in the basket, from its left. */
const BASKET_PLACES = [0.1, 0.34, 0.56] as const;

/** The chef holding a basket over its head. The rim is at the top of the picture. */
export const CATCHER = { width: 200, height: 292 } as const;

export function ChefWithBasket(props: {
  size: number;
  mood: ChefMood;
  outfit: OutfitId;
  /** The last few catches, looking over the rim. */
  basket?: readonly Pick<Drop, 'id' | 'kind' | 'food'>[];
}) {
  const { size, mood, outfit, basket = [] } = props;
  return (
    <View aria-hidden style={{ width: size, height: (size * CATCHER.height) / CATCHER.width }}>
      {basket.map((piece) => {
        // Each keeps its own place, so a new one doesn't push the others around.
        const place = piece.id % BASKET_PLACES.length;
        return (
          <View
            key={piece.id}
            style={{
              position: 'absolute',
              left: size * BASKET_PLACES[place]!,
              top: size * (place % 2 === 0 ? -0.2 : -0.26),
            }}
          >
            <GamePiece piece={piece} size={size * 0.34} />
          </View>
        );
      })}
      <Svg width="100%" height="100%" viewBox={`0 -52 ${CATCHER.width} ${CATCHER.height}`}>
        <G stroke={INK} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" fill="none">
          <ChefLimb d="M54 146C24 138 16 80 24 6M146 146c30-8 38-66 30-140" />
          <ChefFeet />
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
