import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/common/app-text';
import { Logo, LogoMark } from '@/components/common/logo';
import { Touchable } from '@/components/common/touchable';
import { navigationItems, type NavigationItem } from '@/constants/navigation';
import { colors, layout, spacing } from '@/constants/theme';
import type { Breakpoint } from '@/hooks/use-breakpoint';

import { TabIcon } from './tab-icon';

type AppNavigationProps = { breakpoint: Breakpoint; activeRoute: string | undefined };

/** Bottom tabs on phones, a narrow margin of tabs on tablets, a contents column on desktop. */
export function AppNavigation({ breakpoint, activeRoute }: AppNavigationProps) {
  const insets = useSafeAreaInsets();
  const mobile = breakpoint === 'mobile';
  const desktop = breakpoint === 'desktop';
  return (
    <View
      role="navigation"
      aria-label="Main"
      style={
        mobile
          ? [styles.tabBar, { paddingBottom: insets.bottom }]
          : [
              styles.side,
              { width: desktop ? layout.sidebar : layout.rail },
              { paddingTop: insets.top + spacing.lg },
            ]
      }
    >
      {!mobile && <View style={styles.logo}>{desktop ? <Logo /> : <LogoMark size={32} />}</View>}
      {navigationItems.map((item) => (
        <NavigationLink
          key={item.name}
          item={item}
          active={item.name === activeRoute}
          style={mobile ? styles.tab : desktop ? styles.sidebarItem : styles.railItem}
        />
      ))}
    </View>
  );
}

function NavigationLink(props: {
  item: NavigationItem;
  active: boolean;
  style: (typeof styles)['tab' | 'sidebarItem' | 'railItem'];
}) {
  const { item, active } = props;
  return (
    <Touchable
      href={item.href}
      accessibilityLabel={item.label}
      aria-current={active ? 'page' : undefined}
      baseStyle={props.style}
      hoverStyle={styles.active}
      pressedStyle={styles.active}
    >
      <TabIcon name={item.icon} active={active} />
      <AppText
        variant="tab"
        color={active ? 'forest' : 'inkSoft'}
        numberOfLines={1}
        maxFontSizeMultiplier={1.3}
      >
        {item.label}
      </AppText>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.paper,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  tab: { flex: 1, minHeight: 60, alignItems: 'center', justifyContent: 'center', gap: 2 },
  side: { backgroundColor: colors.paper, borderRightWidth: 1, borderRightColor: colors.rule },
  logo: { marginBottom: spacing.xl, paddingHorizontal: spacing.lg, alignSelf: 'flex-start' },
  sidebarItem: {
    minHeight: 52,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  railItem: { minHeight: 72, alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
  active: { opacity: 0.7 },
});
