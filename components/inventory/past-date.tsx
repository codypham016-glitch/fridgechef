import { ListCard, ListRow, Section } from '@/components/common/list';
import type { Ingredient } from '@/services/inventory';
import type { DateKey } from '@/utils/dates';
import { pluralize } from '@/utils/text';

import { DateMark } from './date-mark';
import { FoodPicture } from './food-picture';

/**
 * Kept apart from "Eat me first", because a date alone does not say whether food is still good. It has
 * no shortcut for the same reason: its own page asks whether it was used or thrown away.
 */
export function PastDate({ items, today }: { items: readonly Ingredient[]; today: DateKey }) {
  if (items.length === 0) return null;
  const visible = items.slice(0, 5);
  const hidden = items.length - visible.length;
  return (
    <Section title="Past the date, check first" space="none">
      <ListCard label="Past the date, check first">
        {visible.map((item) => (
          <ListRow
            key={item.id}
            title={item.name}
            href={{ pathname: '/ingredients/[id]', params: { id: item.id } }}
            start={<FoodPicture name={item.name} category={item.category} size={44} />}
            end={item.expiration_date && <DateMark date={item.expiration_date} today={today} />}
          />
        ))}
        {hidden > 0 && <ListRow title={pluralize(hidden, 'more', 'more')} href="/kitchen" />}
      </ListCard>
    </Section>
  );
}
