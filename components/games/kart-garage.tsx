import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useState } from 'react';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Touchable } from '@/components/common/touchable';
import { kartColors as art } from '@/constants/game-art';
import { chefColors, colors, radius, spacing } from '@/constants/theme';
import {
  BEST_STAT,
  bodies,
  extras,
  stats,
  statsOf,
  wheels,
  type Build,
  type Stat,
} from '@/features/games/kart';
import { useBreakpoint } from '@/hooks/use-breakpoint';

import { Kart } from './kart-art';

const statNames: Record<Stat, string> = {
  speed: 'Top speed',
  pickup: 'Pickup',
  grip: 'Grip',
  toughness: 'Toughness',
};

const groups = [
  { slot: 'body', title: 'Body', parts: bodies },
  { slot: 'wheels', title: 'Wheels', parts: wheels },
  { slot: 'extra', title: 'Extra', parts: extras },
] as const;

/** Pick the parts and see what each does before racing. */
export function KartGarage(props: {
  build: Build;
  onChange: (build: Build) => void;
  /** Null when the button to race is somewhere above. */
  onRace: (() => void) | null;
}) {
  const { build } = props;
  const wide = useBreakpoint() !== 'mobile';
  const [width, setWidth] = useState(300);
  const mine = statsOf(build);
  return (
    <View style={[styles.garage, wide && styles.beside]}>
      <View style={wide && styles.stage}>
        <View style={styles.show} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
          <View style={styles.counter} />
          <Kart build={build} width={Math.min(320, width * 0.78)} />
        </View>
        <View role="list" aria-label="Your kart" style={styles.stats}>
          {stats.map((stat) => (
            <View
              key={stat}
              role="listitem"
              aria-label={`${statNames[stat]}: ${mine[stat]} of ${BEST_STAT}`}
              style={styles.stat}
            >
              <AppText variant="label" color="ink" style={styles.statName}>
                {statNames[stat]}
              </AppText>
              <View style={styles.bar}>
                {Array.from({ length: BEST_STAT }, (_, index) => (
                  <View key={index} style={[styles.step, index < mine[stat] && styles.filled]} />
                ))}
              </View>
            </View>
          ))}
        </View>
        {props.onRace && <Button label="Race" onPress={props.onRace} style={styles.race} />}
      </View>
      <View style={[styles.groups, wide && styles.parts]}>
        {groups.map(({ slot, title, parts }) => (
          <Group key={slot} title={title}>
            {Object.entries(parts).map(([id, { name, about }]) => {
              const next = { ...build, [slot]: id } as Build;
              const chosen = build[slot] === id;
              return (
                <Touchable
                  squish
                  key={id}
                  role="radio"
                  aria-checked={chosen}
                  accessibilityLabel={`${name}. ${about}`}
                  onPress={() => props.onChange(next)}
                  baseStyle={[styles.part, chosen && styles.chosen]}
                  hoverStyle={styles.active}
                >
                  <Kart build={next} width={92} />
                  <AppText variant="strong">{name}</AppText>
                  <AppText variant="fine">{about}</AppText>
                </Touchable>
              );
            })}
          </Group>
        ))}
      </View>
    </View>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View>
      <AppText variant="heading" headingLevel={2} style={styles.title}>
        {title}
      </AppText>
      <View role="radiogroup" aria-label={title} style={styles.row}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  garage: { marginTop: spacing.xl, gap: spacing.xl },
  beside: { flexDirection: 'row', gap: spacing.xxl },
  stage: { flex: 2, minWidth: 0 },
  parts: { flex: 3, minWidth: 0 },
  show: {
    aspectRatio: 1.35,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: '9%',
    borderRadius: radius.sheet,
    borderWidth: 3,
    borderColor: chefColors.ink,
    overflow: 'hidden',
    backgroundColor: art.wall,
  },
  counter: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '30%',
    borderTopWidth: 5,
    borderTopColor: art.counterEdge,
    backgroundColor: art.counterLight,
  },
  stats: { marginTop: spacing.lg, gap: spacing.sm },
  stat: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  statName: { width: 84 },
  bar: { flex: 1, flexDirection: 'row', gap: 4 },
  step: { flex: 1, height: 12, borderRadius: 6, backgroundColor: colors.rule },
  filled: { backgroundColor: colors.orange },
  race: { marginTop: spacing.xl },
  groups: { gap: spacing.xl },
  title: { marginBottom: spacing.sm },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  part: {
    flexGrow: 1,
    flexBasis: 140,
    padding: spacing.md,
    gap: 2,
    borderRadius: radius.control,
    borderWidth: 2,
    borderColor: colors.rule,
  },
  chosen: { borderColor: colors.forest, backgroundColor: colors.raised },
  active: { opacity: 0.88 },
});
