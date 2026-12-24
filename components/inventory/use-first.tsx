import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Touchable } from '@/components/common/touchable';
import { colors, MIN_TOUCH_TARGET, radius, spacing } from '@/constants/theme';
import type { Ingredient } from '@/services/inventory';
import type { DateKey } from '@/utils/dates';
import { pluralize } from '@/utils/text';

import { DateMark } from './date-mark';

const VISIBLE = 5;

type GroupProps = { title: string; items: readonly Ingredient[]; today: DateKey };

/**
 * The one raised block on the Kitchen page. Food past its date is listed apart, because a date
 * alone does not say whether it is still good to use.
 */
export function UseFirst(props: { soon: Ingredient[]; past: Ingredient[]; today: DateKey }) {
  const { soon, past, today } = props;
  if (soon.length + past.length === 0) return null;
  return (
    <View style={styles.block}>
      {soon.length > 0 && <Group title="Use first" items={soon} today={today} />}
      {past.length > 0 && <Group title="Past the date, check first" items={past} today={today} />}
    </View>
  );
}

function Group({ title, items, today }: GroupProps) {
  const hidden = items.length - VISIBLE;
  return (
    <View role="region" aria-label={title}>
      <AppText variant="mono" color="ink" headingLevel={2} style={styles.heading}>
        {title}
      </AppText>
      <View role="list">
        {items.slice(0, VISIBLE).map((item) => (
          <View role="listitem" key={item.id} style={styles.item}>
            <Touchable
              href={{ pathname: '/ingredients/[id]', params: { id: item.id } }}
              baseStyle={styles.row}
              hoverStyle={styles.active}
              pressedStyle={styles.active}
            >
              <AppText style={styles.name}>{item.name}</AppText>
              {item.expiration_date && <DateMark date={item.expiration_date} today={today} />}
            </Touchable>
          </View>
        ))}
      </View>
      {hidden > 0 && (
        <AppText style={styles.more}>{`${pluralize(hidden, 'more', 'more')} below`}</AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    borderRadius: radius.raised,
    backgroundColor: colors.forestTint,
    gap: spacing.lg,
  },
  heading: { marginBottom: spacing.sm },
  item: { borderTopWidth: 1, borderTopColor: colors.tintRule },
  row: {
    minHeight: MIN_TOUCH_TARGET + 4,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: spacing.md,
    rowGap: spacing.xs,
  },
  name: { flexShrink: 1 },
  active: { opacity: 0.7 },
  more: { paddingVertical: spacing.md },
});
