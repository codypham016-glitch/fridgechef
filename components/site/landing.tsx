import Check from 'lucide-react-native/icons/check';
import Play from 'lucide-react-native/icons/play';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Awning } from '@/components/common/awning';
import { Button } from '@/components/common/button';
import { ChefSays } from '@/components/common/chef';
import { Appear, Fidget } from '@/components/common/motion';
import { Logo } from '@/components/common/logo';
import { FoodDrawing } from '@/components/inventory/food-drawing';
import { TipCards } from '@/components/inventory/make-it-last';
import { WhatsIn } from '@/components/recipes/whats-in';
import { kartColors } from '@/constants/game-art';
import { colors, layout, rooms, spacing } from '@/constants/theme';
import { keepingTip } from '@/features/inventory/keeping';
import { categoryOf } from '@/features/inventory/starters';
import { useBreakpoint } from '@/hooks/use-breakpoint';

import { FeaturedMeals } from './featured-meals';
import { KartBand } from './kart-band';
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

/** Said right under the headline, because it is what people come for. */
const benefits = [
  'See what to use before it goes bad',
  'Get meals ranked by what is already at home',
  'Compare what the rest costs at your stores',
] as const;

/** From a full fridge to dinner, in the order it happens. */
const steps = [
  {
    chapter: 'kitchen',
    room: 'kitchen',
    title: 'Put your food in',
    text: 'Scan a barcode, tap what you see or type a list. What is closest to its date moves to the top.',
  },
  {
    chapter: 'recipes',
    room: 'recipes',
    title: 'Pick a meal you can nearly make',
    text: 'Every recipe shows what you have, what is missing, and what could stand in for it.',
  },
  {
    chapter: 'shopping',
    room: 'shopping',
    title: 'Buy only what is missing',
    text: 'Compare the cost at your stores, choose one, and get a list sorted by aisle.',
  },
  {
    chapter: 'cooking',
    room: 'today',
    title: 'Cook one step at a time',
    text: 'Big steps and timers that keep running. When you finish, your kitchen is up to date and the leftovers are in it.',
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
    'Every recipe is checked against the allergies and diet you enter. The check goes by ingredient names, so always read labels too.',
  ],
  [
    'Do I have to use AI?',
    'No. The recipes, kitchen, prices and shopping list work without it. Nothing goes to an AI service until you allow it.',
  ],
  [
    'Where do the prices come from?',
    'From you, and from US averages published by the government. Each price says which it is and how old it is. We never make one up.',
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
              <Logo height={wide ? 104 : 72} />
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
              <View role="list" aria-label="What it does" style={styles.benefits}>
                {benefits.map((benefit) => (
                  <View key={benefit} role="listitem" style={styles.benefit}>
                    <Check size={22} strokeWidth={3} color={colors.forest} aria-hidden />
                    <AppText variant="strong" color="onHeader" style={styles.benefitText}>
                      {benefit}
                    </AppText>
                  </View>
                ))}
              </View>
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
                <AppText variant="heading">Bread, cheddar, butter. I see a grilled cheese.</AppText>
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
      <Band title="Good food from what you have">
        <FeaturedMeals />
      </Band>
      <Band
        title="What's in your fridge?"
        text="Tap what you have and see what it could become."
        tint={colors.raised}
      >
        <WhatsIn start={['Eggs', 'Cheddar', 'Spinach', 'Butter']} />
      </Band>
      <View role="region" aria-label="From the fridge to the table">
        <View role="list">
          {steps.map((step, index) => (
            <Step
              key={step.chapter}
              step={step}
              flipped={index % 2 === 1}
              under={
                index + 1 < steps.length ? rooms[steps[index + 1]!.room].wall : kartColors.wall
              }
            />
          ))}
        </View>
      </View>
      <KartBand />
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
          <AppText variant="display" headingLevel={2}>
            {props.title}
          </AppText>
          {props.text && <AppText style={styles.lead}>{props.text}</AppText>}
        </View>
        {props.children}
      </Column>
    </View>
  );
}

function Step({
  step,
  flipped,
  under,
}: {
  step: (typeof steps)[number];
  flipped: boolean;
  under: string;
}) {
  const wide = useBreakpoint() !== 'mobile';
  return (
    <View role="listitem">
      <View style={[styles.stepWall, { backgroundColor: rooms[step.room].wall }]}>
        <Column>
          <View style={[styles.step, wide && styles.stepRow, wide && flipped && styles.flipped]}>
            <View style={[styles.stepText, wide && styles.fill]}>
              <AppText variant={wide ? 'hero' : 'display'} color="onHeader" headingLevel={2}>
                {step.title}
              </AppText>
              <AppText color="onHeader" style={styles.lead}>
                {step.text}
              </AppText>
            </View>
            <View style={[styles.stepPicture, wide && styles.fill]}>
              <MovingPicture chapter={step.chapter} label={step.title} scale={wide ? 0.95 : 0.85} />
            </View>
          </View>
        </Column>
      </View>
      <Awning room={step.room} under={under} />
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
  logo: { flexShrink: 1 },
  benefits: { gap: spacing.sm },
  benefit: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  benefitText: { flex: 1, fontSize: 18, lineHeight: 26 },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xxl },
  pitch: { marginTop: spacing.xxl, gap: spacing.lg },
  headline: { fontSize: 72, lineHeight: 70, letterSpacing: -1.4 },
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
  stepWall: { paddingTop: spacing.xxxl, paddingBottom: spacing.xl },
  step: { gap: spacing.xl, alignItems: 'center' },
  stepRow: { flexDirection: 'row', gap: spacing.xxxl },
  flipped: { flexDirection: 'row-reverse' },
  stepText: { gap: spacing.sm },
  stepPicture: { alignItems: 'center' },
  half: { width: '48%', flexGrow: 1 },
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
