import Plus from 'lucide-react-native/icons/plus';
import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/common/app-text';
import { HomeLogo } from '@/components/common/home-logo';
import { useSpringTo } from '@/components/common/motion';
import { Touchable } from '@/components/common/touchable';
import { navigationItems, type NavigationItem } from '@/constants/navigation';
import { colors, floatShadow, layout, radius, rooms, spacing } from '@/constants/theme';
import { BAR_HEIGHT } from '@/hooks/use-bar-clearance';
import type { Breakpoint } from '@/hooks/use-breakpoint';

type AppNavigationProps = { breakpoint: Breakpoint; activeRoute: string | undefined };

/** A floating bar on phones, a narrow rail on tablets, a sidebar on computers. Always forest green. */
export function AppNavigation({ breakpoint, activeRoute }: AppNavigationProps) {
  return breakpoint === 'mobile' ? (
    <PhoneBar activeRoute={activeRoute} />
  ) : (
    <Side desktop={breakpoint === 'desktop'} activeRoute={activeRoute} />
  );
}

/** Four sections, with adding in the middle. Profile is in the corner of every section. */
function PhoneBar({ activeRoute }: { activeRoute: string | undefined }) {
  const { bottom } = useSafeAreaInsets();
  const items = navigationItems.filter(({ name }) => name !== 'profile');
  return (
    <View
      role="navigation"
      aria-label="Main"
      style={[styles.bar, { bottom: Math.max(bottom, spacing.md) }]}
    >
      {items.map((item, index) => (
        <Fragment key={item.name}>
          {index === items.length / 2 && (
            <Touchable
              squish
              href="/add"
              accessibilityLabel="Add"
              baseStyle={styles.plus}
              hoverStyle={styles.dim}
              pressedStyle={styles.dim}
            >
              <Plus size={30} strokeWidth={2.8} color={colors.night} aria-hidden />
            </Touchable>
          )}
          <NavigationLink item={item} active={item.name === activeRoute} layout="tab" />
        </Fragment>
      ))}
    </View>
  );
}

function Side(props: { desktop: boolean; activeRoute: string | undefined }) {
  const { desktop, activeRoute } = props;
  const insets = useSafeAreaInsets();
  return (
    <View
      role="navigation"
      aria-label="Main"
      style={[
        styles.side,
        { width: desktop ? layout.sidebar : layout.rail, paddingTop: insets.top + spacing.xl },
      ]}
    >
      <View style={desktop ? styles.logo : styles.railLogo}>
        <HomeLogo onForest height={desktop ? 54 : 62} mark={!desktop} />
      </View>
      <Touchable
        squish
        href="/add"
        accessibilityLabel="Add"
        baseStyle={[styles.add, !desktop && styles.addRound]}
        hoverStyle={styles.dim}
        pressedStyle={styles.dim}
      >
        <Plus size={24} strokeWidth={2.8} color={colors.night} aria-hidden />
        {desktop && (
          <AppText variant="button" color="night">
            Add
          </AppText>
        )}
      </Touchable>
      {navigationItems.map((item) => (
        <View key={item.name} style={item.name === 'profile' && styles.last}>
          <NavigationLink
            item={item}
            active={item.name === activeRoute}
            layout={desktop ? 'sidebarItem' : 'railItem'}
          />
        </View>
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
  const spring = useSpringTo('opacity', 'transform');
  const inSidebar = props.layout === 'sidebarItem';
  const { wall } = rooms[item.room];
  const icon = (
    <Icon
      size={23}
      strokeWidth={active ? 2.5 : 2}
      color={active ? colors.night : colors.forestSoft}
      aria-hidden
    />
  );
  return (
    <Touchable
      squish
      href={item.href}
      accessibilityLabel={item.label}
      aria-current={active ? 'page' : undefined}
      baseStyle={[styles[props.layout], inSidebar && active && { backgroundColor: wall }]}
      hoverStyle={inSidebar && !active ? styles.hover : undefined}
      pressedStyle={inSidebar && !active ? styles.hover : undefined}
    >
      {/* A filled pill in the color of the room, so the current section never depends on color alone. */}
      {inSidebar ? (
        icon
      ) : (
        <View style={styles.pill}>
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              styles.patch,
              { backgroundColor: wall },
              { opacity: active ? 1 : 0, transform: [{ scaleX: active ? 1 : 0.3 }] },
              spring,
            ]}
          />
          <View>{icon}</View>
        </View>
      )}
      <AppText
        variant={inSidebar ? 'button' : 'tab'}
        color={inSidebar && active ? 'night' : active ? 'white' : 'forestSoft'}
        numberOfLines={1}
        maxFontSizeMultiplier={1.2}
      >
        {item.label}
      </AppText>
    </Touchable>
  );
}

const styles = StyleSheet.create({
  /** Over the page, so its color runs on underneath. */
  bar: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    height: BAR_HEIGHT,
    paddingHorizontal: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.pill,
    backgroundColor: colors.forest,
    ...floatShadow,
  },
  tab: {
    flex: 1,
    minWidth: 0,
    height: BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  plus: {
    width: 60,
    height: 60,
    marginTop: -26,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    borderWidth: 4,
    borderColor: colors.forest,
    backgroundColor: colors.orange,
  },
  dim: { opacity: 0.9 },
  side: { backgroundColor: colors.forest, paddingBottom: spacing.lg, gap: spacing.xs },
  logo: { marginBottom: spacing.lg, paddingHorizontal: spacing.lg },
  railLogo: { marginBottom: spacing.lg, alignSelf: 'center' },
  add: {
    minHeight: 52,
    marginHorizontal: spacing.md,
    marginBottom: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.orange,
  },
  addRound: { width: 56, height: 56, alignSelf: 'center' },
  last: { marginTop: 'auto' },
  sidebarItem: {
    minHeight: 52,
    marginHorizontal: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.control,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  railItem: { minHeight: 68, alignItems: 'center', justifyContent: 'center', gap: spacing.xs },
  pill: {
    width: 50,
    height: 32,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  patch: { borderRadius: radius.pill },
  hover: { backgroundColor: colors.forestLift },
});
