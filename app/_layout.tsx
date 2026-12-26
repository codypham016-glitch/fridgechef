import { brand } from '@/constants/brand';
import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack, usePathname, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AccountUnavailable } from '@/components/account/account-unavailable';
import { SetupRequired } from '@/components/account/setup-required';
import { LaunchScreen } from '@/components/common/launch-screen';
import { ScreenBoundary } from '@/components/common/screen-boundary';
import { ToastProvider } from '@/components/common/toast';
import { TimerAlert } from '@/components/cooking/timers';
import { ReminderSync } from '@/components/reminders/reminder-sync';
import { colors, isWeb } from '@/constants/theme';
import { AuthProvider } from '@/features/auth/auth-provider';
import { useAccountStatus } from '@/features/auth/use-account';
import { CookingProvider } from '@/features/cooking/cooking-provider';
import { setScreen, watchForErrors } from '@/services/error-reports';
import { queryClient } from '@/services/query-client';
import { missingEnv } from '@/services/supabase/env';

SplashScreen.preventAutoHideAsync();
if (missingEnv.length === 0) watchForErrors();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Figtree_400Regular: require('@/assets/fonts/Figtree_400Regular.ttf'),
    Figtree_600SemiBold: require('@/assets/fonts/Figtree_600SemiBold.ttf'),
    Figtree_700Bold: require('@/assets/fonts/Figtree_700Bold.ttf'),
    Gabarito_800ExtraBold: require('@/assets/fonts/Gabarito_800ExtraBold.ttf'),
  });
  // A missing font should not keep anyone out of their kitchen.
  const fontsReady = fontsLoaded || fontError !== null;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {!fontsReady ? (
        <LaunchScreen />
      ) : missingEnv.length > 0 ? (
        <SetupRequired missing={missingEnv} />
      ) : (
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <ToastProvider>
              <CookingProvider>
                <RootNavigator />
                <TimerAlert />
                <ReminderSync />
              </CookingProvider>
            </ToastProvider>
          </AuthProvider>
        </QueryClientProvider>
      )}
    </SafeAreaProvider>
  );
}

