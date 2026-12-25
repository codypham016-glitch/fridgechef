import type { ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { chefColors, colors, isDark, radius, spacing } from '@/constants/theme';

const RATIO = 240 / 200;

/**
 * - `happy`: the everyday face.
 * - `cheering`: something went well, such as food used in time or a finished meal.
 * - `worried`: food to use very soon, or something that didn't work.
 * - `sleepy`: nothing to do yet, such as an empty kitchen.
 */
export type ChefMood = 'happy' | 'cheering' | 'worried' | 'sleepy';

/**
 * The little fridge who cooks. Decorative: what it means is always said in words beside it.
 * `size` is the width; it stands a fifth taller.
 */
export function Chef({ size, mood = 'happy' }: { size: number; mood?: ChefMood }) {
  return (
    <View aria-hidden style={{ width: size, height: size * RATIO, flexShrink: 0 }}>
      <Svg width="100%" height="100%" viewBox="0 0 200 240">
        <G stroke={INK} strokeWidth={5} strokeLinejoin="round" strokeLinecap="round" fill="none">
          <Path d="M76 212v18M124 212v18" strokeWidth={12} stroke={LIMB} />
          <Arms mood={mood} />
          <Rect x={48} y={72} width={104} height={142} rx={24} fill={chefColors.door} />
          <Path
            d="M48 160h104v30a24 24 0 0 1-24 24H72a24 24 0 0 1-24-24z"
            fill={chefColors.drawer}
          />
          <Path d="M136 174v18" stroke={chefColors.cream} strokeWidth={7} />
          <Path
            d="M62 78c-4-14-3-20-3-20-20-4-20-34 4-34 6-22 40-26 50-10 18-10 42 4 34 24 10 10 2 24-8 22 0 0 0 8-3 18z"
            fill={chefColors.hat}
          />
          <Path d="M80 50v12M100 46v16M120 50v12" strokeWidth={4} />
          <Face mood={mood} />
          <Path d="M52 152q48 16 96 0l-2 12q-46 14-92 0z" fill={chefColors.scarf} />
          <Path d="M92 164l8 22 12-22z" fill={chefColors.scarf} />
        </G>
      </Svg>
    </View>
  );
}

const INK = chefColors.ink;
/** Arms and legs stand on the page itself, where ink disappears in the dark. */
const LIMB = isDark ? chefColors.door : INK;

function Arms({ mood }: { mood: ChefMood }) {
  if (mood === 'sleepy') {
    return (
      <Path d="M50 138c-14 8-18 24-14 40M150 138c14 8 18 24 14 40" strokeWidth={10} stroke={LIMB} />
    );
  }
  if (mood === 'worried') {
    // Both hands to the cheeks.
    return (
      <Path d="M50 160c-24 2-32-14-22-34M150 160c24 2 32-14 22-34" strokeWidth={10} stroke={LIMB} />
    );
  }
  return (
    <>
      <Path
        d={mood === 'cheering' ? 'M50 136c-18-4-28-20-28-40' : 'M50 140c-20 4-30 18-32 34'}
        strokeWidth={10}
        stroke={LIMB}
      />
      <Path d="M150 136c18-4 28-20 28-38" strokeWidth={10} stroke={LIMB} />
      <Path d="M178 98l4-44" strokeWidth={7} stroke={LIMB} />
      <Path d="M170 20h26l-3 36h-20z" fill={chefColors.scarf} />
    </>
  );
}

function Face({ mood }: { mood: ChefMood }) {
  return (
    <>
      {mood === 'happy' || mood === 'worried' ? (
        <G stroke="none">
          <Circle cx={80} cy={112} r={8} fill={INK} />
          <Circle cx={120} cy={112} r={8} fill={INK} />
          <Circle cx={83} cy={109} r={2.8} fill={chefColors.hat} />
          <Circle cx={123} cy={109} r={2.8} fill={chefColors.hat} />
        </G>
      ) : mood === 'cheering' ? (
        <Path d="M71 114q9-12 18 0M111 114q9-12 18 0" />
      ) : (
        <Path d="M71 110q9 9 18 0M111 110q9 9 18 0" />
      )}
      {mood === 'worried' && <Path d="M70 98l14-6M130 98l-14-6" strokeWidth={4} />}
      <G stroke="none" fill={chefColors.cheek}>
        <Ellipse cx={66} cy={127} rx={8} ry={5} />
        <Ellipse cx={134} cy={127} rx={8} ry={5} />
      </G>
      {mood === 'happy' && <Path d="M84 126q16 22 32 0z" fill={chefColors.mouth} />}
      {mood === 'cheering' && <Path d="M80 123q20 32 40 0z" fill={chefColors.mouth} />}
      {mood === 'worried' && <Path d="M88 136q12-10 24 0" />}
      {mood === 'sleepy' && (
        <>
          <Ellipse cx={100} cy={133} rx={6} ry={5} fill={chefColors.mouth} />
          <Path d="M160 58h14l-14 16h14M178 28h11l-11 13h11" strokeWidth={4} />
        </>
      )}
    </>
  );
}

/** What the chef says, in a bubble that points at it. */
export function ChefSays(props: {
  mood?: ChefMood;
  /** Width of the chef. */
  size?: number;
  children: ReactNode;
}) {
  const { mood, size = 132, children } = props;
  // Large text needs the full width, so the chef moves below it.
  const stacked = useWindowDimensions().fontScale > 1.3;
  return (
    <View style={stacked ? styles.stack : styles.row}>
      <View style={[styles.bubble, !stacked && styles.beside]}>
        {children}
        <View style={[styles.tail, stacked && styles.hidden]}>
          <Svg width={18} height={22} viewBox="0 0 18 22">
            <Path d="M0 0L18 13L0 22z" fill={colors.raised} />
          </Svg>
        </View>
      </View>
      <Chef size={size} mood={mood} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  stack: { alignItems: 'flex-start', gap: spacing.md },
  beside: { flex: 1, minWidth: 0 },
  hidden: { display: 'none' },
  bubble: {
    maxWidth: 460,
    padding: spacing.lg,
    gap: spacing.xs,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
  },
  tail: { position: 'absolute', right: -16, bottom: 28 },
});
