import type { Aisle } from '@/services/shopping';

/** In the order most stores are walked, with cold food last. */
export const aisles: readonly { value: Aisle; label: string }[] = [
  { value: 'produce', label: 'Produce' },
  { value: 'bakery', label: 'Bakery' },
  { value: 'pantry', label: 'Pantry' },
  { value: 'meat_seafood', label: 'Meat and seafood' },
  { value: 'dairy', label: 'Dairy' },
  { value: 'frozen', label: 'Frozen' },
  { value: 'other', label: 'Other' },
];
