import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Kart } from '@/components/games/kart-art';
import { kartColors as art } from '@/constants/game-art';
import { chefColors, layout, spacing } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';

/** The way into the game from the front page: three karts on a counter. */
export function KartBand() {
  const wide = useBreakpoint() !== 'mobile';
  const size = wide ? 190 : 104;
  return (
    <View role="region" aria-label="Produce Kart" style={styles.band}>
      <View style={[styles.content, wide && styles.row]}>
        <View style={[styles.text, wide && styles.half]}>
          <AppText variant="title" headingLevel={2} style={[styles.ink, wide && styles.big]}>
            Race your groceries
          </AppText>
          <AppText style={styles.ink}>
            Build a kart from a banana, a melon or a loaf of bread and race it down the counter. No
            account needed.
          </AppText>
          <Button label="Play Produce Kart" href="/kart" style={styles.play} />
        </View>
        <View aria-hidden style={[styles.karts, wide && styles.half]}>
          <Kart
            driver="roma"
            build={{ body: 'banana', wheels: 'donut', extra: 'chili' }}
            width={size}
          />
          <View style={styles.front}>
            <Kart
              boosting
              build={{ body: 'eggplant', wheels: 'orange', extra: 'chili' }}
              width={size * 1.15}
            />
          </View>
        </View>
      </View>
      <View style={styles.counter} />
    </View>
  );
}

const styles = StyleSheet.create({
  band: { backgroundColor: art.wall },
  content: {
    width: '100%',
    maxWidth: layout.page,
    marginHorizontal: 'auto',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxxl,
    gap: spacing.xl,
  },
  row: { flexDirection: 'row', alignItems: 'flex-end' },
  half: { flex: 1, minWidth: 0 },
  text: { gap: spacing.sm, alignItems: 'flex-start', paddingBottom: spacing.lg },
  ink: { color: chefColors.ink },
  big: { fontSize: 44, lineHeight: 46 },
  play: { marginTop: spacing.sm },
  karts: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', zIndex: 1 },
  front: { marginBottom: -18 },
  counter: {
    height: 40,
    borderTopWidth: 5,
    borderTopColor: art.counterEdge,
    backgroundColor: art.counterLight,
  },
});
