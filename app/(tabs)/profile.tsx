import { brand } from '@/constants/brand';
import Constants from 'expo-constants';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ErrorNote } from '@/components/common/feedback';
import { ListCard, ListRow, Section } from '@/components/common/list';
import { TabScreen } from '@/components/common/tab-screen';
import { Touchable } from '@/components/common/touchable';
import { FoodDrawing } from '@/components/inventory/food-drawing';
import { radius, rooms, spacing } from '@/constants/theme';
import { findDrawing } from '@/features/inventory/food-picture';
import { authErrorMessage } from '@/features/auth/errors';
import { goalLabel } from '@/features/nutrition/goals';
import { useAccount } from '@/features/auth/use-account';
import { experienceOptions } from '@/features/preferences/options';
import { wantsReminders } from '@/features/reminders/plan-reminders';
import { signOut } from '@/services/auth';
import { pluralize } from '@/utils/text';

const yours = [
  { label: 'What I ate', href: '/diary', food: 'Avocado', color: rooms.me.wall },
  { label: 'My cuisines', href: '/cuisines', food: 'Olive oil', color: rooms.shopping.wall },
  { label: 'Cooking lessons', href: '/lessons', food: 'Carrots', color: rooms.recipes.wall },
  {
    label: 'Saved recipes',
    href: '/recipes?view=saved',
    food: 'Tomatoes',
    color: rooms.kitchen.wall,
  },
  { label: 'Games', href: '/games', food: 'Strawberries', color: rooms.today.wall },
] as const;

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

  const minutes = preferences.preferred_cooking_minutes;
  const rows = [
    ['Cooking for', pluralize(profile.household_size, 'person', 'people')],
    ['Allergies', preferences.allergies.join(', ')],
    ['Diet', preferences.dietary_preferences.join(', ')],
    ['Dislikes', preferences.disliked_ingredients.join(', ')],
    ['Food goals', preferences.food_goals.map(goalLabel).join(', ')],
    ['Favorite cuisines', preferences.favorite_cuisines.join(', ')],
    [
      'Experience',
      experienceOptions.find((option) => option.value === profile.cooking_experience)?.label,
    ],
    ['Time to cook', minutes && `${minutes} min`],
    ['Weekly budget', profile.weekly_budget?.toString()],
  ] as const;

  const kitchen = [
    ['Appliances', preferences.kitchen_equipment.join(', ')],
    ['Always at home', preferences.always_home.join(', ')],
    [
      'Your own places',
      [
        ...preferences.refrigerator_spots,
        ...preferences.freezer_spots,
        ...preferences.pantry_spots,
      ].join(', '),
    ],
    ['In your own words', preferences.kitchen_notes],
  ] as const;

  return (
    <TabScreen room="me" title={profile.full_name || 'Profile'}>
      <Section title="Yours" space="none">
        <View role="list" aria-label="Yours" style={styles.yours}>
          {yours.map(({ label, href, food, color }) => {
            const drawing = findDrawing(food);
            return (
              <View key={label} role="listitem" style={styles.cell}>
                <Touchable
                  squish
                  href={href}
                  baseStyle={[styles.tile, { backgroundColor: color }]}
                  hoverStyle={styles.dim}
                  pressedStyle={styles.dim}
                >
                  {drawing && <FoodDrawing drawing={drawing} size={64} mood="happy" />}
                  <AppText variant="heading">{label}</AppText>
                </Touchable>
              </View>
            );
          })}
        </View>
      </Section>

      <Section
        title="Preferences"
        aside={
          <Button variant="text" label="Edit" subject="preferences" href="/settings/preferences" />
        }
      >
        <ListCard label="Your preferences">
          <Facts rows={rows} />
        </ListCard>
      </Section>

      <Section
        title="My kitchen"
        aside={<Button variant="text" label="Edit" subject="my kitchen" href="/settings/kitchen" />}
      >
        <ListCard label="My kitchen">
          <Facts rows={kitchen} />
        </ListCard>
      </Section>

      <Section title="Account">
        <ListCard label="Your account">
          <ListRow
            title="Email"
            detail={<AppText variant="label">{email}</AppText>}
            href="/settings/email"
          />
          <ListRow
            title="Reminders"
            detail={<AppText variant="label">{wantsReminders(preferences) ? 'On' : 'Off'}</AppText>}
            href="/settings/reminders"
          />
          <ListRow
            title="AI features"
            detail={<AppText variant="label">{preferences.ai_allowed_at ? 'On' : 'Off'}</AppText>}
            href="/settings/ai"
          />
          <ListRow title="Your data" href="/settings/your-data" />
        </ListCard>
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

      <Section title={`About ${brand.name}`}>
        <ListCard label={`About ${brand.name}`}>
          <ListRow title="Watch the tour" href="/tour" />
          <ListRow title="About nutrition" href="/nutrition" />
          <ListRow title="Support" href="/support" />
          <ListRow title="Privacy policy" href="/privacy" />
          <ListRow title="Terms of use" href="/terms" />
          <ListRow
            title="Version"
            end={<AppText color="inkSoft">{Constants.expoConfig?.version}</AppText>}
          />
        </ListCard>
      </Section>

      {/* The license of the drawings asks for this where they are used. */}
      <AppText variant="fine" style={styles.credit}>
        Food drawings by Michael Bollin, Food Icon Pack (foodiconpack.com), recolored. License: CC
        BY 4.0.
      </AppText>
    </TabScreen>
  );
}

type Fact = readonly [label: string, value: string | number | null | undefined];

/** What someone told us. What they skipped fits on one line, instead of a row of blanks each. */
function Facts({ rows }: { rows: readonly Fact[] }) {
  const skipped = rows.filter(([, value]) => !value).map(([label]) => label.toLowerCase());
  return (
    <>
      {rows.map(
        ([label, value]) =>
          !!value && (
            <ListRow
              key={label}
              title={label}
              end={
                <AppText color="inkSoft" style={styles.value}>
                  {value}
                </AppText>
              }
            />
          ),
      )}
      {skipped.length > 0 && (
        <AppText variant="fine" role="listitem" style={styles.skipped}>
          Not filled in: {skipped.join(', ')}.
        </AppText>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  yours: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  cell: { flexGrow: 1, flexBasis: 150 },
  tile: {
    flexGrow: 1,
    minHeight: 128,
    padding: spacing.lg,
    justifyContent: 'space-between',
    gap: spacing.sm,
    borderRadius: radius.card,
  },
  dim: { opacity: 0.88 },
  value: { textAlign: 'right' },
  skipped: { padding: spacing.sm },
  credit: { marginTop: spacing.xxl },
  actions: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.lg,
    rowGap: spacing.sm,
  },
});
