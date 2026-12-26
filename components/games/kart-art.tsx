import { memo, type ReactNode } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { kartColors as art } from '@/constants/game-art';
import { chefColors } from '@/constants/theme';
import type { Build, ItemKind, Racer } from '@/features/games/kart';

const INK = chefColors.ink;
const line = {
  stroke: INK,
  strokeWidth: 3,
  strokeLinejoin: 'round',
  strokeLinecap: 'round',
} as const;

/** Karts are drawn on a grid of 150 by 110, facing right. */
export const KART_RATIO = 110 / 150;

/** A kart made of the parts someone picked, with its driver. Decorative. Drawn again only when it changes. */
export const Kart = memo(function Kart(props: {
  build: Build;
  driver?: Racer['id'];
  width: number;
  boosting?: boolean;
  /** Under a pot lid that takes the next hit. */
  lid?: boolean;
}) {
  const { build, driver = 'you', width, boosting, lid } = props;
  return (
    <View aria-hidden style={{ width, height: width * KART_RATIO }}>
      <Svg width={width} height={width * KART_RATIO} viewBox="0 0 150 110">
        {boosting && (
          <G>
            <Path d="M24 64Q-6 54 2 68Q-10 76 6 80Q4 90 26 78z" fill={art.flame} {...line} />
            <Path d="M24 67Q8 64 11 71Q6 76 24 75z" fill={art.flameCore} />
          </G>
        )}
        {build.extra !== 'pretzel' && extraArt[build.extra]}
        <G transform="translate(76 14)">{drivers[driver]}</G>
        {bodyArt[build.body]}
        {build.extra === 'pretzel' && extraArt.pretzel}
        <G transform="translate(46 88)">{wheelArt[build.wheels]}</G>
        <G transform="translate(112 88)">{wheelArt[build.wheels]}</G>
        {lid && (
          <G>
            <Path
              d="M8 78C8 26 40 8 77 8s69 18 69 70z"
              fill={art.steel}
              fillOpacity={0.45}
              {...line}
            />
            <Path
              d="M26 62q4-28 30-38"
              fill="none"
              stroke={art.paper}
              strokeWidth={5}
              strokeLinecap="round"
            />
            <Rect x={67} y={0} width={20} height={10} rx={5} fill={art.chili} {...line} />
          </G>
        )}
      </Svg>
    </View>
  );
});

const bodyArt: Record<Build['body'], ReactNode> = {
  banana: (
    <>
      <Path
        d="M20 50C24 78 48 90 82 88C114 86 136 66 138 42C138 36 130 35 128 41C120 58 104 64 82 64C58 64 42 58 34 46C30 40 19 42 20 50z"
        fill={art.banana}
        {...line}
      />
      <Path
        d="M38 66Q58 77 84 75T122 58"
        fill="none"
        stroke={art.bananaLine}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Path d="M128 41l4-9 9 3-3 8z" fill={art.stem} {...line} />
    </>
  ),
  eggplant: (
    <>
      <Path
        d="M28 58C40 46 60 50 82 50C112 48 140 52 142 70C143 88 118 90 92 90H50C30 90 18 72 28 58z"
        fill={art.eggplant}
        {...line}
      />
      <Path
        d="M96 60Q120 58 130 68"
        fill="none"
        stroke={art.eggplantShine}
        strokeWidth={5}
        strokeLinecap="round"
      />
      <Path d="M20 58l14-10 14 4-6 9 5 9-9 2-2 11-12-9-10-3z" fill={art.leaf} {...line} />
    </>
  ),
  loaf: (
    <>
      <Path
        d="M24 88Q18 88 18 80V62Q8 46 30 46H124Q144 46 134 62V80Q134 88 126 88z"
        fill={art.loaf}
        {...line}
      />
      <Path d="M20 62Q12 49 30 49H122Q140 49 132 62z" fill={art.crust} />
      <Path
        d="M40 52l8 10M62 52l8 10M112 52l8 10"
        fill="none"
        stroke={art.loafCut}
        strokeWidth={5}
        strokeLinecap="round"
      />
    </>
  ),
  melon: (
    <>
      <Path d="M14 52H140C138 78 116 92 77 92S16 78 14 52z" fill={art.rind} {...line} />
      <Path d="M22 53H132C129 73 110 84 77 84S25 73 22 53z" fill={art.rindPale} />
      <Path d="M28 53H126C122 70 106 78 77 78S32 70 28 53z" fill={art.melon} />
      <G fill={INK}>
        <Ellipse cx={50} cy={64} rx={2.4} ry={4} />
        <Ellipse cx={76} cy={69} rx={2.4} ry={4} />
        <Ellipse cx={103} cy={64} rx={2.4} ry={4} />
      </G>
      <Path d="M14 52H140" {...line} />
    </>
  ),
};

