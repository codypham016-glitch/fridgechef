import { View } from 'react-native';
import Svg, { G, Path, Rect } from 'react-native-svg';

import { Chef } from '@/components/common/chef';
import { gameColors as art, isDecoration, isOutfit } from '@/constants/game-art';
import { chefColors } from '@/constants/theme';

import { decorationDrawings } from './kitchen-scene';

/** A gift out of its box: the chef in an outfit, or a decoration. `size` is its height. */
export function GiftPicture({ id, size }: { id: string; size: number }) {
  if (isOutfit(id)) return <Chef size={size / 1.2} outfit={id} still />;
  if (!isDecoration(id)) return <GiftBox size={size} />;
  const { box, drawing } = decorationDrawings[id];
  return (
    <View aria-hidden style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox={box}>
        {drawing}
      </Svg>
    </View>
  );
}

export function GiftBox({ size }: { size: number }) {
  return (
    <View aria-hidden style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 64 64">
        <G stroke={chefColors.ink} strokeWidth={2.5} strokeLinejoin="round">
          <Rect x={10} y={28} width={44} height={31} rx={5} fill={art.berry} />
          <Rect x={27} y={28} width={10} height={31} fill={art.icing} />
          <Rect x={6} y={19} width={52} height={13} rx={5} fill={art.berry} />
          <Rect x={27} y={19} width={10} height={13} fill={art.icing} />
          <Path
            d="M32 19C22 20 12 15 15 8s14 0 17 11zM32 19c10 1 20-4 17-11s-14 0-17 11z"
            fill={art.icing}
          />
        </G>
      </Svg>
    </View>
  );
}
