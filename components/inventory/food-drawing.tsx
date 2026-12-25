import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path } from 'react-native-svg';

import { artFace, paintArt } from '@/constants/food-art';
import { foodDrawings } from '@/constants/food-drawings';
import { foodFaces } from '@/constants/food-faces';
import { chefColors } from '@/constants/theme';
import type { FoodLook } from '@/features/inventory/food-picture';

/** `worried` is for food to use very soon. The date beside it says the same in words. */
export type FoodMood = 'happy' | 'worried';

const faceOf = (drawing: FoodLook) =>
  typeof drawing === 'string' ? foodFaces[drawing] : artFace(drawing);

/** One drawn food, with a face when it gets a mood and has room for one. Decorative. */
export function FoodDrawing(props: { drawing: FoodLook; size: number; mood?: FoodMood }) {
  const { drawing, size, mood } = props;
  const face = mood && faceOf(drawing);
  return (
    <View aria-hidden style={{ width: size, height: size }}>
      {typeof drawing === 'string' ? (
        <Image
          source={foodDrawings[drawing]}
          contentFit="contain"
          style={{ width: size, height: size }}
        />
      ) : (
        <Svg width={size} height={size} viewBox="0 0 48 48">
          {paintArt(
            face && 'hidesSign' in face && face.hidesSign ? { ...drawing, sign: null } : drawing,
          ).map(({ d, fill, stroke, width }, index) => (
            <Path
              key={index}
              d={d}
              fill={fill ?? 'none'}
              stroke={stroke ?? 'none'}
              strokeWidth={width}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </Svg>
      )}
      {face && (
        <View style={StyleSheet.absoluteFill}>
          <Svg width={size} height={size} viewBox="0 0 48 48">
            {'clear' in face && face.clear && (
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
