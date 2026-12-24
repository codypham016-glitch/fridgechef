import type { LucideIcon } from 'lucide-react-native';
import BookOpen from 'lucide-react-native/icons/book-open';
import House from 'lucide-react-native/icons/house';
import Refrigerator from 'lucide-react-native/icons/refrigerator';
import ShoppingBasket from 'lucide-react-native/icons/shopping-basket';
import UserRound from 'lucide-react-native/icons/user-round';

export type NavigationItem = {
  /** Route file name inside app/(tabs). */
  name: string;
  href: '/' | '/kitchen' | '/recipes' | '/shopping' | '/profile';
  label: string;
  icon: LucideIcon;
};

/** The sections, in order. Every navigation layout renders this list. */
export const navigationItems: readonly NavigationItem[] = [
  { name: 'index', href: '/', label: 'Home', icon: House },
  { name: 'kitchen', href: '/kitchen', label: 'Kitchen', icon: Refrigerator },
  { name: 'recipes', href: '/recipes', label: 'Recipes', icon: BookOpen },
  { name: 'shopping', href: '/shopping', label: 'Shopping', icon: ShoppingBasket },
  { name: 'profile', href: '/profile', label: 'Profile', icon: UserRound },
];
