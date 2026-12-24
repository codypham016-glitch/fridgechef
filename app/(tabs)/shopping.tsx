import ShoppingBasket from 'lucide-react-native/icons/shopping-basket';

import { ComingSoon } from '@/components/common/coming-soon';

export default function ShoppingScreen() {
  return (
    <ComingSoon
      title="Shopping"
      subtitle="Lists that know what's already at home."
      icon={ShoppingBasket}
      plans={[
        'Keep shopping lists grouped by section of the store',
        'Add missing ingredients straight from a recipe',
        'Check things off as you shop and keep an eye on your budget',
      ]}
    />
  );
}
