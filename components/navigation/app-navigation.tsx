import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/common/app-text';
import { Logo, LogoMark } from '@/components/common/logo';
import { Touchable } from '@/components/common/touchable';
import { navigationItems, type NavigationItem } from '@/constants/navigation';
import { colors, layout, radius, spacing } from '@/constants/theme';
import type { Breakpoint } from '@/hooks/use-breakpoint';

type AppNavigationProps = { breakpoint: Breakpoint; activeRoute: string | undefined };

/** Primary navigation: a sidebar on desktop, an icon rail on tablet, bottom tabs on mobile. */
export function AppNavigation({ breakpoint, activeRoute }: AppNavigationProps) {
  const insets = useSafeAreaInsets();

  if (breakpoint === 'mobile') {
    return (
      <View
        role="navigation"
        aria-label="Main"
        style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, spacing.xs) }]}
      >
        {navigationItems.map((item) => (
          <TabItem key={item.name} item={item} active={item.name === activeRoute} />
        ))}
      </View>
    );
  }

  const desktop = breakpoint === 'desktop';
  return (
    <View
      role="navigation"
      aria-label="Main"
      style={[
        styles.side,
        desktop ? styles.sidebar : styles.rail,
        { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.lg },
      ]}
    >
      <View style={desktop ? styles.sidebarLogo : styles.railLogo}>
        {desktop ? <Logo inverted /> : <LogoMark size={36} color={colors.onForest} />}
      </View>
      {navigationItems.map((item) => (
        <SideItem
          key={item.name}
          item={item}
          active={item.name === activeRoute}
          stacked={!desktop}
        />
      ))}
    </View>
  );
}

type ItemProps = { item: NavigationItem; active: boolean };

function TabItem({ item, active }: ItemProps) {
  const color = active ? 'forest' : 'inkMuted';
  return (
    <Touchable
      href={item.href}
      accessibilityLabel={item.label}
      aria-current={active ? 'page' : undefined}
      baseStyle={styles.tab}
    >
      <View style={[styles.tabIcon, active && styles.tabIconActive]}>
        <item.icon size={22} strokeWidth={active ? 2.4 : 2} color={colors[color]} aria-hidden />
      </View>
      <AppText variant="tab" color={color} numberOfLines={1} maxFontSizeMultiplier={1.2}>
        {item.shortLabel}
      </AppText>
    </Touchable>
  );
}

function SideItem({ item, active, stacked }: ItemProps & { stacked: boolean }) {
  const color = active ? 'forestDeep' : 'onForestMuted';
  return (
    <Touchable
      href={item.href}
      accessibilityLabel={item.label}
      aria-current={active ? 'page' : undefined}
      baseStyle={[stacked ? styles.railItem : styles.sidebarItem, active && styles.sideItemActive]}
      hoverStyle={!active && styles.sideItemHover}
    >
      <item.icon size={21} strokeWidth={active ? 2.4 : 2} color={colors[color]} aria-hidden />
      <AppText variant={stacked ? 'tab' : 'label'} color={color} numberOfLines={1}>
        {stacked ? item.shortLabel : item.label}
      </AppText>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    paddingTop: spacing.xs + 2,
    paddingHorizontal: spacing.xs,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  tab: { flex: 1, minHeight: 52, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tabIcon: { paddingHorizontal: spacing.md, paddingVertical: 3, borderRadius: radius.control },
  tabIconActive: { backgroundColor: colors.sageStrong },

  side: { backgroundColor: colors.forest, gap: spacing.xs },
  sidebar: { width: layout.sidebar, paddingHorizontal: spacing.md },
  rail: { width: layout.rail, paddingHorizontal: spacing.sm },
  sidebarLogo: { paddingHorizontal: spacing.md, marginBottom: spacing.xl },
  railLogo: { alignItems: 'center', marginBottom: spacing.lg },
  sidebarItem: {
    minHeight: 46,
    paddingHorizontal: spacing.md,
    borderRadius: radius.control,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  railItem: {
    minHeight: 60,
    borderRadius: radius.control,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  sideItemActive: { backgroundColor: colors.sage },
  sideItemHover: { backgroundColor: colors.forestHover },
});
