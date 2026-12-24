import { Button } from '@/components/common/button';
import { ListCard, ListRow, Section } from '@/components/common/list';
import { AppText } from '@/components/common/app-text';
import { FoodPicture } from '@/components/inventory/food-picture';
import { formatQuantity } from '@/features/inventory/quantity';
import { kindOf } from '@/features/shopping/list';
import { useShoppingList } from '@/features/shopping/queries';
import { pluralize } from '@/utils/text';

const VISIBLE = 4;

/** The next few things to buy. Says nothing while loading or offline: the list itself does. */
export function ShoppingPreview() {
  const query = useShoppingList();
  if (!query.data) return null;
  const items = query.data.filter((item) => !item.is_purchased);
  const hidden = items.length - VISIBLE;
  return (
    <Section
      title="Shopping list"
      space="none"
      aside={<Button variant="text" label="Open" subject="shopping list" href="/shopping" />}
    >
      <ListCard label="Shopping list">
        {items.length === 0 && <ListRow title="Nothing to buy" />}
        {items.slice(0, VISIBLE).map((item) => {
          const quantity = formatQuantity(item);
          return (
            <ListRow
              key={item.id}
              title={item.ingredient_name}
              start={
                <FoodPicture
                  name={item.ingredient_name}
                  category={kindOf(item).category}
                  size={40}
                />
              }
              end={quantity && <AppText variant="label">{quantity}</AppText>}
            />
          );
        })}
        {hidden > 0 && <ListRow title={pluralize(hidden, 'more', 'more')} href="/shopping" />}
      </ListCard>
    </Section>
  );
}
