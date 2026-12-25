import Play from 'lucide-react-native/icons/play';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Logo } from '@/components/common/logo';
import { foods } from '@/components/account/auth-layout';
import { FoodPicture } from '@/components/inventory/food-picture';
import { colors, layout, radius, spacing } from '@/constants/theme';
import { useBreakpoint } from '@/hooks/use-breakpoint';

import { SiteLinks } from './site-page';

/** Each claim is something the app does today. */
const jobs = [
  {
    title: 'Know what you have',
    text: 'Add food by typing, scanning a barcode or photographing the shelf. See what to use first.',
    food: ['Milk', 'dairy'],
  },
  {
    title: 'Cook what is there',
    text: 'Get recipe ideas from your own kitchen, with what you have and what is missing.',
    food: ['Pasta', 'pasta'],
  },
  {
    title: 'Plan the week',
    text: 'Put meals on days, or let AI fill the empty ones. The food you have is shared out over the week.',
    food: ['Carrot', 'vegetables'],
  },
  {
    title: 'Buy only the rest',
    text: 'One tap puts everything the week lacks on a list, sorted by aisle.',
    food: ['Lemon', 'fruits'],
  },
] as const;

const facts = [
  ['Free', 'No purchases and no ads.'],
  [
    'Allergies come first',
    'Every AI recipe is checked against the allergies and diet you enter. The check goes by ingredient names, so always read labels too.',
  ],
  [
    'AI is your choice',
    'Nothing goes to an AI service until you allow it. The kitchen, lists and planner work without it.',
  ],
  ['Works without signal', 'Keep cooking, and cross off your list in the store.'],
] as const;

/** The website's front page, for people without an account. */
export function Landing() {
  const wide = useBreakpoint() !== 'mobile';
  return (
    <ScrollView role="main" style={styles.page}>
      <View style={styles.hero}>
        <Column>
          <View style={styles.bar}>
            <View style={styles.logo}>
              <Logo width={104} />
            </View>
            <Button onDark variant="text" label="Sign in" href="/login" />
          </View>
          <View style={wide && styles.heroRow}>
            <View style={styles.pitch}>
              <AppText variant="title" color="white" headingLevel={1} style={styles.headline}>
                Everything in your kitchen, working together.
              </AppText>
              <AppText color="forestSoft" style={styles.lead}>
                Keep track of your food, cook what needs using, and shop for only what is missing.
              </AppText>
              <View style={styles.start}>
                <Button variant="accent" label="Create a free account" href="/signup" />
                <Button
                  onDark
                  label="Watch the tour"
                  icon={<Play size={18} color={colors.white} aria-hidden />}
                  href="/tour"
                />
              </View>
            </View>
            <View style={styles.foods}>
              {foods.slice(0, wide ? 9 : 6).map(([name, category]) => (
                <FoodPicture key={name} name={name} category={category} size={wide ? 104 : 88} />
              ))}
            </View>
          </View>
        </Column>
      </View>
      <View style={styles.sheet}>
        <Column>
          <View style={styles.jobs}>
            {jobs.map(({ title, text, food }) => (
              <View key={title} style={[styles.job, wide && styles.half]}>
                <FoodPicture name={food[0]} category={food[1]} size={64} />
                <View style={styles.jobText}>
                  <AppText variant="heading" headingLevel={2}>
                    {title}
                  </AppText>
                  <AppText>{text}</AppText>
                </View>
              </View>
            ))}
          </View>
          <View style={styles.facts}>
            {facts.map(([title, text]) => (
              <View key={title} style={[styles.fact, wide && styles.half]}>
                <AppText variant="strong">{title}</AppText>
                <AppText>{text}</AppText>
              </View>
            ))}
          </View>
          <SiteLinks />
        </Column>
      </View>
    </ScrollView>
  );
}

const Column = ({ children }: { children: ReactNode }) => (
  <View style={styles.column}>{children}</View>
);

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  hero: {
    backgroundColor: colors.forest,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxxl + radius.sheet,
  },
  column: {
    width: '100%',
    maxWidth: layout.page,
    marginHorizontal: 'auto',
    paddingHorizontal: spacing.lg,
  },
  bar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logo: { padding: spacing.sm, borderRadius: radius.card, backgroundColor: colors.white },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxl },
  pitch: { flex: 1, marginTop: spacing.xxl, gap: spacing.lg },
  headline: { fontSize: 36, lineHeight: 42 },
  lead: { fontSize: 18, lineHeight: 27, maxWidth: 460 },
  start: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  foods: {
    marginTop: spacing.xxl,
    maxWidth: 340,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  sheet: {
    marginTop: -radius.sheet,
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xxl,
    borderTopLeftRadius: radius.sheet,
    borderTopRightRadius: radius.sheet,
    backgroundColor: colors.paper,
  },
  jobs: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  job: {
    width: '100%',
    flexDirection: 'row',
    gap: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.card,
    backgroundColor: colors.raised,
  },
  half: { width: '48%', flexGrow: 1 },
  jobText: { flex: 1, gap: spacing.xs },
  facts: { marginTop: spacing.xxl, flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  fact: { width: '100%', gap: spacing.xs },
});
