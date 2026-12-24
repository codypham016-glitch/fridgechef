import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Logo } from '@/components/common/logo';
import { Panel } from '@/components/common/panel';
import { PageHeader, Screen } from '@/components/common/screen';
import { colors, radius, spacing } from '@/constants/theme';

/** Shown to developers when the app starts without its Supabase settings. */
export function SetupRequired({ missing }: { missing: readonly string[] }) {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <Screen narrow>
      <Logo />
      <PageHeader
        title="Connect Supabase"
        subtitle="FridgeChef needs a backend before it can start. These settings are missing:"
      />
      <Panel>
        <View style={styles.list}>
          {missing.map((name) => (
            <View key={name} style={styles.name}>
              <AppText variant="bodyStrong" selectable>
                {name}
              </AppText>
            </View>
          ))}
        </View>
        <AppText color="inkMuted">
          Copy .env.example to .env.local, fill these in, and restart the server. The README
          explains where to find them.
        </AppText>
      </Panel>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  name: { padding: spacing.md, borderRadius: radius.control, backgroundColor: colors.sage },
});
