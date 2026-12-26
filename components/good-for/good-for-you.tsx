import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Grid } from '@/components/common/grid';
import { Section } from '@/components/common/list';
import { Touchable } from '@/components/common/touchable';
import { FoodDrawing } from '@/components/inventory/food-drawing';
import { tileColor } from '@/components/inventory/food-picture';
import { factTopics } from '@/constants/food-facts';
import { radius, spacing } from '@/constants/theme';
import { useAccount } from '@/features/auth/use-account';
import { factsAbout, factsForFoods, suits, tipsFor, topicsFor } from '@/features/good-for/good-for';
import { usableFoods } from '@/features/inventory/freshness';
import { findDrawing } from '@/features/inventory/food-picture';
import { categoryOf } from '@/features/inventory/starters';
import { useStock } from '@/features/shopping/queries';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import type { DateKey } from '@/utils/dates';

import { FactCards, SourceLine } from './fact-card';
import { GoodDishes } from './good-dishes';
import { TodayFact } from './today-fact';

/** Which foods are good for what, and healthy dishes to eat them in. */
export function GoodForYou({ today }: { today: DateKey }) {
  const { preferences } = useAccount();
  const stock = useStock().data ?? [];
  const size = useBreakpoint();
  const here = usableFoods(stock, today).filter(({ name }) => suits([name], preferences));
  const mine = factsForFoods(here, 6);
  return (
    <View>
      <View style={size === 'desktop' && styles.columns}>
        <View style={size === 'desktop' && styles.fact}>
          <TodayFact here today={today} />
        </View>
        <View style={size === 'desktop' ? styles.topics : styles.below}>
          <Section title="What should your food do for you?" space="none">
            <Grid label="Topics" columns={3}>
              {topicsFor(preferences).map((topic) => (
                <TopicTile key={topic} topic={topic} foods={factsAbout(topic, preferences)} />
              ))}
            </Grid>
          </Section>
        </View>
      </View>

      <GoodDishes
        title="Dishes that do you good"
        limit={{ mobile: 3, tablet: 4, desktop: 6 }[size]}
        today={today}
      />

      {mine.length > 0 && (
        <Section title="Good things in your kitchen" space="xxl">
          <FactCards withTopic label="Good things in your kitchen" facts={mine} />
        </Section>
      )}

      <Section title="Better together" space="xxl">
        <View role="list" aria-label="Better together" style={styles.tips}>
          {tipsFor(preferences).map((tip) => (
            <View
              key={tip.title}
              role="listitem"
              style={[styles.tip, size !== 'mobile' && styles.half]}
            >
              <Pair foods={tip.foods} size={52} />
              <View style={styles.tipText}>
                <AppText variant="heading">{tip.title}</AppText>
                <AppText>{tip.text}</AppText>
                <SourceLine {...tip} subject={tip.title} />
              </View>
            </View>
          ))}
        </View>
      </Section>
      <FinePrint />
    </View>
  );
}

/** What this is and isn't. On every page with facts. */
export function FinePrint({ care }: { care?: string }) {
  return (
    <View style={styles.fine}>
      {care && <AppText variant="strong">{care}</AppText>}
      <AppText variant="fine">
        General information, not medical advice. No single food keeps you healthy: what you eat most
        days counts. A day&apos;s worth is the daily value on US food labels.
      </AppText>
      <Button variant="text" label="About nutrition" href="/nutrition" />
    </View>
  );
}

function TopicTile(props: { topic: keyof typeof factTopics; foods: readonly { food: string }[] }) {
  const { label, title } = factTopics[props.topic];
  const foods = props.foods.map(({ food }) => food);
  return (
    <View role="listitem" style={styles.tileItem}>
      <Touchable
        squish
        href={{ pathname: '/good-for/[topic]', params: { topic: props.topic } }}
        accessibilityLabel={title}
        baseStyle={[styles.tile, { backgroundColor: tileColor(foods[0]!, categoryOf(foods[0]!)) }]}
        hoverStyle={styles.active}
        pressedStyle={styles.active}
      >
        <Pair foods={foods.slice(0, 2)} size={50} />
        <AppText variant="strong" style={styles.tileName} maxFontSizeMultiplier={1.4}>
          {label}
        </AppText>
      </Touchable>
    </View>
  );
}

/** Two foods, one leaning on the other. Decorative. */
function Pair({ foods, size }: { foods: readonly string[]; size: number }) {
  return (
    <View aria-hidden style={styles.pair}>
      {foods.map((name, index) => {
        const drawing = findDrawing(name);
        return (
          drawing && (
            <View key={name} style={index > 0 && { marginLeft: -size * 0.28 }}>
              <FoodDrawing drawing={drawing} size={size} mood="happy" />
            </View>
          )
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  columns: { flexDirection: 'row', gap: spacing.xxl },
  fact: { flex: 2, minWidth: 0 },
  topics: { flex: 3, minWidth: 0 },
  below: { marginTop: spacing.xxl },
  tileItem: { flexGrow: 1 },
  tile: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.md,
    borderRadius: radius.card,
  },
  tileName: { textAlign: 'center' },
  active: { opacity: 0.88 },
  pair: { flexDirection: 'row', alignItems: 'center', flexShrink: 0 },
  tips: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.xxl, rowGap: spacing.lg },
  tip: { width: '100%', flexDirection: 'row', gap: spacing.md },
  half: { width: 'auto', flexGrow: 1, flexShrink: 1, flexBasis: 320 },
  tipText: { flex: 1, minWidth: 0, gap: 2 },
  fine: { marginTop: spacing.xxl, gap: spacing.sm, alignItems: 'flex-start', maxWidth: 640 },
});
