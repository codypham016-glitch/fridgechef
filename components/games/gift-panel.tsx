import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { Appear } from '@/components/common/motion';
import { isOutfit } from '@/constants/game-art';
import { colors, radius, spacing } from '@/constants/theme';
import { earnedGifts, giftName } from '@/features/games/gifts';
import { useOpenGift, useWearOutfit } from '@/features/games/queries';
import type { GameHome } from '@/services/games';
import { requestErrorMessage } from '@/utils/errors';

import { GiftBox, GiftPicture } from './gift-picture';

/** A wrapped gift to open, then what was in it. Playing is never needed to open one. */
export function GiftPanel({ home }: { home: GameHome }) {
  const open = useOpenGift();
  const wear = useWearOutfit();
  const [opened, setOpened] = useState<string | null>(null);
  const earned = earnedGifts(home.gifts)[0]?.id;
  const waiting = earned ?? home.daily_gift;

  if (opened) {
    const worn = home.outfit === opened;
    return (
      <View role="status" style={styles.panel}>
        <Appear from="pop">
          <GiftPicture id={opened} size={104} />
        </Appear>
        <View style={styles.text}>
          <AppText variant="heading" headingLevel={2}>
            {giftName(opened)}
          </AppText>
          <AppText>
            {isOutfit(opened) ? 'A new outfit for your chef.' : "It's in your chef's kitchen now."}
          </AppText>
          <View style={styles.actions}>
            {isOutfit(opened) && (
              <Button
                variant="secondary"
                label={worn ? 'Wearing it' : 'Wear it'}
                disabled={worn}
                onPress={() => wear.mutate(opened)}
              />
            )}
            <Button variant="text" label="Close" onPress={() => setOpened(null)} />
          </View>
          {wear.isError && <ErrorNote>{requestErrorMessage('change the outfit')()}</ErrorNote>}
        </View>
      </View>
    );
  }

  if (!waiting) return null;
  return (
    <View style={styles.panel}>
      <GiftBox size={76} />
      <View style={styles.text}>
        <AppText variant="heading" headingLevel={2}>
          {earned ? 'You earned a gift' : "Today's gift"}
        </AppText>
        <AppText>
          {earned ? 'For cooking and using food in time.' : 'One a day, whether you play or not.'}
        </AppText>
        <Button
          variant="accent"
          label="Open gift"
          loading={open.isPending}
          loadingLabel="Opening"
          onPress={() => open.mutate(waiting, { onSuccess: () => setOpened(waiting) })}
          style={styles.open}
        />
        {open.isError && <ErrorNote>{requestErrorMessage('open the gift')()}</ErrorNote>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
  },
  text: { flex: 1, minWidth: 0, gap: spacing.xs },
  open: { alignSelf: 'flex-start', marginTop: spacing.sm },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.lg,
    marginTop: spacing.sm,
  },
});