/** Around their own middle, so they can turn. */
const wheelArt: Record<Build['wheels'], ReactNode> = {
  orange: (
    <>
      <Circle r={18} fill={art.orange} {...line} />
      <Circle r={13} fill={art.orangePale} />
      <Path d="M0-12V12M-10.4-6L10.4 6M-10.4 6L10.4-6" stroke={art.orange} strokeWidth={3} />
    </>
  ),
  donut: (
    <>
      <Circle r={18} fill={art.dough} {...line} />
      <Circle r={14} fill={art.icing} />
      <Path
        d="M-9-5l3-3M6-9l3 3M8 5l-3 4M-6 8l-4-3"
        stroke={art.sprinkle}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <Circle r={5} fill={art.paper} {...line} />
    </>
  ),
  cookie: (
    <>
      <Circle r={18} fill={art.cookie} {...line} />
      <G fill={art.chocolate}>
        <Circle cx={-7} cy={-6} r={3.2} />
        <Circle cx={6} cy={-8} r={2.6} />
        <Circle cx={8} cy={5} r={3.2} />
        <Circle cx={-4} cy={8} r={2.8} />
        <Circle cx={0} cy={0} r={2.2} />
      </G>
    </>
  ),
  onion: (
    <>
      <Circle r={18} fill={art.crust} {...line} />
      <Circle r={11} fill={art.onion} {...line} />
      <Circle r={5} fill={art.paper} {...line} />
    </>
  ),
};

const extraArt: Record<Build['extra'], ReactNode> = {
  chili: (
    <>
      <Path
        d="M58 44C46 34 26 32 8 44C4 48 8 52 12 51C28 50 42 56 54 56z"
        fill={art.chili}
        {...line}
      />
      <Path d="M52 40l12 2-2 14-12 1q-4-9 2-17z" fill={art.leaf} {...line} />
    </>
  ),
  soda: (
    <>
      <Rect x={10} y={30} width={48} height={26} rx={7} fill={art.soda} {...line} />
      <Path d="M22 30v26M48 30v26" {...line} />
      <Path
        d="M28 46q4-8 8 0t7-1"
        fill="none"
        stroke={art.paper}
        strokeWidth={4}
        strokeLinecap="round"
      />
    </>
  ),
  lettuce: (
    <>
      <Path d="M36 60V34" {...line} strokeWidth={6} />
      <Path
        d="M6 34q-4-10 6-12 2-10 13-6 8-8 16 0 11-3 12 7 9 4 4 12-10 6-24 4T6 34z"
        fill={art.lettuce}
        {...line}
      />
      <Path
        d="M14 30q18-8 36-2"
        fill="none"
        stroke={art.leaf}
        strokeWidth={3}
        strokeLinecap="round"
      />
    </>
  ),
  pretzel: (
    <>
      <Path
        d="M126 84C142 88 149 78 143 68S128 60 126 68s8 14 16 12M127 85C141 92 148 86 146 78"
        fill="none"
        stroke={INK}
        strokeWidth={13}
        strokeLinecap="round"
      />
      <Path
        d="M126 84C142 88 149 78 143 68S128 60 126 68s8 14 16 12"
        fill="none"
        stroke={art.pretzel}
        strokeWidth={7}
        strokeLinecap="round"
      />
    </>
  ),
};

const eyes = (
  <G fill={INK}>
    <Circle cx={12} cy={26} r={3} />
    <Circle cx={26} cy={26} r={3} />
    <Path d="M15 32q4 4 8 0" fill="none" {...line} strokeWidth={2.4} />
  </G>
);

