import { useEffect, useState, type ReactNode } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import Svg, { Circle, ClipPath, Defs, Ellipse, G, Path, Rect } from 'react-native-svg';

import { FoodDrawing } from '@/components/inventory/food-drawing';
import type { FoodDrawing as FoodName } from '@/constants/food-drawings';
import { gameColors as art, type DecorationId } from '@/constants/game-art';
import { chefColors } from '@/constants/theme';
import { FIELD } from '@/features/games/fridge-catch';
import type { SeasonId } from '@/features/games/seasons';

const INK = chefColors.ink;
/** The panes of the window, on the grid of the field. */
const WINDOW = { x: 62, y: 178, width: 236, height: 206 } as const;
/** Where the floor starts. */
export const FLOOR_LINE = 552;

/**
 * The chef's kitchen, on the 360 by 620 grid of the field. `width` is how wide it is on the screen.
 * Decorative. A season draws what is behind the window.
 */
export function KitchenScene(props: {
  width: number;
  season: SeasonId;
  decorations: readonly DecorationId[];
}) {
  const { width, season, decorations } = props;
  const scale = width / FIELD.width;
  const has = (id: DecorationId) => decorations.includes(id);
  return (
    <View aria-hidden style={{ width, height: FIELD.height * scale }}>
      <Layer>
        <Path
          d="M30 135v417M90 135v417M150 135v417M210 135v417M270 135v417M330 135v417"
          stroke={art.wallLine}
          strokeWidth={2}
        />
        <Rect
          x={WINDOW.x - 12}
          y={WINDOW.y - 12}
          width={WINDOW.width + 24}
          height={WINDOW.height + 24}
          rx={22}
          fill={art.frame}
          stroke={INK}
          strokeWidth={3}
        />
        <Defs>
          <ClipPath id="panes">
            <Rect {...WINDOW} rx={12} />
          </ClipPath>
        </Defs>
        <G clipPath="url(#panes)">
          <Rect {...WINDOW} fill={art.sky} />
          {views[season]}
        </G>
      </Layer>
      <View
        style={[
          styles.panes,
          {
            left: WINDOW.x * scale,
            top: WINDOW.y * scale,
            width: WINDOW.width * scale,
            height: WINDOW.height * scale,
            borderRadius: 12 * scale,
          },
        ]}
      >
        <Snow height={WINDOW.height * scale} width={WINDOW.width * scale} dots={far} seconds={16} />
        <Snow height={WINDOW.height * scale} width={WINDOW.width * scale} dots={near} seconds={9} />
      </View>
      <Layer>
        <Rect {...WINDOW} rx={12} stroke={INK} strokeWidth={3} fill="none" />
        <Path d="M180 178v206M62 270h236" stroke={INK} strokeWidth={13} />
        <Path d="M180 179v204M63 270h234" stroke={art.frame} strokeWidth={8} />
        {/* Snow that stayed on the crossbar. */}
        <Path
          d="M64 265q14-9 30-4 16-7 32-1 22-6 48 5zM186 265q18-8 36-3 20-8 38 0 20-5 36 3z"
          fill={art.snow}
        />
        <Rect x={36} y={392} width={288} height={16} rx={8} fill={art.frame} {...line} />

        <Rect x={-10} y={120} width={380} height={15} fill={art.shelf} {...line} />
        <Path
          d="M40 135v14q0 6 6 6h3v-20M320 135v14q0 6-6 6h-3v-20"
          fill={art.shelfFront}
          {...line}
        />
        {has('lights') && <Lights />}

        <Rect x={-10} y={FLOOR_LINE} width={380} height={80} fill={art.floor} {...line} />
        <Path
          d="M0 576h360M0 600h360M70 553v23M190 553v23M300 553v23M20 577v23M130 577v23M250 577v23M80 601v23M210 601v23M320 601v23"
          stroke={art.floorLine}
          strokeWidth={2}
        />
        {has('penguin') && <Penguin />}
        {has('gingerbread_house') && <GingerbreadHouse />}
        {has('tree') && <Tree />}
      </Layer>
    </View>
  );
}

const pantry: FoodName[][] = [
  ['tomato', 'honey', 'lemon', 'bell pepper', 'milk'],
  ['pumpkin', 'garlic', 'strawberry', 'avocado', 'rice'],
];

