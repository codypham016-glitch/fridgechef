import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Chef } from '@/components/common/chef';
import { ErrorState } from '@/components/common/feedback';
import { LoadingRows } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { Closet } from '@/components/games/closet';
import { GiftPanel } from '@/components/games/gift-panel';
import { KitchenScene } from '@/components/games/kitchen-scene';
import { Leaderboard } from '@/components/games/leaderboard';
import { chefColors, radius, spacing } from '@/constants/theme';
import { gameColors } from '@/constants/game-art';
import { FIELD } from '@/features/games/fridge-catch';
import { ownedDecorations, useChefOutfit, useGameHome } from '@/features/games/queries';
import { seasonOf } from '@/features/games/seasons';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { useClose } from '@/hooks/use-close';
import { useNow } from '@/hooks/use-now';
import { requestErrorMessage } from '@/utils/errors';

/** The part of the field shown here: from the shelf down to the floor. */
const TOP = 116;

export default function GamesScreen() {
  const { today } = useNow();
  const season = seasonOf(today);
  const home = useGameHome();
  const outfit = useChefOutfit();
  const desktop = useBreakpoint() === 'desktop';
  const [width, setWidth] = useState(0);
  const { best, best_this_week: bestThisWeek } = home.data ?? {};
  const scale = width / FIELD.width;

  return (
    <Screen wide={desktop}>
      <Button variant="text" label="Back" onPress={useClose('/')} />
      <View style={desktop && styles.columns}>
        <View style={desktop && styles.left}>
          <AppText variant="title" headingLevel={1}>
            Fridge Catch
          </AppText>
          <AppText style={styles.how}>
            Slide your chef to catch fresh food, and dodge the mold. {season.treatNames} are worth
            the most.
          </AppText>
          <View
            aria-hidden
            onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
            style={[styles.scene, { height: (FIELD.height - TOP) * scale }]}
          >
            {width > 0 && (
              <>
                <View style={{ marginTop: -TOP * scale }}>
                  <KitchenScene
                    width={width}
                    season={season.id}
                    decorations={ownedDecorations(home.data)}
                  />
                </View>
                <View style={[styles.chef, { bottom: 18 * scale }]}>
                  <Chef size={138 * scale} outfit={outfit} onLight />
                </View>
              </>
            )}
          </View>
          <Button label="Play" href="/games/play" style={styles.play} />
          {best != null && (
            <AppText variant="label" style={styles.best}>
              {bestThisWeek === best
                ? `Your best: ${best}`
                : `Your best: ${best}. This week: ${bestThisWeek ?? 'nothing yet'}.`}
            </AppText>
          )}
        </View>
        <View style={desktop ? styles.right : styles.below}>
          {home.data ? (
            <>
              <GiftPanel home={home.data} />
              <Leaderboard home={home.data} season={season} />
              <Closet home={home.data} season={season} />
            </>
          ) : home.isError ? (
            <ErrorState
              message={requestErrorMessage('load your gifts and the leaderboard')()}
              onRetry={() => home.refetch()}
              retrying={home.isFetching}
            />
          ) : (
            <LoadingRows count={4} />
          )}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  columns: { flexDirection: 'row', gap: spacing.xxxl },
  left: { width: 380 },
  right: { flex: 1, minWidth: 0, paddingTop: spacing.sm },
  below: { marginTop: spacing.xl },
  how: { marginTop: spacing.xs },
  scene: {
    marginTop: spacing.lg,
    overflow: 'hidden',
    borderRadius: radius.sheet,
    borderWidth: 3,
    borderColor: chefColors.ink,
    backgroundColor: gameColors.wall,
  },
  chef: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  play: { marginTop: spacing.lg },
  best: { marginTop: spacing.sm, textAlign: 'center' },
});
