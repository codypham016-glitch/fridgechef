import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import { foodDrawings, type FoodDrawing as Drawing } from '@/constants/food-drawings';
import { foodFaces } from '@/constants/food-faces';
import { chefColors } from '@/constants/theme';

/** `worried` is for food to use very soon. The date beside it says the same in words. */
export type FoodMood = 'happy' | 'worried';

/** One drawn food, with a face when it gets a mood and has room for one. Decorative. */
export function FoodDrawing(props: { drawing: Drawing; size: number; mood?: FoodMood }) {
  const { drawing, size, mood } = props;
  const face = mood && foodFaces[drawing];
  return (
    <View aria-hidden style={{ width: size, height: size }}>
      <Image
        source={foodDrawings[drawing]}
        contentFit="contain"
        style={{ width: size, height: size }}
      />
      {face && (
        <View style={StyleSheet.absoluteFill}>
          <Svg width={size} height={size} viewBox="0 0 48 48">
            {face.clear && (
              <Ellipse cx={face.x} cy={face.y + 1.6} rx={7.4} ry={5.2} fill={face.clear} />
            )}
            <G fill={chefColors.ink}>
              <Circle cx={face.x - 4} cy={face.y} r={1.6} />
              <Circle cx={face.x + 4} cy={face.y} r={1.6} />
            </G>
            <G
              stroke={chefColors.ink}
              strokeWidth={1.4}
              strokeLinecap="round"
              fill="none"
              transform={`translate(${face.x} ${face.y})`}
            >
              {mood === 'happy' ? (
                <Path d="M-3 3q3 3 6 0" />
              ) : (
                <Path d="M-3 5q3-3 6 0M-6 -2.4l3-1.6M6 -2.4l-3-1.6" />
              )}
            </G>
          </Svg>
        </View>
      )}
    </View>
  );
}
