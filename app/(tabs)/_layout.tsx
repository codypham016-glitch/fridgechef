import { Tabs } from 'expo-router/js-tabs';

import { ScreenBoundary } from '@/components/common/screen-boundary';
import { AppNavigation } from '@/components/navigation/app-navigation';
import { navigationItems } from '@/constants/navigation';
import { colors } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';

export default function TabsLayout() {
  const breakpoint = useBreakpoint();
  return (
    <Tabs
      tabBar={({ state }) => (
        <AppNavigation breakpoint={breakpoint} activeRoute={state.routes[state.index]?.name} />
      )}
      screenLayout={({ children }) => <ScreenBoundary>{children}</ScreenBoundary>}
      screenOptions={{
        headerShown: false,
        tabBarPosition: breakpoint === 'mobile' ? 'bottom' : 'left',
        sceneStyle: { backgroundColor: colors.paper },
      }}
    >
      {navigationItems.map((item) => (
        <Tabs.Screen key={item.name} name={item.name} options={{ title: item.label }} />
      ))}
    </Tabs>
  );
}
