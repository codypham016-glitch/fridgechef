import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Touchable } from '@/components/common/touchable';
import { FoodPicture } from '@/components/inventory/food-picture';
import { colors, radius, spacing } from '@/constants/theme';
import {
  averageLabel,
  money,
  type Comparison,
  type CostLine,
  type StoreCost,
} from '@/features/shopping/meal-cost';
import { describePrice } from '@/features/shopping/prices';
import type { NearbyStore } from '@/features/shopping/stores';
import { classifyFood } from '@/features/shopping/foods';
import { useNow } from '@/hooks/use-now';
import { formatDay } from '@/utils/dates';
import { pluralize } from '@/utils/text';

import { WebLink } from './web-link';

/** One store with what everything would cost there. The chosen one shows where each price comes from. */
export function StoreChoice(props: {
  cost: StoreCost;
  chosen: boolean;
  cheapest: Comparison['cheapest'];
  offers: NearbyStore['offers'];
  onChoose: () => void;
}) {
  const { cost, chosen, cheapest, offers } = props;
  const name = cost.store ?? 'Any store';
  return (
    <View style={[styles.store, chosen && styles.chosen]}>
      <Touchable
        role="radio"
        aria-checked={chosen}
        onPress={props.onChoose}
        baseStyle={styles.head}
        hoverStyle={styles.active}
        pressedStyle={styles.active}
      >
        <View style={[styles.dot, chosen && styles.dotOn]}>
          {chosen && <View style={styles.dotFill} />}
        </View>
        <View style={styles.fill}>
          <AppText variant="heading">{name}</AppText>
          <AppText variant="label">{describeSources(cost)}</AppText>
          {cheapest && (
            <View style={styles.badge}>
              <AppText variant="label" color="night">
                {describeCheapest(cheapest, cost.lines.length)}
              </AppText>
            </View>
          )}
        </View>
        {cost.yours + cost.averages > 0 && (
          <View style={styles.total}>
            <AppText variant="heading">
              {cost.averages > 0 && <AppText variant="label">about </AppText>}
              {money(cost.total)}
            </AppText>
            {cost.unknown.length > 0 && (
              <AppText variant="label">without {pluralize(cost.unknown.length, 'thing')}</AppText>
            )}
          </View>
        )}
      </Touchable>
      {chosen && (
        <View role="list" aria-label={`Prices at ${name}`} style={styles.lines}>
          {cost.lines.map((line, index) => (
            <Line key={`${line.need.name}${index}`} line={line} />
          ))}
          {offers && (
            <View style={styles.offers}>
              <WebLink label={offers.label} subject={name} url={offers.url} />
            </View>
          )}
        </View>
      )}
    </View>
  );
}

function describeSources({ yours, averages }: StoreCost): string {
  const parts = [
    yours > 0 && pluralize(yours, 'price') + ' of yours',
    averages > 0 && pluralize(averages, 'US average'),
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(', ') : 'No prices yet';
}

function describeCheapest(
  { things, among }: NonNullable<Comparison['cheapest']>,
  total: number,
): string {
  const what =
    things.length === total
      ? 'everything'
      : things.length <= 2
        ? things.join(' and ').toLowerCase()
        : `${things.length} things`;
  return `Cheapest of ${among} stores for ${what}`;
}

function Line({ line }: { line: CostLine }) {
  const { today } = useNow();
  const { need } = line;
  return (
    <View role="listitem" style={styles.line}>
      <FoodPicture
        name={need.name}
        category={classifyFood(need.name)?.category ?? 'other'}
        size={40}
      />
      <View style={styles.fill}>
        <AppText variant="strong">{need.name}</AppText>
        {line.kind === 'yours' && (
          <AppText variant="fine">
            Your price: ${describePrice(line.note)}, {formatDay(line.note.noted_on, today)}.
            {line.packages > 1 && ` You need ${line.packages}.`}
            {!line.exact && ' Check that one is enough.'}
          </AppText>
        )}
        {line.kind === 'average' && (
          <AppText variant="fine">US average: {averageLabel(line.average)}.</AppText>
        )}
        {line.kind === 'unknown' && (
          <AppText variant="fine">
            {line.average
              ? `Not counted. US average: ${averageLabel(line.average)}.`
              : 'No price known, so not counted.'}
          </AppText>
        )}
        <View style={styles.write}>
          <Button
            variant="text"
            label={line.kind === 'yours' ? 'Update price' : 'Write down a price'}
            subject={need.name}
            href={{ pathname: '/shopping/price', params: { name: need.name } }}
          />
        </View>
      </View>
      {line.kind !== 'unknown' && (
        <AppText variant="strong">
          {line.kind === 'average' && <AppText variant="label">about </AppText>}
          {money(line.cost)}
        </AppText>
      )}
    </View>
  );
}

const DOT = 24;
const styles = StyleSheet.create({
  store: {
    borderRadius: radius.card,
    borderWidth: 2,
    borderColor: colors.rule,
    overflow: 'hidden',
  },
  chosen: { borderColor: colors.forest, backgroundColor: colors.raised },
  head: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  active: { backgroundColor: colors.neutral },
  dot: {
    width: DOT,
    height: DOT,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.edge,
    backgroundColor: colors.raised,
  },
  dotOn: { borderColor: colors.forest },
  dotFill: {
    width: DOT / 2,
    height: DOT / 2,
    borderRadius: radius.pill,
    backgroundColor: colors.forest,
  },
  fill: { flex: 1, minWidth: 0 },
  badge: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs + 2,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.header,
  },
  total: { alignItems: 'flex-end' },
  lines: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm },
  line: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  write: { alignItems: 'flex-start' },
  offers: { alignItems: 'flex-start', borderTopWidth: 1, borderTopColor: colors.rule },
});