/** Shelves of food beside the field, where a wide screen has room for them. */
export function SideShelves({ room, scale }: { room: number; scale: number }) {
  const count = Math.min(4, Math.floor((room - 60 * scale) / (62 * scale)));
  if (count < 1) return null;
  return (['left', 'right'] as const).map((side) =>
    pantry.map((foods, row) => (
      <View
        key={`${side}${row}`}
        aria-hidden
        pointerEvents="none"
        style={[
          styles.pantry,
          {
            [side]: (room - count * 62 * scale) / 2 - 14 * scale,
            bottom: (FIELD.height - (row === 0 ? 290 : 440)) * scale,
          },
        ]}
      >
        <View style={[styles.foods, { gap: 10 * scale, paddingHorizontal: 14 * scale }]}>
          {(side === 'left' ? foods : [...foods].reverse()).slice(0, count).map((food) => (
            <FoodDrawing key={food} drawing={food} size={52 * scale} mood="happy" />
          ))}
        </View>
        <View style={[styles.board, { height: 13 * scale, borderWidth: 3 * scale }]} />
      </View>
    )),
  );
}

/** Cupboards over the shelf, where a tall screen has room for them. `height` is down to their lower edge. */
export function Cupboards({ width, height }: { width: number; height: number }) {
  if (height < 110) return null;
  const count = Math.max(3, Math.round(width / 130));
  const each = width / count;
  return (
    <View aria-hidden pointerEvents="none" style={[styles.cupboards, { height }]}>
      {Array.from({ length: count }, (_, index) => (
        <View key={index} style={[styles.door, { width: each - 12 }]}>
          <View style={[styles.knob, index % 2 === 0 ? { right: 14 } : { left: 14 }]} />
        </View>
      ))}
    </View>
  );
}

const line = {
  stroke: INK,
  strokeWidth: 3,
  strokeLinejoin: 'round',
  strokeLinecap: 'round',
} as const;