/** Heads and shoulders on a grid of 38 wide. The body of the kart covers the rest. */
const drivers: Record<Racer['id'], ReactNode> = {
  pepper: (
    <>
      <Path
        d="M4 56C-2 40 0 14 12 13q8-3 8 1 0-4 8-1c12 1 14 27 8 43z"
        fill={art.pepper}
        {...line}
      />
      <Path d="M20 14V3q0-4 6-4" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
      <Path
        d="M20 13V3q0-4 6-4"
        fill="none"
        stroke={art.leaf}
        strokeWidth={4}
        strokeLinecap="round"
      />
      {eyes}
    </>
  ),
  muffin: (
    <>
      <Path d="M5 26h30l-3 30H8z" fill={art.muffin} {...line} />
      <Path
        d="M2 22C-4 10 8 0 20 0s24 10 18 22q-9 6-18 1-9 5-18-1z"
        fill={art.muffinTop}
        {...line}
      />
      <G fill={art.berryShine}>
        <Circle cx={11} cy={11} r={2.6} />
        <Circle cx={23} cy={7} r={2.6} />
        <Circle cx={30} cy={15} r={2.6} />
      </G>
      <G transform="translate(1 9)">{eyes}</G>
    </>
  ),
  you: (
    <>
      <Path d="M4 52V22Q4 12 14 12H26Q36 12 36 22V52z" fill={chefColors.door} {...line} />
      <Path
        d="M8 13V6Q0 3 3-4 7-10 13-7 19-14 26-8 35-11 37-3 39 4 32 6V13z"
        fill={chefColors.hat}
        {...line}
      />
      <Path d="M4 40H36V46H4z" fill={chefColors.scarf} {...line} />
      <Path d="M5 41l-14-4 3 10 11-1z" fill={chefColors.scarf} {...line} />
      <Circle cx={8.5} cy={31} r={3} fill={chefColors.cheek} />
      <Circle cx={30.5} cy={31} r={3} fill={chefColors.cheek} />
      {eyes}
    </>
  ),
  roma: (
    <>
      <Path
        d="M2 34C2 16 10 8 20 8S38 16 38 34 32 56 20 56 2 50 2 34z"
        fill={art.tomato}
        {...line}
      />
      <Path
        d="M20 10l-9-5M20 10l9-5M20 10l-3 8M20 10l5 7M20 10V1"
        stroke={art.leaf}
        strokeWidth={5}
        strokeLinecap="round"
      />
      {eyes}
    </>
  ),
  dilly: (
    <>
      <Path d="M6 56V18Q6 0 20 0T34 18V56z" fill={art.pickle} {...line} />
      <G fill={art.leaf}>
        <Circle cx={13} cy={12} r={2} />
        <Circle cx={26} cy={9} r={2} />
        <Circle cx={29} cy={40} r={2} />
        <Circle cx={12} cy={42} r={2} />
      </G>
      <Path d="M7 19H33" {...line} strokeWidth={5} stroke={art.soda} />
      {eyes}
    </>
  ),
};

/** What lies on the counter. `width` is that of the drawing; what has a length is as long as its patch. */
export const TrackItem = memo(function TrackItem(props: {
  kind: ItemKind;
  width: number;
  height: number;
  /** A burner that is on. */
  hot?: boolean;
}) {
  const { kind, width, height, hot = false } = props;
  const { box, stretch, drawing } = itemArt[kind];
  return (
    <View aria-hidden style={{ width, height }}>
      <Svg
        width={width}
        height={height}
        viewBox={box}
        preserveAspectRatio={stretch ? 'none' : 'xMidYMid meet'}
      >
        {typeof drawing === 'function' ? drawing(hot) : drawing}
      </Svg>
    </View>
  );
});

const itemArt: Record<
  ItemKind,
  { box: string; stretch?: boolean; drawing: ReactNode | ((hot: boolean) => ReactNode) }
