import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Touchable } from '@/components/common/touchable';
import { gameColors } from '@/constants/game-art';
import { chefColors, radius, spacing } from '@/constants/theme';
import { useGameHome } from '@/features/games/queries';
import { seasonOf } from '@/features/games/seasons';
import { useNow } from '@/hooks/use-now';

import { GiftBox } from './gift-picture';
import { GamePiece } from './pieces';

/** The way into the game from Home. The chef is at the top of that screen already, so food shows it. */
export function GameCard() {
  const { today } = useNow();
  const season = seasonOf(today);
  const { data } = useGameHome();
  return (
    <Touchable
      href="/games"
      accessibilityLabel={`Play Fridge Catch.${data?.daily_gift ? " Today's gift is waiting." : ''}`}
      squish
      baseStyle={styles.card}
      hoverStyle={styles.active}
      pressedStyle={styles.active}
    >
      <View style={styles.text}>
        <AppText variant="heading" style={styles.ink}>
          Fridge Catch
        </AppText>
        <AppText variant="fine" style={styles.ink}>
          {data?.daily_gift ? "Today's gift is waiting" : 'A 30-second game with your chef'}
        </AppText>
      </View>
      <View style={styles.pieces}>
        <View style={styles.left}>
          <GamePiece piece={{ kind: 'fresh', food: season.foods[0]! }} size={44} />
        </View>
        {data?.daily_gift ? (
          <GiftBox size={52} />
        ) : (
          <GamePiece piece={{ kind: 'treat', food: season.treats[0]! }} size={52} />
        )}
      </View>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 92,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: gameColors.sky,
  },
  active: { opacity: 0.9 },
  text: { flex: 1, minWidth: 0 },
  /** The card is light in both schemes, so its text stays dark. */
  ink: { color: chefColors.ink },
  pieces: { flexDirection: 'row', alignItems: 'flex-end' },
  left: { transform: [{ rotate: '-14deg' }, { translateY: -10 }] },
});
