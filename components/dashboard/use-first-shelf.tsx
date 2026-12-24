import Plus from 'lucide-react-native/icons/plus';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorState, Notice, Skeleton } from '@/components/common/feedback';
import { TextLink } from '@/components/common/panel';
import { Touchable } from '@/components/common/touchable';
import { CategoryIcon } from '@/components/inventory/category-icon';
import { colors, radius, spacing } from '@/constants/theme';
import {
  arrangeShelf,
  ATTENTION_DAYS,
  type ShelfSection,
  type ShelfSectionKey,
} from '@/features/inventory/freshness';
import { formatQuantity } from '@/features/inventory/ingredient-form';
import { useShelf } from '@/features/inventory/queries';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import type { Ingredient } from '@/services/inventory';
import type { DateKey } from '@/utils/dates';
import { requestErrorMessage } from '@/utils/errors';

const ITEMS_PER_SECTION = 3;

/**
 * Ingredients standing on a kitchen shelf, soonest date first, with the day on a
 * shelf-edge tag underneath. Wide screens show one long shelf; phones show one short
 * shelf for each day that has something on it.
 */
export function UseFirstShelf({
  today,
  kitchenIsEmpty,
}: {
  today: DateKey;
  kitchenIsEmpty: boolean;
}) {
  const mobile = useBreakpoint() === 'mobile';
  const shelf = useShelf(today);
  const sections = arrangeShelf(shelf.data ?? [], today);
  const filled = sections.filter((section) => section.items.length > 0);

  return (
    <View
      role="region"
      aria-label="Use first"
      style={[styles.cabinet, mobile && styles.cabinetMobile]}
    >
      <View style={styles.header}>
        <AppText variant="title" headingLevel={2}>
          Use first
        </AppText>
        <TextLink label="See everything" href="/kitchen" />
      </View>

      {shelf.isPending ? (
        <Skeleton height={150} />
      ) : shelf.isError ? (
        <ErrorState
          message={requestErrorMessage('load your shelf')()}
          onRetry={() => shelf.refetch()}
          retrying={shelf.isFetching}
        />
      ) : filled.length === 0 ? (
        <EmptyShelf kitchenIsEmpty={kitchenIsEmpty} />
      ) : mobile ? (
        <View style={styles.stack}>
          {filled.map((section) => (
            <View key={section.key}>
              <Items section={section} />
              <View style={styles.board} />
              <EdgeTag section={section} />
            </View>
          ))}
        </View>
      ) : (
        <View>
          <View style={styles.columns}>
            {sections.map((section) => (
              <View key={section.key} style={styles.column}>
                <Items section={section} />
              </View>
            ))}
          </View>
          <View style={styles.board} />
          <View style={styles.columns} aria-hidden>
            {sections.map((section) => (
              <View key={section.key} style={styles.column}>
                <EdgeTag section={section} />
              </View>
            ))}
          </View>
        </View>
      )}

      {sections[0]!.items.length > 0 && (
        <Notice tone="warning">
          Past date means the date you recorded has gone by. It is not a safety verdict, so check
          the food and its label. When in doubt, throw it out.
        </Notice>
      )}
    </View>
  );
}

function EmptyShelf({ kitchenIsEmpty }: { kitchenIsEmpty: boolean }) {
  return (
    <View>
      <View style={styles.emptyShelf}>
        <AppText color="inkMuted" style={styles.emptyText}>
          {kitchenIsEmpty
            ? 'Your shelf is empty. Food you add with a use-by date shows up here when it needs using.'
            : `Nothing here is dated within the next ${ATTENTION_DAYS} days.`}
        </AppText>
        {kitchenIsEmpty && <Button label="Add ingredient" icon={Plus} href="/ingredients/new" />}
      </View>
      <View style={styles.board} />
    </View>
  );
}

function Items({ section }: { section: ShelfSection<Ingredient> }) {
  const hidden = section.items.length - ITEMS_PER_SECTION;
  // Five columns on a tablet are too narrow for an icon beside the name.
  const stacked = useBreakpoint() === 'tablet';
  if (section.items.length === 0) return null;
  return (
    <View role="list" aria-label={section.label} style={styles.items}>
      {section.items.slice(0, ITEMS_PER_SECTION).map((item) => {
        const quantity = formatQuantity(item);
        return (
          <View role="listitem" key={item.id}>
            <Touchable
              href={{ pathname: '/ingredients/[id]', params: { id: item.id } }}
              baseStyle={[styles.item, stacked && styles.itemStacked]}
              hoverStyle={styles.itemHover}
              pressedStyle={styles.itemHover}
            >
              <CategoryIcon category={item.category} size={34} />
              <View style={!stacked && styles.itemText}>
                <AppText variant="captionStrong" numberOfLines={2}>
                  {item.name}
                </AppText>
                {quantity && (
                  <AppText variant="caption" color="inkMuted" numberOfLines={1}>
                    {quantity}
                  </AppText>
                )}
              </View>
            </Touchable>
          </View>
        );
      })}
      {hidden > 0 && (
        <AppText variant="captionStrong" color="forest" role="listitem">
          {`and ${hidden} more`}
        </AppText>
      )}
    </View>
  );
}

const tagTones: Record<ShelfSectionKey, 'danger' | 'amber' | 'plain'> = {
  past: 'danger',
  today: 'amber',
  tomorrow: 'amber',
  soon: 'plain',
  later: 'plain',
};

function EdgeTag({ section }: { section: ShelfSection<Ingredient> }) {
  const tone = section.items.length > 0 ? tagTones[section.key] : 'plain';
  return (
    <View
      style={[
        styles.tag,
        tone === 'amber' && styles.tagAmber,
        tone === 'danger' && styles.tagDanger,
      ]}
    >
      <AppText
        variant="captionStrong"
        color={tone === 'danger' ? 'onForest' : section.items.length > 0 ? 'ink' : 'inkMuted'}
      >
        {section.label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  cabinet: {
    backgroundColor: colors.sageStrong,
    borderRadius: radius.panel,
    padding: spacing.xl,
    gap: spacing.lg,
  },
  cabinetMobile: { padding: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  stack: { gap: spacing.xl },
  columns: { flexDirection: 'row', gap: spacing.md, paddingHorizontal: spacing.sm },
  column: { flex: 1, minWidth: 0, justifyContent: 'flex-end' },
  items: { gap: 6, paddingTop: spacing.xs },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm + 2,
    padding: spacing.sm,
    borderTopLeftRadius: radius.control,
    borderTopRightRadius: radius.control,
    borderBottomLeftRadius: radius.small,
    borderBottomRightRadius: radius.small,
    backgroundColor: colors.surface,
  },
  itemHover: { backgroundColor: colors.sage },
  itemStacked: { flexDirection: 'column', alignItems: 'flex-start', gap: spacing.xs },
  itemText: { flex: 1, minWidth: 0 },
  board: {
    height: 8,
    borderRadius: 2,
    backgroundColor: colors.forest,
    boxShadow: '0px 6px 10px rgba(22, 53, 42, 0.18)',
  },
  tag: {
    alignSelf: 'flex-start',
    marginLeft: spacing.sm,
    paddingHorizontal: spacing.sm + 2,
    paddingTop: 5,
    paddingBottom: 4,
    borderBottomLeftRadius: radius.small,
    borderBottomRightRadius: radius.small,
    backgroundColor: colors.background,
  },
  tagAmber: { backgroundColor: colors.amber },
  tagDanger: { backgroundColor: colors.danger },
  emptyShelf: { alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.xl },
  emptyText: { textAlign: 'center', maxWidth: 420 },
});
