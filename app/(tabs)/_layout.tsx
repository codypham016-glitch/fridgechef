import { Tabs } from 'expo-router/js-tabs';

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
      screenOptions={{
        headerShown: false,
        tabBarPosition: breakpoint === 'mobile' ? 'bottom' : 'left',
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      {navigationItems.map((item) => (
        <Tabs.Screen key={item.name} name={item.name} options={{ title: item.label }} />
      ))}
    </Tabs>
  );
}
