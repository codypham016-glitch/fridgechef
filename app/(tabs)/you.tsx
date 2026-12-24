import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { LedgerList, LedgerRow, Section } from '@/components/common/ledger';
import { Screen } from '@/components/common/screen';
import { spacing } from '@/constants/theme';
import { authErrorMessage } from '@/features/auth/errors';
import { useAccount } from '@/features/auth/use-account';
import { experienceOptions } from '@/features/preferences/options';
import { signOut } from '@/services/auth';

export default function YouScreen() {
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

  const people = profile.household_size;
  const table = `${people === 1 ? 'person' : 'people'} at your table`;
  const minutes = preferences.preferred_cooking_minutes;
  const words = [
    ['Allergies', preferences.allergies.join(', ')],
    ['Diet', preferences.dietary_preferences.join(', ')],
    ['Dislikes', preferences.disliked_ingredients.join(', ')],
    ['Favorite cuisines', preferences.favorite_cuisines.join(', ')],
    [
      'Experience',
      experienceOptions.find((option) => option.value === profile.cooking_experience)?.label,
    ],
  ] as const;
  const numbers = [
    ['Time to cook', minutes && `${minutes} min`],
    ['Weekly budget', profile.weekly_budget?.toString()],
  ] as const;

  return (
    <Screen>
      <AppText variant="numeral" maxFontSizeMultiplier={1.3} aria-hidden style={styles.numeral}>
        {people}
      </AppText>
      <AppText variant="title" headingLevel={1} aria-label={`${people} ${table}`}>
        {table}
      </AppText>

      <View style={styles.preferences}>
        <LedgerList label="Your preferences">
          {words.map(([label, value]) => (
            <LedgerRow
              key={label}
              title={label}
              end={<AppText style={styles.value}>{value || 'None'}</AppText>}
            />
          ))}
          {numbers.map(([label, value]) => (
            <LedgerRow
              key={label}
              title={label}
              end={
                <AppText variant="mono" style={styles.value}>
                  {value || 'Not set'}
                </AppText>
              }
            />
          ))}
        </LedgerList>
        <Button label="Edit preferences" href="/settings/preferences" style={styles.edit} />
      </View>

      <Section title="Account" space="xxxl">
        <AppText selectable>{email}</AppText>
        {error && <ErrorNote>{error}</ErrorNote>}
        <View style={styles.actions}>
          <Button
            variant="secondary"
            label="Sign out"
            loading={signingOut}
            loadingLabel="Signing out"
            onPress={handleSignOut}
          />
          <Button variant="text" label="Delete account" href="/settings/delete-account" />
        </View>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  /** The figure's side bearing would otherwise set it in from the margin. */
  numeral: { marginLeft: -spacing.xs },
  preferences: { marginTop: spacing.xl },
  value: { textAlign: 'right' },
  edit: { alignSelf: 'flex-start', marginTop: spacing.lg },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.lg,
    rowGap: spacing.sm,
    marginTop: spacing.lg,
  },
});
