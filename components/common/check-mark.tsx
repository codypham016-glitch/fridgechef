import Check from 'lucide-react-native/icons/check';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { colors } from '@/constants/theme';

import { useSpringTo } from './motion';

/** The box of a checkbox. It fills and its mark springs up when it is ticked. The pressable row around it carries the role and state. */
export function CheckMark({ checked }: { checked: boolean }) {
  const spring = useSpringTo('opacity', 'transform');
  return (
    <View aria-hidden style={styles.box}>
      <Animated.View
        style={[
          styles.fill,
          { opacity: checked ? 1 : 0, transform: [{ scale: checked ? 1 : 0.2 }] },
          spring,
        ]}
      >
        <Check size={18} color={colors.white} strokeWidth={3} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    width: 26,
    height: 26,
    flexShrink: 0,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.edge,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fill: {
    position: 'absolute',
    inset: -2,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.forest,
  },
});
