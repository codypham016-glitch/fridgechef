import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Chef } from '@/components/common/chef';
import { ErrorNote } from '@/components/common/feedback';
import { ListCard, Section } from '@/components/common/list';
import { colors, radius, spacing } from '@/constants/theme';
import { boardEnds } from '@/features/games/gifts';
import { outfitFor, useChangeNickname, useShowOnBoard } from '@/features/games/queries';
import type { Season } from '@/features/games/seasons';
import type { GameHome } from '@/services/games';
import { requestErrorMessage } from '@/utils/errors';

/** This week's best scores, under made-up names. Someone is on it only after joining. */
export function Leaderboard({ home, season }: { home: GameHome; season: Season }) {
  const join = useShowOnBoard();
  const rename = useChangeNickname();
  return (
    <Section title="This week's top chefs" space="xxl">
      <ListCard label="This week's top chefs">
        {home.board.length === 0 && (
          <View role="listitem" style={styles.row}>
            <AppText>No scores yet this week. The first place is free.</AppText>
          </View>
        )}
        {home.board.map((place) => (
          <View
            key={place.rank}
            role="listitem"
            style={[styles.row, place.rank <= 3 && styles.top, place.you && styles.you]}
          >
            <AppText variant={place.rank <= 3 ? 'heading' : 'strong'} style={styles.rank}>
              {place.rank}
            </AppText>
            <View style={styles.chef}>
              <Chef
                size={place.rank === 1 ? 48 : 34}
                outfit={outfitFor(place.outfit, season)}
                still
              />
            </View>
            <AppText variant="strong" style={styles.name}>
              {place.nickname}
              {place.you && <AppText color="inkSoft"> (you)</AppText>}
            </AppText>
            <AppText variant={place.rank <= 3 ? 'heading' : 'strong'} style={styles.score}>
              {place.score}
            </AppText>
          </View>
        ))}
      </ListCard>
      <AppText variant="fine" style={styles.note}>
        Starts over {boardEnds(home.week_ends_at)}.
      </AppText>

      <View style={styles.join}>
        <AppText variant="strong">
          {home.on_board ? `You play as ${home.nickname}` : `Join as ${home.nickname}?`}
        </AppText>
        {!home.on_board && (
          <AppText variant="fine">
            Others will see this made-up name, your best score of the week and your outfit. Never
            your real name.
          </AppText>
        )}
        <View style={styles.actions}>
          {!home.on_board && (
            <Button
              variant="secondary"
              label="Join the leaderboard"
              loading={join.isPending}
              onPress={() => join.mutate(true)}
            />
          )}
          <Button
            variant="text"
            label="Get another name"
            loading={rename.isPending}
            loadingLabel="Finding a name"
            onPress={() => rename.mutate()}
          />
          {home.on_board && (
            <Button
              variant="text"
              label="Leave the leaderboard"
              loading={join.isPending}
              onPress={() => join.mutate(false)}
            />
          )}
        </View>
        {(join.isError || rename.isError) && (
          <ErrorNote>{requestErrorMessage('change that')()}</ErrorNote>
        )}
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.rule,
  },
  top: { minHeight: 68 },
  you: { backgroundColor: colors.forestTint },
  rank: { minWidth: 26, textAlign: 'center' },
  chef: { width: 48, alignItems: 'center' },
  name: { flex: 1, minWidth: 0 },
  score: { fontVariant: ['tabular-nums'] },
  note: { marginTop: spacing.sm },
  join: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    gap: spacing.xs,
    borderRadius: radius.card,
    backgroundColor: colors.neutral,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.lg,
    marginTop: spacing.xs,
  },
});
