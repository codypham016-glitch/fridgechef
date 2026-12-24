import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { Touchable } from '@/components/common/touchable';
import { colors, MIN_TOUCH_TARGET, radius, spacing } from '@/constants/theme';
import type { Ingredient } from '@/services/inventory';
import type { DateKey } from '@/utils/dates';
import { pluralize } from '@/utils/text';

import { DateMark } from './date-mark';
import { useMarkUsed } from './use-mark-used';

const VISIBLE = 5;

type GroupProps = {
  title: string;
  items: readonly Ingredient[];
  today: DateKey;
  /** What can be done with each item without opening it. */
  action?: (item: Ingredient) => ReactNode;
};

/**
 * The one raised block on the Kitchen page. Food past its date is listed apart, because a date
 * alone does not say whether it is still good to use. It has no shortcut for the same reason: its own
 * page asks whether it was used or thrown away.
 */
export function UseFirst(props: { soon: Ingredient[]; past: Ingredient[]; today: DateKey }) {
  const { soon, past, today } = props;
  const { markUsed, savingId, error } = useMarkUsed();
  if (soon.length + past.length === 0) return null;
  return (
    <View style={styles.block}>
      {soon.length > 0 && (
        <Group
          title="Use first"
          items={soon}
          today={today}
          action={(item) => (
            <Button
              variant="text"
              label="Used it up"
              subject={item.name}
              loading={savingId === item.id}
              loadingLabel="Saving"
              disabled={savingId !== null}
              onPress={() => markUsed(item)}
              style={styles.action}
            />
          )}
        />
      )}
      {error && <ErrorNote>{error}</ErrorNote>}
      {past.length > 0 && <Group title="Past the date, check first" items={past} today={today} />}
    </View>
  );
}

function Group({ title, items, today, action }: GroupProps) {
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
              <AppText>{item.name}</AppText>
              {item.expiration_date && <DateMark date={item.expiration_date} today={today} />}
            </Touchable>
            {action?.(item)}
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
  item: {
    borderTopWidth: 1,
    borderTopColor: colors.tintRule,
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: spacing.md,
  },
  action: { alignSelf: 'center', flexShrink: 0 },
  row: {
    minHeight: MIN_TOUCH_TARGET + 4,
    paddingVertical: spacing.md,
    flexGrow: 1,
    flexShrink: 1,
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  active: { opacity: 0.7 },
  more: { paddingVertical: spacing.md },
});