function RootNavigator() {
  const status = useAccountStatus();
  const pathname = usePathname();
  // Folder names such as "[id]", never the id itself.
  const segments = useSegments().join('/');
  useEffect(() => setScreen(segments), [segments]);
  const [started, setStarted] = useState(false);
  if (!started && status !== 'loading') setStarted(true);

  useEffect(() => {
    if (started) SplashScreen.hideAsync();
  }, [started]);

  // Wait before the first render, or a refresh on /shopping would redirect to sign in.
  if (!started) return <LaunchScreen />;
  if (status === 'unavailable') return <AccountUnavailable />;

  const home = {
    ready: '(tabs)',
    onboarding: 'onboarding',
    signedOut: '(auth)',
    loading: '(auth)',
  }[status];
  // Visitors to the website see what the app is. A link to a page inside asks them to sign in.
  const entrance = home === '(auth)' && isWeb && pathname === '/' ? 'welcome' : home;
  return (
    <>
      <Stack
        screenLayout={({ children }) => <ScreenBoundary>{children}</ScreenBoundary>}
        screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }}
      >
        <Stack.Protected guard={home === '(tabs)'} redirectTo={entrance}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="add" options={{ presentation: 'modal', title: 'Add' }} />
          <Stack.Screen name="check" options={{ title: 'Fridge check' }} />
          <Stack.Screen name="groceries" options={{ title: 'Browse groceries' }} />
          <Stack.Screen
            name="ingredients/new"
            options={{ presentation: 'modal', title: 'Add ingredient' }}
          />
          <Stack.Screen
            name="ingredients/several"
            options={{ presentation: 'modal', title: 'Add several' }}
          />
          <Stack.Screen
            name="ingredients/scan"
            options={{ presentation: 'fullScreenModal', title: 'Scan barcode' }}
          />
          <Stack.Screen
            name="ingredients/[id]"
            options={{ presentation: 'modal', title: 'Ingredient' }}
          />
          <Stack.Screen
            name="recipes/find"
            options={{ presentation: 'modal', title: 'Find recipes' }}
          />
          <Stack.Screen
            name="recipes/import"
            options={{ presentation: 'modal', title: 'Add your own recipe' }}
          />
          <Stack.Screen name="recipes/[id]" options={{ title: 'Recipe' }} />
          <Stack.Screen name="plan/add" options={{ presentation: 'modal', title: 'Add a meal' }} />
          <Stack.Screen
            name="plan/generate"
            options={{ presentation: 'modal', title: 'Plan for me' }}
          />
          <Stack.Screen name="plan/[id]" options={{ title: 'Planned meal' }} />
          <Stack.Screen name="plan/saved" options={{ title: 'Saved weeks' }} />
          <Stack.Screen
            name="cooking/[id]"
            options={{ presentation: 'fullScreenModal', title: 'Cooking' }}
          />
          <Stack.Screen
            name="cooking/ask"
            options={{ presentation: 'modal', title: 'Ask a question' }}
          />
          <Stack.Screen
            name="shopping/[id]"
            options={{ presentation: 'modal', title: 'Edit item' }}
          />
          <Stack.Screen
            name="shopping/put-away"
            options={{ presentation: 'modal', title: 'Put away' }}
          />
          <Stack.Screen
            name="shopping/saved"
            options={{ presentation: 'modal', title: 'Saved lists' }}
          />
          <Stack.Screen name="shopping/compare" options={{ title: 'Compare stores' }} />
          <Stack.Screen name="diary/index" options={{ title: 'What I ate' }} />
          <Stack.Screen
            name="diary/add"
            options={{ presentation: 'modal', title: 'What did you eat?' }}
          />
          <Stack.Screen
            name="diary/read"
            options={{ presentation: 'modal', title: 'Photo or words' }}
          />
          <Stack.Screen
            name="diary/[id]"
            options={{ presentation: 'modal', title: 'Change what I ate' }}
          />
          <Stack.Screen name="lessons/index" options={{ title: 'Cooking lessons' }} />
          <Stack.Screen name="lessons/[id]" options={{ title: 'Cooking lesson' }} />
          <Stack.Screen name="cuisines/index" options={{ title: 'Cuisines' }} />
          <Stack.Screen name="cuisines/[id]" options={{ title: 'Cuisine' }} />
          <Stack.Screen name="games/index" options={{ title: 'Fridge Catch' }} />
          <Stack.Screen
            name="games/play"
            options={{
              presentation: 'fullScreenModal',
              title: 'Fridge Catch',
              gestureEnabled: false,
            }}
          />
          <Stack.Screen name="settings/preferences" options={{ title: 'Preferences' }} />
          <Stack.Screen name="settings/kitchen" options={{ title: 'My kitchen' }} />
          <Stack.Screen name="settings/reminders" options={{ title: 'Reminders' }} />
          <Stack.Screen name="settings/email" options={{ title: 'Change your email' }} />
          <Stack.Screen name="nutrition" options={{ title: 'About nutrition' }} />
          <Stack.Screen name="settings/ai" options={{ title: 'AI features' }} />
          <Stack.Screen name="settings/your-data" options={{ title: 'Your data' }} />
          <Stack.Screen name="settings/delete-account" options={{ title: 'Delete account' }} />
        </Stack.Protected>
        <Stack.Protected guard={home === 'onboarding'} redirectTo={home}>
          <Stack.Screen name="onboarding" options={{ title: 'Set up your kitchen' }} />
        </Stack.Protected>
        <Stack.Protected guard={home === '(auth)'} redirectTo={home}>
          <Stack.Screen name="welcome" options={{ title: brand.name }} />
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
        {/* Open to everyone. The stores link to these. */}
        <Stack.Screen name="tour" options={{ title: `Tour of ${brand.name}` }} />
        <Stack.Screen name="privacy" options={{ title: 'Privacy policy' }} />
        <Stack.Screen name="terms" options={{ title: 'Terms of use' }} />
        <Stack.Screen name="photos" options={{ title: 'Photo credits' }} />
        <Stack.Screen name="kart" options={{ title: 'Produce Kart' }} />
        <Stack.Screen name="support" options={{ title: 'Support' }} />
        <Stack.Screen name="delete-account" options={{ title: 'Delete your account' }} />
        {/* Reached from emails, whatever the sign-in state. */}
        <Stack.Screen name="auth/callback" options={{ title: 'Signing in' }} />
        <Stack.Screen name="reset-password" options={{ title: 'Choose a new password' }} />
        <Stack.Screen name="+not-found" options={{ title: 'Page not found' }} />
      </Stack>
      {/* Covers the screens while an account loads after sign-in. They stay mounted, so a
          one-time email link is never opened twice. */}
      {status === 'loading' && (
        <View style={StyleSheet.absoluteFill}>
          <LaunchScreen />
        </View>
      )}
    </>
  );
}
