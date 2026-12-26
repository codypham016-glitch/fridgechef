import { brand } from '@/constants/brand';
import { StyleSheet, View } from 'react-native';

import { colors } from '@/constants/theme';

import { LogoMark } from './logo';
import { Pulse } from './motion';

/** Continues the splash screen while the session loads. */
export function LaunchScreen() {
  return (
    <View role="status" aria-label={`Loading ${brand.name}`} style={styles.screen}>
      <Pulse>
        <LogoMark height={170} />
      </Pulse>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.paper,
  },
});
