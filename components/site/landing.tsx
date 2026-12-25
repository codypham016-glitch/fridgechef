import Play from 'lucide-react-native/icons/play';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { ChefSays } from '@/components/common/chef';
import { Appear, Fidget } from '@/components/common/motion';
import { Logo } from '@/components/common/logo';
import { FoodDrawing } from '@/components/inventory/food-drawing';
import { TipCards } from '@/components/inventory/make-it-last';
import { WhatsIn } from '@/components/recipes/whats-in';
import { ComingSoon } from '@/components/tour/parts';
import { colors, foodColors, layout, radius, spacing } from '@/constants/theme';
import { keepingTip } from '@/features/inventory/keeping';
import { categoryOf } from '@/features/inventory/starters';
import { chapters, isComingSoon } from '@/features/tour/chapters';
import { useBreakpoint } from '@/hooks/use-breakpoint';

import { MovingPicture } from './moving-picture';
import { SiteFooter } from './site-footer';

/** The food on the counter, under the chef. */
const parade = [
  { drawing: 'spinach', mood: 'worried' },
  { drawing: 'egg', mood: 'happy' },
  { drawing: 'cheddar', mood: 'happy' },
  { drawing: 'tomato', mood: 'happy' },
  { drawing: 'milk', mood: 'happy' },
  { drawing: 'strawberry', mood: 'worried' },
  { drawing: 'carrot', mood: 'happy' },
  { drawing: 'lemon', mood: 'happy' },
] as const;

/** Each claim is something the app does today, or is marked as coming soon. */
const jobs = [
  {
    chapter: 'kitchen',
    title: 'Know what to use first',
    text: 'Type your food in or scan the barcode. What is closest to its date moves to the top.',
  },
  {
    chapter: 'shopping',
    title: 'Shop by aisle',
    text: 'Your list sorts itself. What you buy goes straight into your kitchen.',
  },
  {
    chapter: 'recipes',
    title: 'Cook what is there',
    text: 'Recipe ideas from your own kitchen, with what you have and what is missing.',
  },
  {
    chapter: 'week',
    title: 'Plan the week',
    text: 'Put meals on days. One tap puts everything the week lacks on your list.',
  },
] as const;

const keeping = (
  ['Strawberries', 'Spinach', 'Tomatoes', 'Milk', 'Mushrooms', 'Carrots'] as const
).map((name) => ({
  food: { name, category: categoryOf(name) },
  tip: keepingTip(name)!,
}));

const questions = [
  ['What does it cost?', 'Nothing. No purchases and no ads.'],
  [
    'What about allergies?',
    'Every AI recipe is checked against the allergies and diet you enter. The check goes by ingredient names, so always read labels too.',
  ],
  [
    'Do I have to use AI?',
    'No. Nothing goes to an AI service until you allow it. The kitchen and shopping list work without it.',
  ],
  ['Does it work in the store?', 'Yes, also without signal. Keep crossing off your list.'],
] as const;

/** The website's front page, for people without an account. */
export function Landing() {
  const { width } = useWindowDimensions();
  const size = useBreakpoint();
  const wide = size !== 'mobile';
  const chef = size === 'desktop' ? 250 : wide ? 170 : width < 350 ? 120 : 170;
  return (
    <ScrollView role="main" style={styles.page}>
      <View style={styles.hero}>
        <Column>
          <View style={styles.bar}>
            <View style={styles.logo}>
              <Logo width={104} />
            </View>
            <Button variant="text" label="Sign in" href="/login" />
          </View>
          <View style={wide && styles.heroRow}>
            <View style={[styles.pitch, wide && styles.fill]}>
              <AppText
                variant="title"
                color="onHeader"
                headingLevel={1}
                style={size === 'desktop' ? styles.headline : styles.headlineSmall}
              >
                Your fridge just learned to cook.
              </AppText>
              <AppText color="onHeader" style={styles.lead}>
                Keep track of your food, cook what needs using, and shop for only what is missing.
              </AppText>
              <View style={styles.start}>
                <Button label="Create a free account" href="/signup" />
                <Button
                  variant="secondary"
                  label="Watch the tour"
                  icon={<Play size={18} color={colors.ink} aria-hidden />}
                  href="/tour"
                />
              </View>
            </View>
            <View style={[styles.chef, wide && styles.fill]}>
              <ChefSays size={chef}>
                <AppText variant="heading">Eggs, cheddar, spinach. I see an omelette.</AppText>
              </ChefSays>
            </View>
          </View>
        </Column>
        <View aria-hidden style={styles.counter}>
          <View style={styles.counterTop} />
          {parade.slice(0, wide ? parade.length : 4).map(({ drawing, mood }, index) => (
            <Appear key={drawing} from="pop" index={index}>
              <Fidget move="hop" index={index}>
                <FoodDrawing
                  drawing={drawing}
                  mood={mood}
                  size={size === 'desktop' ? 112 : wide ? 84 : width < 350 ? 62 : 78}
                />
              </Fidget>
            </Appear>
          ))}
        </View>
      </View>
      <Band title="What's in your fridge?" text="Tap what you have and see what it could become.">
        <WhatsIn start={['Eggs', 'Cheddar', 'Spinach']} />
      </Band>
      <Band title="Your whole kitchen, working together" tint={colors.raised}>
        <View style={styles.jobs}>
          {jobs.map((job) => (
            <Job key={job.chapter} job={job} />
          ))}
        </View>
      </Band>
      <Band title="Make it last" text="A few ways to keep food fresh for longer.">
        <TipCards tips={keeping} />
      </Band>
      <Band title="Good to know" tint={colors.raised}>
        <View style={styles.questions}>
          {questions.map(([title, text]) => (
            <View key={title} style={[styles.question, wide && styles.half]}>
              <AppText variant="heading">{title}</AppText>
              <AppText>{text}</AppText>
            </View>
          ))}
        </View>
      </Band>
      <View style={styles.end}>
        <Column>
          <View style={styles.endRow}>
            <AppText variant="title" color="onHeader" headingLevel={2} style={styles.endTitle}>
              Open your fridge. Start with three things.
            </AppText>
            <Button label="Create a free account" href="/signup" />
          </View>
        </Column>
      </View>
      <SiteFooter />
    </ScrollView>
  );
}

