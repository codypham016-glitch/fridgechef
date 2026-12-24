import type { TabIconName } from '@/components/navigation/tab-icon';

export type NavigationItem = {
  /** Route file name inside app/(tabs). */
  name: string;
  href: '/' | '/cook' | '/shopping' | '/you';
  label: string;
  icon: TabIconName;
};

/** The four sections, in order. Every navigation layout renders this list. */
export const navigationItems: readonly NavigationItem[] = [
  { name: 'index', href: '/', label: 'Kitchen', icon: 'kitchen' },
  { name: 'cook', href: '/cook', label: 'Cook', icon: 'cook' },
  { name: 'shopping', href: '/shopping', label: 'Shopping', icon: 'shopping' },
  { name: 'you', href: '/you', label: 'You', icon: 'you' },
];
