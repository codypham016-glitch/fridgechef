import type { LucideIcon } from 'lucide-react-native';
import BookOpen from 'lucide-react-native/icons/book-open';
import CookingPot from 'lucide-react-native/icons/cooking-pot';
import Refrigerator from 'lucide-react-native/icons/refrigerator';
import ShoppingBasket from 'lucide-react-native/icons/shopping-basket';
import UserRound from 'lucide-react-native/icons/user-round';

import type { Room } from './theme';

export type NavigationItem = {
  /** Route file name inside app/(tabs). */
  name: string;
  href: '/' | '/kitchen' | '/recipes' | '/shopping' | '/profile';
  label: string;
  icon: LucideIcon;
  room: Room;
};

/** The sections, in order. Every navigation layout renders this list. */
export const navigationItems: readonly NavigationItem[] = [
  { name: 'index', href: '/', label: 'Today', icon: CookingPot, room: 'today' },
  { name: 'kitchen', href: '/kitchen', label: 'Kitchen', icon: Refrigerator, room: 'kitchen' },
  { name: 'recipes', href: '/recipes', label: 'Recipes', icon: BookOpen, room: 'recipes' },
  {
    name: 'shopping',
    href: '/shopping',
    label: 'Shopping',
    icon: ShoppingBasket,
    room: 'shopping',
  },
  { name: 'profile', href: '/profile', label: 'Profile', icon: UserRound, room: 'me' },
];
