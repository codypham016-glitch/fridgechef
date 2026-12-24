import LogOut from 'lucide-react-native/icons/log-out';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Notice } from '@/components/common/feedback';
import { Panel } from '@/components/common/panel';
import { PageHeader, Screen } from '@/components/common/screen';
import { colors, spacing } from '@/constants/theme';
import { authErrorMessage } from '@/features/auth/errors';
import { useAccount } from '@/features/auth/use-account';
import { experienceOptions } from '@/features/preferences/options';
import { signOut } from '@/services/auth';
import { pluralize } from '@/utils/text';

const listOrNone = (values: readonly string[]) => values.join(', ') || 'None added';

export default function ProfileScreen() {
  const { profile, preferences, email } = useAccount();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignOut() {
    setSigningOut(true);
    setError(null);
    try {
      await signOut();
    } catch (cause) {
      setError(authErrorMessage(cause));
      setSigningOut(false);
    }
  }

  const experience = experienceOptions.find(
    (option) => option.value === profile.cooking_experience,
  );
  const minutes = preferences.preferred_cooking_minutes;
  const details = [
    ['Cooking for', pluralize(profile.household_size, 'person', 'people')],
    ['Experience', experience?.label ?? ''],
    ['Allergies', listOrNone(preferences.allergies)],
    ['Dietary restrictions', listOrNone(preferences.dietary_preferences)],
    ['Dislikes', listOrNone(preferences.disliked_ingredients)],
    ['Favorite cuisines', listOrNone(preferences.favorite_cuisines)],
    ['Usual cooking time', minutes ? `${minutes} minutes` : 'Not set'],
    ['Weekly budget', profile.weekly_budget === null ? 'Not set' : String(profile.weekly_budget)],
  ] as const;

  return (
    <Screen>
      <PageHeader title={profile.full_name || 'Profile'} subtitle={email} />
      <Panel title="Your preferences" link={{ label: 'Edit', href: '/settings/preferences' }}>
        <View>
          {details.map(([label, value]) => (
            <View key={label} style={styles.row}>
              <AppText variant="label" style={styles.term}>
                {label}
              </AppText>
              <AppText color="inkMuted" style={styles.value}>
                {value}
              </AppText>
            </View>
          ))}
        </View>
      </Panel>
      <Panel title="Account">
        {error && <Notice tone="error">{error}</Notice>}
        <View style={styles.actions}>
          <Button
            variant="secondary"
            label="Sign out"
            icon={LogOut}
            loading={signingOut}
            loadingLabel="Signing out"
            onPress={handleSignOut}
          />
          <Button variant="quiet" label="Delete account" href="/settings/delete-account" />
        </View>
      </Panel>
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.lg,
    paddingVertical: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  term: { width: 160 },
  value: { flexGrow: 1, flexShrink: 1, flexBasis: 160 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});
