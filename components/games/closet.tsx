import Lock from 'lucide-react-native/icons/lock';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { ErrorNote } from '@/components/common/feedback';
import { Section } from '@/components/common/list';
import { Touchable } from '@/components/common/touchable';
import { type OutfitId } from '@/constants/game-art';
import { colors, foodColors, radius, spacing } from '@/constants/theme';
import { giftName, howToGet, outfitNames } from '@/features/games/gifts';
import { outfitFor, useWearOutfit } from '@/features/games/queries';
import type { Season } from '@/features/games/seasons';
import type { GameHome } from '@/services/games';
import { requestErrorMessage } from '@/utils/errors';

import { GiftPicture } from './gift-picture';

/** Everything the chef can wear and put in its kitchen, and how to get what is missing. */
export function Closet({ home, season }: { home: GameHome; season: Season }) {
  const wear = useWearOutfit();
  const worn = outfitFor(home.outfit, season);
  const outfits = home.gifts.filter((gift) => gift.kind === 'outfit');
  const decorations = home.gifts.filter((gift) => gift.kind === 'decoration');
  const goal = home.gifts.some((gift) => gift.deeds !== null && !gift.owned);

  const outfit = (id: OutfitId, choice: string | null) => (
    <Tile
      key={id}
      id={id}
      name={outfitNames[id]}
      chosen={worn === id}
      onPress={() => wear.mutate(choice)}
    />
  );
  return (
    <>
      <Section title="Outfits" space="xxl">
        <View role="radiogroup" aria-label="Outfits" style={styles.tiles}>
          {outfit(season.outfit, null)}
          {outfit('chef', 'chef')}
          {outfits.map((gift) =>
            gift.owned ? (
              outfit(gift.id as OutfitId, gift.id)
            ) : (
              <Tile key={gift.id} id={gift.id} name={giftName(gift.id)} missing={howToGet(gift)} />
            ),
          )}
        </View>
        {wear.isError && <ErrorNote>{requestErrorMessage('change the outfit')()}</ErrorNote>}
      </Section>
      <Section title="Kitchen decorations">
        <View role="list" aria-label="Kitchen decorations" style={styles.tiles}>
          {decorations.map((gift) => (
            <Tile
              key={gift.id}
              id={gift.id}
              name={giftName(gift.id)}
              missing={gift.owned ? undefined : howToGet(gift)}
            />
          ))}
        </View>
      </Section>
      {goal && (
        <AppText variant="fine" style={styles.how}>
          Gifts with a number are earned. Cook a meal, or use up food in the days before its date,
          and it counts by itself.
        </AppText>
      )}
    </>
  );
}

function Tile(props: {
  id: string;
  name: string;
  chosen?: boolean;
  /** How to get it, when the chef doesn't have it yet. */
  missing?: string;
  onPress?: () => void;
}) {
  const { id, name, chosen, missing, onPress } = props;
  const content: ReactNode = (
    <>
      <View style={[styles.picture, chosen && styles.chosen, missing && styles.empty]}>
        <View style={missing && styles.faint}>
          <GiftPicture id={id} size={84} />
        </View>
        {missing && (
          <View style={styles.lock}>
            <Lock size={14} color={colors.ink} aria-hidden />
          </View>
        )}
      </View>
      <AppText variant="label" color="ink" style={styles.name}>
        {name}
      </AppText>
      {(missing || chosen) && (
        <AppText variant="fine" style={styles.name}>
          {missing ?? 'Wearing'}
        </AppText>
      )}
    </>
  );
  if (!onPress) {
    return (
      <View role={chosen === undefined && !missing ? 'listitem' : undefined} style={styles.tile}>
        {content}
      </View>
    );
  }
  return (
    <Touchable
      role="radio"
      aria-checked={chosen}
      accessibilityLabel={name}
      onPress={onPress}
      baseStyle={styles.tile}
      hoverStyle={styles.active}
      pressedStyle={styles.active}
    >
      {content}
    </Touchable>
  );
}

const styles = StyleSheet.create({
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  tile: { width: 104, alignItems: 'center' },
  picture: {
    width: 104,
    height: 108,
    marginBottom: spacing.xs,
    borderRadius: radius.card,
    borderWidth: 3,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: foodColors.blue.tile,
  },
  chosen: { borderColor: colors.leaf },
  empty: { backgroundColor: colors.neutral },
  faint: { opacity: 0.3 },
  lock: {
    position: 'absolute',
    right: 6,
    top: 6,
    width: 26,
    height: 26,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.raised,
  },
  name: { textAlign: 'center' },
  active: { opacity: 0.9 },
  how: { marginTop: spacing.md },
});
