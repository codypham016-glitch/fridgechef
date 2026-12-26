import { memo, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

import { FoodDrawing } from '@/components/inventory/food-drawing';
import type { FoodDrawing as FoodName } from '@/constants/food-drawings';
import { kartColors as art, trackColors } from '@/constants/game-art';
import { chefColors } from '@/constants/theme';
import type { TrackId } from '@/features/games/kart';

const INK = chefColors.ink;
const line = {
  stroke: INK,
  strokeWidth: 3,
  strokeLinejoin: 'round',
  strokeLinecap: 'round',
} as const;

/** One piece of wall, and how high it is drawn. Taller screens get more tiles. */
const PIECE = 840;
const HIGH = 420;
/** What stands at the edge of the counter passes by faster than the wall, so the kitchen has depth. */
const ROW = 760;
const WALL_SPEED = 0.25;
const ROW_SPEED = 0.6;

/** The kitchen behind a race. Decorative. */
export function KartScene(props: { track: TrackId; moved: number; width: number; height: number }) {
  const { track, moved, width, height } = props;
  const strip = (wide: number, speed: number, piece: ReactNode) => (
    <View
      style={[styles.strip, { transform: [{ translateX: -((moved * speed) % wide) }] }]}
      pointerEvents="none"
    >
      {Array.from({ length: Math.ceil(width / wide) + 1 }, (_, copy) => (
        <View key={copy} style={{ width: wide, height: '100%' }}>
          {piece}
        </View>
      ))}
    </View>
  );
  return (
    <View
      aria-hidden
      style={{ height, overflow: 'hidden', backgroundColor: trackColors[track].wall }}
    >
      {strip(PIECE, WALL_SPEED, <WallPiece track={track} />)}
      {strip(ROW, ROW_SPEED, <CounterRow track={track} size={height < 200 ? 52 : 78} />)}
    </View>
  );
}

type Placed = { food: FoodName; x: number; bottom: number };
const shelves: Record<TrackId, Placed[]> = {
  breakfast: [
    { food: 'honey', x: 424, bottom: 232 },
    { food: 'milk', x: 508, bottom: 232 },
    { food: 'strawberry', x: 592, bottom: 232 },
    { food: 'orange', x: 676, bottom: 232 },
  ],
  freezer: [
    { food: 'strawberry', x: 70, bottom: 232 },
    { food: 'shrimp', x: 154, bottom: 232 },
    { food: 'chicken', x: 238, bottom: 232 },
    { food: 'corn', x: 500, bottom: 142 },
    { food: 'broccoli', x: 584, bottom: 142 },
    { food: 'mango', x: 668, bottom: 142 },
  ],
  stove: [
    { food: 'garlic', x: 454, bottom: 142 },
    { food: 'tomato', x: 538, bottom: 142 },
    { food: 'onion', x: 622, bottom: 142 },
    { food: 'bell pepper', x: 706, bottom: 142 },
  ],
};
const rows: Record<TrackId, { food: FoodName; x: number }[]> = {
  breakfast: [
    { food: 'egg', x: 60 },
    { food: 'orange juice', x: 210 },
    { food: 'waffle', x: 330 },
    { food: 'pear', x: 520 },
    { food: 'cream', x: 630 },
  ],
  freezer: [
    { food: 'salmon', x: 90 },
    { food: 'lemon', x: 250 },
    { food: 'spinach', x: 420 },
    { food: 'plum', x: 590 },
  ],
  stove: [
    { food: 'potato', x: 40 },
    { food: 'olive oil', x: 200 },
    { food: 'mushroom', x: 330 },
    { food: 'pumpkin', x: 500 },
    { food: 'lemon', x: 640 },
  ],
};

const WallPiece = memo(function WallPiece({ track }: { track: TrackId }) {
  const color = trackColors[track];
  return (
    <View style={StyleSheet.absoluteFill}>
      {[0, 1, 2, 3, 4, 5, 6].map((seam) => (
        <View key={seam} style={[styles.seam, { left: seam * 120, backgroundColor: color.tile }]} />
      ))}
      {[1, 2, 3, 4, 5, 6, 7].map((seam) => (
        <View
          key={seam}
          style={[styles.course, { bottom: seam * 90, backgroundColor: color.tile }]}
        />
      ))}
      <View style={styles.picture}>
        <Svg width={PIECE} height={HIGH} viewBox={`0 0 ${PIECE} ${HIGH}`}>
          {walls[track]}
        </Svg>
      </View>
      {shelves[track].map(({ food, x, bottom }) => (
        <View key={`${food}${x}`} style={[styles.food, { left: x, bottom }]}>
          <FoodDrawing drawing={food} size={66} mood="happy" />
        </View>
      ))}
    </View>
  );
});

const CounterRow = memo(function CounterRow({ track, size }: { track: TrackId; size: number }) {
  return (
    <View style={StyleSheet.absoluteFill}>
      {rows[track].map(({ food, x }) => (
        <View key={food} style={[styles.food, { left: x, bottom: -4 }]}>
          <FoodDrawing drawing={food} size={size} mood="happy" />
        </View>
      ))}
    </View>
  );
});

const Shelf = ({ x, y, width, color }: { x: number; y: number; width: number; color: string }) => (
  <G>
    <Path
      d={`M${x + 26} ${y + 6}v18q0 8 8 8h5v-26M${x + width - 26} ${y + 6}v18q0 8-8 8h-5v-26`}
      fill={color}
      {...line}
    />
    <Rect x={x} y={y - 6} width={width} height={14} rx={7} fill={color} {...line} />
  </G>
);

/** Icicles under a shelf. */
const Icicles = ({ x, y }: { x: number; y: number }) => (
  <Path
    d={`M${x} ${y}h150l-10 34-12-26-14 40-14-38-12 24-14-30-14 44-16-42-12 22-12-26z`}
    fill={art.snow}
    stroke={art.iceEdge}
    strokeWidth={3}
    strokeLinejoin="round"
  />
);

const Pan = ({ x, size, color }: { x: number; size: number; color: string }) => (
  <G>
    <Path d={`M${x} 96v64`} {...line} strokeWidth={9} />
    <Circle cx={x} cy={96} r={6} fill={art.steel} {...line} />
    <Circle cx={x} cy={160 + size} r={size} fill={color} {...line} />
    <Circle
      cx={x}
      cy={160 + size}
      r={size - 10}
      fill="none"
      stroke={art.steelDark}
      strokeWidth={3}
    />
  </G>
);

const walls: Record<TrackId, ReactNode> = {
  breakfast: (
    <>
      <Rect x={60} y={96} width={280} height={210} rx={18} fill={art.paper} {...line} />
      <Rect x={76} y={112} width={248} height={178} rx={8} fill={art.sky} />
      <Circle cx={262} cy={160} r={26} fill={art.sun} />
      <Path d="M76 250q60-44 124-14 60-34 124 8v40q0 6-6 6H82q-6 0-6-6z" fill={art.grass} />
      <Path d="M200 112v178M76 200h248" stroke={art.paper} strokeWidth={10} />
      <Rect x={76} y={112} width={248} height={178} rx={8} fill="none" {...line} />
      <Path
        d="M52 88h296v26q-10 18-24 0-12 18-25 0-12 18-25 0-12 18-25 0-12 18-25 0-12 18-25 0-12 18-25 0-12 18-25 0-12 18-25 0-12 18-25 0-12 18-25 0-14 18-26 0z"
        fill={art.clothDark}
        {...line}
      />
      <Rect x={44} y={300} width={312} height={14} rx={7} fill={art.paper} {...line} />
      <Shelf x={400} y={194} width={370} color={trackColors.breakfast.shelf} />
    </>
  ),
  freezer: (
    <>
      <Shelf x={40} y={194} width={300} color={trackColors.freezer.shelf} />
      <Icicles x={110} y={204} />
      <Shelf x={470} y={284} width={300} color={trackColors.freezer.shelf} />
      <Icicles x={560} y={294} />
      <G fill={art.snow} stroke={art.iceEdge} strokeWidth={3}>
        <Circle cx={440} cy={130} r={7} />
        <Circle cx={600} cy={110} r={9} />
        <Circle cx={740} cy={160} r={6} />
        <Circle cx={380} cy={290} r={8} />
        <Circle cx={90} cy={330} r={6} />
      </G>
      <Path
        d="M-10 392q60-38 110-12 60-30 120 4 70-34 150-4 60-28 120 2 70-30 130 0 60-26 110 4 55-16 130-1v40H-10z"
        fill={art.snow}
        stroke={art.iceEdge}
        strokeWidth={3}
      />
    </>
  ),
  stove: (
    <>
      <Path d="M20 96h380" {...line} strokeWidth={12} />
      <Path d="M20 96h380" stroke={art.steel} strokeWidth={6} strokeLinecap="round" />
      <Pan x={80} size={42} color={art.coil} />
      <Pan x={190} size={34} color={art.chili} />
      <Path d="M290 96v110" {...line} strokeWidth={9} />
      <Path d="M264 204h52q0 32-26 32t-26-32z" fill={art.steel} {...line} />
      <Path d="M360 96v80" {...line} strokeWidth={9} />
      <Path d="M344 172h32v58q0 8-16 8t-16-8z" fill={art.board} {...line} />
      <Shelf x={430} y={284} width={370} color={trackColors.stove.shelf} />
      <Path d="M470 96h300v70q-150 34-300 0z" fill={art.steel} {...line} />
      <Path d="M470 122h300" stroke={art.steelDark} strokeWidth={4} />
    </>
  ),
};

const styles = StyleSheet.create({
  strip: { ...StyleSheet.absoluteFill, flexDirection: 'row', right: undefined },
  seam: { position: 'absolute', top: 0, bottom: 0, width: 2 },
  course: { position: 'absolute', left: 0, right: 0, height: 2 },
  picture: { position: 'absolute', left: 0, bottom: 0 },
  food: { position: 'absolute' },
});
