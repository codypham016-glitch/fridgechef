import { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { gameColors as art, type OutfitId } from '@/constants/game-art';
import { chefColors } from '@/constants/theme';

/**
 * What the chef wears, on the chef's own 200 by 240 grid and inside its group, which brings the ink
 * outline. The top of its head is at y 72, from x 48 to 152. `Hat` lies under the face, `Scarf` over it.
 */
export function Hat({ outfit }: { outfit: OutfitId }) {
  switch (outfit) {
    case 'knit':
      return (
        <>
          <Path d="M55 80C50 40 76 26 100 26s50 14 45 54z" fill={art.berry} />
          <Path
            d="M60 60l10-9 10 9 10-9 10 9 10-9 10 9 10-9 10 9"
            stroke={art.icing}
            strokeWidth={5}
          />
          <Circle cx={100} cy={20} r={15} fill={art.icing} />
          <Rect x={44} y={68} width={112} height={22} rx={11} fill={art.icing} />
          <Path d="M64 73v12M82 73v12M100 73v12M118 73v12M136 73v12" strokeWidth={3} />
        </>
      );
    case 'earmuffs':
      return (
        <>
          <Path d="M46 104C40 34 160 34 154 104" strokeWidth={17} />
          <Path d="M46 104C40 34 160 34 154 104" strokeWidth={8} stroke={art.frostDark} />
        </>
      );
    case 'reindeer':
      return (
        <>
          <Path
            d="M76 74C74 56 62 46 54 24M66 48C56 48 46 42 40 32M124 74c2-18 14-28 22-50M134 48c10 0 20-6 26-16"
            strokeWidth={15}
          />
          <Path
            d="M76 74C74 56 62 46 54 24M66 48C56 48 46 42 40 32M124 74c2-18 14-28 22-50M134 48c10 0 20-6 26-16"
            strokeWidth={6.5}
            stroke={art.antler}
          />
          <Path d="M54 84C36 82 28 74 26 64c14-4 28 0 36 12z" fill={art.antler} />
          <Path d="M146 84c18-2 26-10 28-20-14-4-28 0-36 12z" fill={art.antler} />
        </>
      );
    case 'snowman':
      return (
        <>
          <Path d="M66 68l-3-50q37-9 74 0l-3 50z" fill={art.coal} />
          <Path d="M65 50q35 8 70 0l-1 16q-34 7-68 0z" fill={art.berry} />
          <Rect x={42} y={64} width={116} height={15} rx={7.5} fill={art.coal} />
          <Path d="M124 48c6-12 18-14 24-10-2 10-12 14-24 10z" fill={art.pine} />
          <Circle cx={123} cy={51} r={5.5} fill={art.berry} />
        </>
      );
    default: {
      const golden = outfit === 'golden_hat';
      return (
        <>
          <Path
            d="M62 78c-4-14-3-20-3-20-20-4-20-34 4-34 6-22 40-26 50-10 18-10 42 4 34 24 10 10 2 24-8 22 0 0 0 8-3 18z"
            fill={golden ? art.gold : chefColors.hat}
          />
          {golden ? (
            <Path
              d="M100 28l6 12 13 2-9.5 9 2 13-11.5-6-11.5 6 2-13-9.5-9 13-2z"
              fill={chefColors.hat}
              strokeWidth={4}
            />
          ) : (
            <Path d="M80 50v12M100 46v16M120 50v12" strokeWidth={4} />
          )}
        </>
      );
    }
  }
}

const scarves: Record<OutfitId, { main: string; stripe?: string }> = {
  chef: { main: chefColors.scarf },
  knit: { main: art.berry, stripe: art.icing },
  earmuffs: { main: art.frost, stripe: art.icing },
  reindeer: { main: art.berry },
  snowman: { main: art.gold, stripe: art.berry },
  golden_hat: { main: chefColors.hat, stripe: art.goldDark },
};

export function Scarf({ outfit }: { outfit: OutfitId }) {
  const { main, stripe } = scarves[outfit];
  return (
    <>
      {outfit === 'earmuffs' && (
        <>
          <Circle cx={45} cy={106} r={18} fill={art.frost} />
          <Circle cx={155} cy={106} r={18} fill={art.frost} />
          <Path d="M38 102q6-6 12-2M150 100q6-4 12 2" stroke={art.icing} strokeWidth={4} />
        </>
      )}
      {outfit === 'reindeer' && <Ellipse cx={100} cy={116} rx={9} ry={7.5} fill={art.berry} />}
      {outfit === 'snowman' && (
        <Path d="M95 112l21 6-21 6z" fill={chefColors.scarf} strokeWidth={3} />
      )}

      {stripe && (
        <G>
          <Path d="M112 162l3 38h20l-5-38z" fill={main} />
          <Path d="M116 178h16M117 189h17" stroke={stripe} strokeWidth={5} />
          <Path d="M112 162l3 38h20l-5-38z" />
        </G>
      )}
      <Path d="M44 152q56 17 112 0l1 12q-57 16-114 0z" fill={main} />
      {stripe && (
        <Path d="M70 159v7M90 163v7M110 163v7M130 159v7" stroke={stripe} strokeWidth={5} />
      )}
      {outfit === 'chef' && <Path d="M92 164l8 22 12-22z" fill={main} />}
      {outfit === 'reindeer' && (
        <>
          <Circle cx={100} cy={175} r={11} fill={art.gold} />
          <Path d="M90 175h20M100 178v7" strokeWidth={3.5} />
        </>
      )}
    </>
  );
}
