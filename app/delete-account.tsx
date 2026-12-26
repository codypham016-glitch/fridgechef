import { brand } from '@/constants/brand';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Section } from '@/components/common/list';
import { Contact } from '@/components/site/contact';
import { SitePage } from '@/components/site/site-page';
import { spacing } from '@/constants/theme';
import { useAuth } from '@/features/auth/auth-provider';

/** The page Google Play links to. It has to work for people who no longer have the app. */
export default function DeleteAccountInfoScreen() {
  const signedIn = useAuth().status === 'signedIn';
  return (
    <SitePage title={`Delete your ${brand.name} account`}>
      <Section title="Do it yourself, right away" space="lg">
        <View style={styles.part}>
          <AppText>
            {signedIn
              ? "You're signed in. You can delete your account on the next page."
              : 'Sign in here, on the website, then open Profile and choose Delete account. You don\u2019t need the app.'}
          </AppText>
          <Button
            label={signedIn ? 'Go to Delete account' : 'Sign in'}
            href={signedIn ? '/settings/delete-account' : '/login'}
            style={styles.start}
          />
          {!signedIn && (
            <Button variant="text" label="I forgot my password" href="/forgot-password" />
          )}
        </View>
      </Section>
      <Section title="Or ask us">
        <View style={styles.part}>
          <AppText>
            Write from the email address of your account, so we know it is yours. We delete it
            within 30 days.
          </AppText>
          <Contact
            label="Email a deletion request"
            subject={`Delete my ${brand.name} account`}
            body={`Please delete the ${brand.name} account that belongs to this email address.`}
          />
        </View>
      </Section>
      <Section title="What is deleted">
        <AppText>
          Your name, email, preferences and allergies, and all your food, photos, recipes, plans,
          lists, history and reports. We can&apos;t bring them back. Copies in database backups
          disappear as the backups expire, and technical server logs expire on their own.
        </AppText>
      </Section>
    </SitePage>
  );
}

const styles = StyleSheet.create({
  part: { gap: spacing.md },
  start: { alignSelf: 'flex-start' },
});