/** A part of the page, as wide as the window, in a color of its own. */
function Band(props: { title: string; text?: string; tint?: string; children: ReactNode }) {
  return (
    <View
      role="region"
      aria-label={props.title}
      style={[styles.band, props.tint && { backgroundColor: props.tint }]}
    >
      <Column>
        <View style={styles.bandTitle}>
          <AppText variant="title" headingLevel={2}>
            {props.title}
          </AppText>
          {props.text && <AppText style={styles.lead}>{props.text}</AppText>}
        </View>
        {props.children}
      </Column>
    </View>
  );
}

function Job({ job }: { job: (typeof jobs)[number] }) {
  const { width } = useWindowDimensions();
  const chapter = chapters.find(({ id }) => id === job.chapter)!;
  const wide = width >= 700;
  const desktop = useBreakpoint() === 'desktop';
  return (
    <View
      style={[
        styles.job,
        { backgroundColor: foodColors[chapter.backdrop].tile },
        wide && styles.jobRow,
        desktop && styles.half,
      ]}
    >
      <View style={[styles.jobText, wide && styles.fill]}>
        {isComingSoon(chapter) && <ComingSoon />}
        <AppText variant="title" headingLevel={2} style={styles.jobTitle}>
          {job.title}
        </AppText>
        <AppText>{job.text}</AppText>
      </View>
      <MovingPicture chapter={job.chapter} label={job.title} scale={0.78} />
    </View>
  );
}

const Column = ({ children }: { children: ReactNode }) => (
  <View style={styles.column}>{children}</View>
);

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.paper },
  hero: { backgroundColor: colors.header, paddingTop: spacing.lg },
  column: {
    width: '100%',
    maxWidth: layout.page,
    marginHorizontal: 'auto',
    paddingHorizontal: spacing.lg,
  },
  bar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  logo: { padding: spacing.sm, borderRadius: radius.card, backgroundColor: colors.white },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxl },
  pitch: { marginTop: spacing.xxl, gap: spacing.lg },
  headline: { fontSize: 64, lineHeight: 64, letterSpacing: -1 },
  headlineSmall: { fontSize: 44, lineHeight: 45, letterSpacing: -0.6 },
  lead: { fontSize: 18, lineHeight: 27, maxWidth: 460 },
  start: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  chef: { marginTop: spacing.xxl },
  counter: {
    marginTop: spacing.xl,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-evenly',
  },
  /** The food stands on it, with its feet below the edge. */
  counterTop: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '34%',
    bottom: 0,
    backgroundColor: colors.forest,
  },
  band: { paddingVertical: spacing.xxxl + spacing.md, backgroundColor: colors.paper },
  bandTitle: { marginBottom: spacing.xl, gap: spacing.xs },
  jobs: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  job: {
    width: '100%',
    alignItems: 'center',
    gap: spacing.xl,
    padding: spacing.xl,
    borderRadius: radius.sheet,
  },
  jobRow: { flexDirection: 'row' },
  half: { width: '48%', flexGrow: 1 },
  jobText: { gap: spacing.sm },
  jobTitle: { fontSize: 28, lineHeight: 31 },
  fill: { flex: 1 },
  questions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xl },
  question: { width: '100%', gap: spacing.xs },
  end: { paddingVertical: spacing.xxxl, backgroundColor: colors.header },
  endRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xl,
  },
  endTitle: { flexShrink: 1 },
});
