import { StyleSheet, View } from 'react-native';

import { colors } from '@/constants/theme';

import { LogoMark } from './logo';

/** Continues the splash screen while the session loads. */
export function LaunchScreen() {
  return (
    <View role="status" aria-label="Loading FridgeChef" style={styles.screen}>
      <LogoMark size={88} color={colors.onForest} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.forest,
  },
});