function Layer({ children }: { children: ReactNode }) {
  return (
    <View style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${FIELD.width} ${FIELD.height}`}>
        {children}
      </Svg>
    </View>
  );
}

const views: Record<SeasonId, ReactNode> = {
  winter: (
    <>
      <Path d="M50 336q60-48 130-14 60-44 130 6v80H50z" fill={art.hill} />
      <Pine x={96} y={352} size={1} />
      <Pine x={126} y={358} size={0.7} />
      <Pine x={268} y={350} size={1.15} />
      <Path d="M50 366q70-26 130-6 70-18 130 4v40H50z" fill={art.snow} />
    </>
  ),
};

function Pine({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <G transform={`translate(${x} ${y}) scale(${size})`}>
      <Path d="M-4 0h8v14h-8z" fill={art.antler} />
      <Path d="M0-62l16 24h-8l14 20h-8l12 20h-52l12-20h-8l14-20h-8z" fill={art.pineDark} />
      <Path d="M0-62l9 14q-9 6-18 0zM-14-18q14 8 28 0l5 8q-19 8-38 0z" fill={art.snow} />
    </G>
  );
}

function Lights() {
  const bulbs = [
    [22, 153, art.berry],
    [66, 166, art.gold],
    [112, 171, art.lampBlue],
    [158, 168, art.berry],
    [202, 168, art.gold],
    [248, 171, art.lampBlue],
    [294, 166, art.berry],
    [338, 153, art.gold],
  ] as const;
  return (
    <>
      <Path d="M-4 136Q88 184 180 154Q272 184 364 136" fill="none" {...line} />
      {bulbs.map(([x, y, color]) => (
        <G key={x}>
          <Ellipse cx={x} cy={y + 8} rx={7} ry={9.5} fill={color} {...line} strokeWidth={2.5} />
          <Path
            d={`M${x - 3} ${y + 5}v4`}
            stroke={art.snow}
            strokeWidth={2.5}
            strokeLinecap="round"
          />
        </G>
      ))}
    </>
  );
}

function Penguin() {
  return (
    <G transform="translate(84 392)">
      <Path d="M-14 0q-6-2-8 2h16zM14 0q6-2 8 2H6z" fill={art.gold} {...line} />
      <Path d="M0-52c18 0 22 16 22 30S14 0 0 0s-22-8-22-22 4-30 22-30z" fill={art.coal} {...line} />
      <Path
        d="M0-36c6-8 15-4 15 6 0 6-2 8-1 12C14-8 8-3 0-3s-14-5-14-15c1-4-1-6-1-12 0-10 9-14 15-6z"
        fill={art.snow}
      />
      <Circle cx={-6} cy={-29} r={2.4} fill={INK} />
      <Circle cx={6} cy={-29} r={2.4} fill={INK} />
      <Path
        d="M-4-24h8l-4 6z"
        fill={art.gold}
        stroke={INK}
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
      <Path d="M-20-16q20 8 40 0l1 6q-21 8-42 0z" fill={art.berry} {...line} strokeWidth={2} />
    </G>
  );
}

function GingerbreadHouse() {
  return (
    <G transform="translate(262 392)">
      <Path d="M22-62h10v18H22z" fill={art.gingerbread} {...line} />
      <Path d="M-32 0v-32L0-60l32 28V0z" fill={art.gingerbread} {...line} />
      <Path
        d="M-42-28L0-66l42 38q2 8-6 8-5 0-7-5-4 6-10 1-4 4-8-3L0-40l-11 13q-4 7-8 3-6 5-10-1-2 5-7 5-8 0-6-8z"
        fill={art.icing}
        {...line}
      />
      <Path d="M-8 0v-14a8 8 0 0 1 16 0V0z" fill={art.cocoa} {...line} strokeWidth={2.5} />
      <Circle cx={-20} cy={-12} r={4} fill={art.berry} />
      <Circle cx={20} cy={-12} r={4} fill={art.pine} />
      <Circle cx={0} cy={-52} r={3.5} fill={art.berry} />
    </G>
  );
}

function Tree() {
  return (
    <G transform="translate(46 572)">
      <Path d="M-14-16h28l-4 20h-20z" fill={art.berry} {...line} />
      <Path
        d="M0-126l22 34h-9l19 28h-10l18 32q-40 20-80 0l18-32h-10l19-28h-9z"
        fill={art.pine}
        {...line}
      />
      <Path
        d="M-14-82q16 8 30-4M-24-50q28 10 48-6"
        stroke={art.icing}
        strokeWidth={4}
        fill="none"
        strokeLinecap="round"
      />
      <Circle cx={-8} cy={-66} r={5} fill={art.gold} />
      <Circle cx={12} cy={-64} r={5} fill={art.berry} />
      <Circle cx={-18} cy={-34} r={5} fill={art.berry} />
      <Circle cx={4} cy={-36} r={5} fill={art.lampBlue} />
      <Circle cx={22} cy={-36} r={5} fill={art.gold} />
      <Path
        d="M0-146l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z"
        fill={art.gold}
        {...line}
        strokeWidth={2.5}
      />
    </G>
  );
}

/** Each decoration by itself, with the part of the field it takes up. */
export const decorationDrawings: Record<DecorationId, { box: string; drawing: ReactNode }> = {
  lights: { box: '40 88 144 144', drawing: <Lights /> },
  penguin: { box: '44 326 80 80', drawing: <Penguin /> },
  gingerbread_house: { box: '210 310 104 104', drawing: <GingerbreadHouse /> },
  tree: { box: '-38 420 168 168', drawing: <Tree /> },
};

/** Two sheets of flakes that slide down behind each other, instead of a view for every flake. */
const far = [
  [8, 12],
  [22, 58],
  [35, 30],
  [48, 82],
  [60, 8],
  [71, 48],
  [84, 74],
  [94, 26],
  [15, 90],
  [55, 62],
] as const;
const near = [
  [12, 34],
  [30, 76],
  [44, 14],
  [66, 54],
  [80, 90],
  [90, 40],
  [58, 34],
] as const;

function Snow(props: {
  width: number;
  height: number;
  dots: readonly (readonly [number, number])[];
  seconds: number;
}) {
  const { width, height, dots, seconds } = props;
  const still = useReducedMotion();
  const [fallen] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (still) return;
    const run = Animated.loop(
      Animated.timing(fallen, {
        toValue: 1,
        duration: seconds * 1000,
        easing: Easing.linear,
        useNativeDriver: false,
      }),
    );
    run.start();
    return () => run.stop();
  }, [still, fallen, seconds]);
  const size = dots === near ? 2.3 : 1.4;
  return (
    <Animated.View
      style={[
        styles.sheet,
        {
          height: height * 2,
          transform: [
            { translateY: fallen.interpolate({ inputRange: [0, 1], outputRange: [-height, 0] }) },
          ],
        },
      ]}
    >
      <Svg width={width} height={height * 2} viewBox="0 0 100 200" preserveAspectRatio="none">
        {[0, 100].map((top) =>
          dots.map(([x, y]) => (
            <Ellipse
              key={`${top}-${x}`}
              cx={x}
              cy={y + top}
              rx={size}
              ry={(size * width) / height}
              fill={art.snow}
            />
          )),
        )}
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cupboards: {
    position: 'absolute',
    top: -4,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingBottom: 12,
    borderBottomWidth: 4,
    borderColor: chefColors.ink,
    backgroundColor: art.shelf,
  },
  door: {
    borderWidth: 3,
    borderTopWidth: 0,
    borderColor: chefColors.ink,
    borderBottomLeftRadius: 14,
    borderBottomRightRadius: 14,
    backgroundColor: art.frame,
  },
  knob: {
    position: 'absolute',
    bottom: 16,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 3,
    borderColor: chefColors.ink,
    backgroundColor: art.gold,
  },
  pantry: { position: 'absolute' },
  foods: { flexDirection: 'row' },
  board: { borderRadius: 99, borderColor: chefColors.ink, backgroundColor: art.shelf },
  panes: { position: 'absolute', overflow: 'hidden' },
  sheet: { position: 'absolute', left: 0, right: 0, top: 0 },
});
