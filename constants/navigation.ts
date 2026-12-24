import CalendarDays from 'lucide-react-native/icons/calendar-days';
import CircleUserRound from 'lucide-react-native/icons/circle-user-round';
import Compass from 'lucide-react-native/icons/compass';
import House from 'lucide-react-native/icons/house';
import Refrigerator from 'lucide-react-native/icons/refrigerator';
import ShoppingBasket from 'lucide-react-native/icons/shopping-basket';
import type { LucideIcon } from 'lucide-react-native';

export type NavigationItem = {
  /** Route file name inside app/(tabs). */
  name: string;
  href: '/' | '/kitchen' | '/discover' | '/planner' | '/shopping' | '/profile';
  label: string;
  /** Used where space is tight: the mobile tab bar and tablet rail. */
  shortLabel: string;
  icon: LucideIcon;
};

/** The six primary sections, in order. Every navigation layout renders this list. */
export const navigationItems: readonly NavigationItem[] = [
  { name: 'index', href: '/', label: 'Home', shortLabel: 'Home', icon: House },
  {
    name: 'kitchen',
    href: '/kitchen',
    label: 'My Kitchen',
    shortLabel: 'Kitchen',
    icon: Refrigerator,
  },
  { name: 'discover', href: '/discover', label: 'Discover', shortLabel: 'Discover', icon: Compass },
  {
    name: 'planner',
    href: '/planner',
    label: 'Meal Planner',
    shortLabel: 'Planner',
    icon: CalendarDays,
  },
  {
    name: 'shopping',
    href: '/shopping',
    label: 'Shopping',
    shortLabel: 'Shopping',
    icon: ShoppingBasket,
  },
  {
    name: 'profile',
    href: '/profile',
    label: 'Profile',
    shortLabel: 'Profile',
    icon: CircleUserRound,
  },
];
