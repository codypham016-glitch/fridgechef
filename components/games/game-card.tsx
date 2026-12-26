import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Section } from '@/components/common/list';
import { Touchable } from '@/components/common/touchable';
import { gameColors, kartColors } from '@/constants/game-art';
import { chefColors, radius, spacing } from '@/constants/theme';
import { useGameHome } from '@/features/games/queries';
import { seasonOf } from '@/features/games/seasons';
import { useNow } from '@/hooks/use-now';

import { GiftBox } from './gift-picture';
import { Kart } from './kart-art';
import { GamePiece } from './pieces';

/** Both games, side by side. The chef is at the top of Home already, so food shows them. */
export function GameCards({ title = 'Play' }: { title?: string }) {
  const { today } = useNow();
  const season = seasonOf(today);
  const { data } = useGameHome();
  return (
    <Section title={title} space="none">
      <View style={styles.games}>
        <Touchable
          href="/games"
          accessibilityLabel={`Play Fridge Catch.${data?.daily_gift ? " Today's gift is waiting." : ''}`}
          squish
          baseStyle={[styles.card, styles.catch]}
          hoverStyle={styles.active}
          pressedStyle={styles.active}
        >
          <View style={styles.picture}>
            <View style={styles.left}>
              <GamePiece piece={{ kind: 'fresh', food: season.foods[0]! }} size={44} />
            </View>
            {data?.daily_gift ? (
              <GiftBox size={52} />
            ) : (
              <GamePiece piece={{ kind: 'treat', food: season.treats[0]! }} size={52} />
            )}
          </View>
          <AppText variant="strong" style={styles.name}>
            Fridge Catch
          </AppText>
          <AppText variant="fine" style={styles.ink}>
            {data?.daily_gift ? "Today's gift is waiting" : 'Catch what is fresh'}
          </AppText>
        </Touchable>
        <Touchable
          href="/kart"
          accessibilityLabel="Play Produce Kart"
          squish
          baseStyle={[styles.card, styles.kart]}
          hoverStyle={styles.active}
          pressedStyle={styles.active}
        >
          <View style={styles.picture}>
            <Kart build={{ body: 'banana', wheels: 'donut', extra: 'chili' }} width={104} />
          </View>
          <AppText variant="strong" style={styles.name}>
            Produce Kart
          </AppText>
          <AppText variant="fine" style={styles.ink}>
            Build it, then race it
          </AppText>
        </Touchable>
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  games: { flexDirection: 'row', gap: spacing.md },
  card: {
    flex: 1,
    minWidth: 0,
    padding: spacing.md,
    borderRadius: radius.card,
  },
  catch: { backgroundColor: gameColors.sky },
  kart: { backgroundColor: kartColors.wall },
  active: { opacity: 0.9 },
  picture: { height: 84, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center' },
  left: { transform: [{ rotate: '-14deg' }, { translateY: -10 }] },
  name: { color: chefColors.ink, marginTop: spacing.sm },
  ink: { color: chefColors.ink },
});
