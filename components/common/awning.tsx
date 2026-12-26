import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { rooms, type Room } from '@/constants/theme';

const SCALLOP = 44;
/** How far each flap hangs before it turns round, for its width. */
const DROP = 0.27;

/** The striped edge of a store's awning, between the wall of a room and what lies under it. Decorative. */
export function Awning(props: {
  room: Room;
  /** Width of one flap. */
  flap?: number;
  /** What shows between the flaps, when it isn't what the awning stands on. */
  under?: string;
}) {
  const { room, flap = SCALLOP, under } = props;
  const { width } = useWindowDimensions();
  const { wall, stripe } = rooms[room];
  const drop = Math.round(flap * DROP);
  const height = drop + flap / 2;
  const count = Math.ceil(width / flap);
  const shape = (index: number) =>
    `M${index * flap} 0h${flap}v${drop}a${flap / 2} ${flap / 2} 0 0 1 -${flap} 0z`;
  const every = (rest: number) =>
    Array.from({ length: count }, (_, index) => (index % 2 === rest ? shape(index) : '')).join('');
  return (
    <View aria-hidden style={[styles.awning, { height, backgroundColor: under }]}>
      <Svg width={count * flap} height={height}>
        <Path d={every(0)} fill={stripe} />
        <Path d={every(1)} fill={wall} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  awning: { overflow: 'hidden', pointerEvents: 'none' },
});
