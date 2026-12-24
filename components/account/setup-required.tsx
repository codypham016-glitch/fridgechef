import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Logo } from '@/components/common/logo';
import { ListCard, ListRow } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { spacing } from '@/constants/theme';

/** Shown to developers when the app starts without its Supabase settings. */
export function SetupRequired({ missing }: { missing: readonly string[] }) {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <Screen>
      <Logo width={180} />
      <AppText variant="title" headingLevel={1} style={styles.title}>
        Connect Supabase
      </AppText>
      <ListCard label="Missing settings">
        {missing.map((name) => (
          <ListRow key={name} title={name} />
        ))}
      </ListCard>
      <AppText style={styles.help}>
        Copy .env.example to .env.local, fill these in, and restart the server. The README explains
        where to find them.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { marginTop: spacing.xxl, marginBottom: spacing.lg },
  help: { marginTop: spacing.lg },
});