> = {
  flour: {
    box: '0 0 200 50',
    stretch: true,
    drawing: (
      <>
        <Path
          d="M8 28q-6-12 14-13 10-12 32-7 16-9 38-1 24-8 42 0 22-6 36 4 30 0 22 16 4 13-22 13-14 9-34 4-22 8-44 1-20 7-40-1-42 4-44-16z"
          fill={art.flour}
          stroke={art.flourEdge}
          strokeWidth={3}
        />
        <G fill={art.flourEdge}>
          <Circle cx={40} cy={26} r={2} />
          <Circle cx={78} cy={18} r={2} />
          <Circle cx={112} cy={32} r={2} />
          <Circle cx={152} cy={22} r={2} />
        </G>
      </>
    ),
  },
  ice: {
    box: '0 0 200 50',
    stretch: true,
    drawing: (
      <>
        <Path
          d="M10 12L44 5 96 9l52-5 40 10 8 16-22 14-50 2-46-3-44 3L6 34z"
          fill={art.ice}
          stroke={art.iceEdge}
          strokeWidth={3}
          strokeLinejoin="round"
        />
        <Path
          d="M34 16l26-3M80 30l34-4M136 18l24-2M42 36l14-2"
          stroke={art.paper}
          strokeWidth={4}
          strokeLinecap="round"
        />
      </>
    ),
  },
  burner: {
    box: '0 0 100 50',
    stretch: true,
    drawing: (hot) => (
      <>
        <Rect x={3} y={3} width={94} height={44} rx={12} fill={art.coil} {...line} />
        <G fill="none" stroke={hot ? art.hot : art.steelDark} strokeWidth={4.5}>
          <Circle cx={29} cy={25} r={15} />
          <Circle cx={29} cy={25} r={6} />
          <Circle cx={71} cy={25} r={15} />
          <Circle cx={71} cy={25} r={6} />
        </G>
        {hot && (
          <Path
            d="M30 44q-7-8 0-15 1 5 4 5 1-8-3-13 14 6 11 18-1 5-5 6zM66 44q-7-8 0-15 1 5 4 5 1-8-3-13 14 6 11 18-1 5-5 6z"
            fill={art.hotCore}
            stroke={art.hot}
            strokeWidth={2.5}
          />
        )}
      </>
    ),
  },
  butter: {
    box: '0 0 60 40',
    drawing: (
      <>
        <Path
          d="M4 30q0-8 12-8h30q12 1 11 9-2 7-16 6-22 3-32-1-5-2-5-6z"
          fill={art.puddle}
          {...line}
        />
        <Path d="M14 12l26-4 8 6v14l-26 4-8-6z" fill={art.butter} {...line} />
        <Path d="M14 12l8 6 26-4M22 18v14" fill="none" {...line} strokeWidth={2.4} />
      </>
    ),
  },
  chili: {
    box: '0 -6 60 46',
    drawing: (
      <>
        <Path
          d="M46 10C46 26 30 38 10 33 6 32 6 27 11 27 25 27 32 20 33 9z"
          fill={art.chili}
          {...line}
        />
        <Path
          d="M30 10q8-7 18 0M39 7q0-5 5-6"
          fill="none"
          stroke={INK}
          strokeWidth={8}
          strokeLinecap="round"
        />
        <Path
          d="M30 10q8-7 18 0M39 7q0-5 5-6"
          fill="none"
          stroke={art.leaf}
          strokeWidth={4}
          strokeLinecap="round"
        />
      </>
    ),
  },
  berry: {
    box: '0 0 40 40',
    drawing: (
      <>
        <Circle cx={20} cy={21} r={14} fill={art.berry} {...line} />
        <Path
          d="M14 15l3-4 3 3 3-3 3 4-3 3h-6z"
          fill={INK}
          stroke={INK}
          strokeWidth={2}
          strokeLinejoin="round"
        />
        <Circle cx={13} cy={24} r={2.6} fill={art.berryShine} />
      </>
    ),
  },
  bag: {
    box: '0 0 50 50',
    drawing: (
      <>
        <Path d="M9 14l3 32h26l3-32z" fill={art.bag} {...line} />
        <Path d="M7 5l4 3 5-4 5 4 5-4 5 4 5-4 7 5-2 9H9z" fill={art.bagFold} {...line} />
        <Path d="M20 28q0-6 6-6 5 0 5 5 0 3-5 5v3" fill="none" {...line} strokeWidth={3.4} />
        <Circle cx={26} cy={40} r={2.2} fill={INK} />
      </>
    ),
  },
  board: {
    box: '0 0 110 60',
    drawing: (
      <>
        <Path d="M4 54L90 12q8-3 12 4l4 38z" fill={art.board} {...line} />
        <Path d="M92 17l5 31H79z" fill={art.crust} />
        <Path d="M26 50L82 23" stroke={art.clothDark} strokeWidth={7} strokeDasharray="11 9" />
      </>
    ),
  },
};

export function FlyingEgg({ size }: { size: number }) {
  return (
    <View aria-hidden style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 40 40">
        <Ellipse cx={20} cy={20} rx={16} ry={12} fill={art.egg} {...line} />
        <Ellipse cx={26} cy={15} rx={3.5} ry={2} fill={art.paper} />
      </Svg>
    </View>
  );
}
