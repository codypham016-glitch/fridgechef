import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/common/app-text';
import { Logo, LogoMark } from '@/components/common/logo';
import { useSpringTo } from '@/components/common/motion';
import { Touchable } from '@/components/common/touchable';
import { navigationItems, type NavigationItem } from '@/constants/navigation';
import { colors, layout, radius, spacing } from '@/constants/theme';
import type { Breakpoint } from '@/hooks/use-breakpoint';

type AppNavigationProps = { breakpoint: Breakpoint; activeRoute: string | undefined };

/** Bottom tabs on phones, a narrow rail on tablets, a sidebar on desktop. */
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
              { paddingTop: insets.top + spacing.xl },
            ]
      }
    >
      {!mobile && (
        <View style={desktop ? styles.logo : styles.railLogo}>
          {desktop ? <Logo width={148} /> : <LogoMark width={56} />}
        </View>
      )}
      {navigationItems.map((item) => (
        <NavigationLink
          key={item.name}
          item={item}
          active={item.name === activeRoute}
          layout={mobile ? 'tab' : desktop ? 'sidebarItem' : 'railItem'}
        />
      ))}
    </View>
  );
}

function NavigationLink(props: {
  item: NavigationItem;
  active: boolean;
  layout: 'tab' | 'sidebarItem' | 'railItem';
}) {
  const { item, active } = props;
  const Icon = item.icon;
  const color = active ? 'leaf' : 'inkSoft';
  const spring = useSpringTo('opacity', 'transform');
  const inSidebar = props.layout === 'sidebarItem';
  const icon = (
    <Icon size={22} strokeWidth={active ? 2.4 : 1.8} color={colors[color]} aria-hidden />
  );
  return (
    <Touchable
      squish
      href={item.href}
      accessibilityLabel={item.label}
      aria-current={active ? 'page' : undefined}
      baseStyle={[styles[props.layout], inSidebar && active && styles.current]}
      hoverStyle={styles.hover}
      pressedStyle={styles.hover}
    >
      {/* A filled pill, so the current section never depends on color alone. */}
      {inSidebar ? (
        icon
      ) : (
        <View style={styles.pill}>
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              styles.patch,
              { opacity: active ? 1 : 0, transform: [{ scaleX: active ? 1 : 0.3 }] },
              spring,
            ]}
          />
          <View>{icon}</View>
        </View>
      )}
      <AppText
        variant={inSidebar ? 'strong' : 'tab'}
        color={color}
        numberOfLines={1}
        maxFontSizeMultiplier={1.2}
      >
        {item.label}
      </AppText>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.raised,
    borderTopWidth: 1,
    borderTopColor: colors.rule,
  },
  tab: {
    flex: 1,
    minWidth: 0,
    minHeight: 62,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  side: {
    backgroundColor: colors.raised,
    borderRightWidth: 1,
    borderRightColor: colors.rule,
    gap: spacing.xs,
  },
  logo: { marginBottom: spacing.xl, paddingHorizontal: spacing.xl },
  railLogo: { marginBottom: spacing.lg, alignSelf: 'center' },
  sidebarItem: {
    minHeight: 48,
    marginHorizontal: spacing.md,
    paddingHorizontal: spacing.md,
    borderRadius: radius.control,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  railItem: { minHeight: 68, alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
  pill: {
    width: 52,
    height: 30,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  patch: { borderRadius: radius.pill, backgroundColor: colors.header },
  current: { backgroundColor: colors.header },
  hover: { backgroundColor: colors.paper },
});
