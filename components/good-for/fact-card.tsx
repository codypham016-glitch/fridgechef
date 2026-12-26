import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Appear } from '@/components/common/motion';
import { FoodPicture, tileColor } from '@/components/inventory/food-picture';
import { WebLink } from '@/components/shopping/web-link';
import { evidenceLabels, factTopics, type FoodFact } from '@/constants/food-facts';
import { colors, radius, spacing } from '@/constants/theme';
import { categoryOf } from '@/features/inventory/starters';
import { useBreakpoint } from '@/hooks/use-breakpoint';

/** What one food is good for, how sure that is, and where it comes from. */
export function FactCard(props: {
  fact: FoodFact;
  /** The food at hand, when the fact is true of several. */
  name?: string;
  home?: boolean;
  /** Says what it is good for, where the page doesn't. */
  withTopic?: boolean;
}) {
  const { fact, name = fact.food, home, withTopic } = props;
  return (
    <View
      role="listitem"
      style={[styles.card, { backgroundColor: tileColor(name, categoryOf(name)) }]}
    >
      <View style={styles.top}>
        <FoodPicture name={name} category={categoryOf(name)} size={84} mood="happy" />
        <View style={styles.names}>
          <AppText variant="heading">{name}</AppText>
          {withTopic && (
            <AppText variant="strong">
              {factTopics[fact.topic].title.replace('Good f', 'F')}
            </AppText>
          )}
          {home && (
            <View style={styles.home}>
              <AppText variant="label" color="white">
                In your kitchen
              </AppText>
            </View>
          )}
        </View>
      </View>
      <AppText style={styles.text}>{fact.text}</AppText>
      <SourceLine {...fact} subject={name} />
    </View>
  );
}

/** How sure it is, and a link to where it comes from. */
export function SourceLine(props: Pick<FoodFact, 'evidence' | 'source'> & { subject: string }) {
  return (
    <View style={styles.source}>
      <AppText variant="label">{evidenceLabels[props.evidence]}</AppText>
      <WebLink
        label="Source"
        subject={`${props.subject}: ${props.source.name}`}
        url={props.source.url}
      />
    </View>
  );
}

/** Cards side by side where there is room, all as high as their line. */
export function FactCards(props: {
  label: string;
  facts: readonly { fact: FoodFact; name?: string; home?: boolean }[];
  withTopic?: boolean;
}) {
  const wide = useBreakpoint() !== 'mobile';
  return (
    <View role="list" aria-label={props.label} style={styles.grid}>
      {props.facts.map(({ fact, name, home }, index) => (
        <Appear
          key={fact.id}
          role="presentation"
          index={index}
          style={[styles.cell, wide && styles.wide]}
        >
          <FactCard fact={fact} name={name} home={home} withTopic={props.withTopic} />
        </Appear>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  cell: { width: '100%' },
  wide: { width: 'auto', flexGrow: 1, flexShrink: 1, flexBasis: 320 },
  card: {
    flexGrow: 1,
    gap: spacing.sm,
    padding: spacing.lg,
    paddingBottom: spacing.sm,
    borderRadius: radius.card,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  names: { flex: 1, minWidth: 0, gap: 2, alignItems: 'flex-start' },
  home: {
    marginTop: spacing.xs,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.forest,
  },
  text: { flexGrow: 1 },
  source: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: spacing.md,
  },
});
