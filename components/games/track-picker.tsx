import Trophy from 'lucide-react-native/icons/trophy';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Touchable } from '@/components/common/touchable';
import { trackColors } from '@/constants/game-art';
import { chefColors, colors, radius, spacing } from '@/constants/theme';
import {
  formatSeconds,
  trackIds,
  tracks,
  type ItemKind,
  type Records,
  type TrackId,
} from '@/features/games/kart';

import { TrackItem } from './kart-art';

const signs: Record<TrackId, ItemKind> = { breakfast: 'butter', freezer: 'ice', stove: 'burner' };
const placeNames = ['Won', '2nd place', '3rd place', '4th place', '5th place'] as const;

/** Where to race, with the best run on each track. */
export function TrackPicker(props: {
  track: TrackId;
  records: Records;
  onChange: (track: TrackId) => void;
}) {
  return (
    <View>
      <AppText variant="heading" headingLevel={2} style={styles.title}>
        Track
      </AppText>
      <View role="radiogroup" aria-label="Track" style={styles.row}>
        {trackIds.map((id) => {
          const { name, about } = tracks[id];
          const record = props.records[id];
          const chosen = id === props.track;
          const best =
            record && `${placeNames[record.place - 1]}, best time ${formatSeconds(record.seconds)}`;
          return (
            <Touchable
              squish
              key={id}
              role="radio"
              aria-checked={chosen}
              accessibilityLabel={`${name}. ${about}.${best ? ` ${best}.` : ''}`}
              onPress={() => props.onChange(id)}
              baseStyle={[styles.track, chosen && styles.chosen]}
              hoverStyle={styles.active}
            >
              <View style={[styles.picture, { backgroundColor: trackColors[id].wall }]}>
                <View
                  style={[
                    styles.counter,
                    {
                      backgroundColor: trackColors[id].counter,
                      borderTopColor: trackColors[id].edge,
                    },
                  ]}
                />
                <TrackItem hot kind={signs[id]} width={84} height={44} />
              </View>
              <View style={styles.words}>
                <AppText variant="strong">{name}</AppText>
                <AppText variant="fine">{about}</AppText>
                {record && (
                  <View style={styles.best}>
                    {record.place === 1 && (
                      <Trophy size={16} color={chefColors.ink} fill={colors.header} aria-hidden />
                    )}
                    <AppText variant="label">
                      {placeNames[record.place - 1]}, {formatSeconds(record.seconds)}
                    </AppText>
                  </View>
                )}
              </View>
            </Touchable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { marginBottom: spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  track: {
    flexGrow: 1,
    flexBasis: 260,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm,
    borderRadius: radius.control,
    borderWidth: 2,
    borderColor: colors.rule,
  },
  chosen: { borderColor: colors.forest, backgroundColor: colors.raised },
  active: { opacity: 0.88 },
  picture: {
    width: 104,
    height: 84,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: spacing.xs,
    borderRadius: radius.control - spacing.xs,
    overflow: 'hidden',
  },
  counter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 52,
    borderTopWidth: 4,
  },
  words: { flex: 1, minWidth: 0, gap: 2 },
  best: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
});
